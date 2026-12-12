import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import { useReducedMotion } from 'motion/react';
import * as THREE from 'three';
import { PARTICLE_FIELD_CONFIG } from '../config';
import {
  computeEffectiveParticleCount,
  generateParticleBuffers,
  interpolateScrollSceneTarget,
} from '../utils/portfolioLogic';
import {
  generateAllSectionShapeBuffers,
  resolveSectionShape,
  type SectionShapeId,
} from '../utils/sectionShapes';
import { SectionFocalSculpture } from './SectionFocalSculpture';

/**
 * Detects software WebGL renderers (e.g., SwiftShader / llvmpipe) to pace frame
 * submission without changing particle counts, scene content, or layout.
 */
function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

function supportsWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode; onError?: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    this.props.onError?.();
  }

  render(): ReactNode {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

// Reusable scratch objects allocated once outside useFrame (zero GC pressure)
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0, 0, 0);
const _colorA = new THREE.Color('#22D3EE');
const _colorB = new THREE.Color('#38BDF8');

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uPointerStrength;
  uniform float uReducedMotion;
  uniform float uMorphMix;
  uniform float uPulseAge;
  uniform vec2 uPulseOrigin;

  attribute vec3 aTargetPos;
  attribute float aPhase;
  attribute float aScale;
  attribute float aMix;

  varying float vMix;
  varying float vAlpha;
  varying float vPulseHighlight;

  void main() {
    vMix = aMix;

    // Smooth cubic ease between previous section shape and active section shape
    float easedMorph = smoothstep(0.0, 1.0, clamp(uMorphMix, 0.0, 1.0));
    vec3 pos = mix(position, aTargetPos, easedMorph);

    // Subtle organic wave drift disabled when prefers-reduced-motion is enabled
    if (uReducedMotion < 0.5) {
      float wave = sin(uTime * 0.48 + aPhase) * 0.09;
      float swirl = cos(uTime * 0.34 + aPhase * 1.3) * 0.07;
      pos.x += swirl;
      pos.y += wave;
      pos.z += sin(uTime * 0.38 + aPhase * 0.7) * 0.09;
    }

    // Smooth cursor repulsion / parallax displacement on fine-pointer desktop devices
    if (uPointerStrength > 0.001 && uReducedMotion < 0.5) {
      vec2 pointerWorld = uPointer * vec2(4.4, 2.8);
      vec2 toPoint = pos.xy - pointerWorld;
      float dist = length(toPoint);
      float influence = smoothstep(2.7, 0.0, dist) * uPointerStrength;
      vec2 pushDir = dist > 0.001 ? toPoint / dist : vec2(0.0);
      pos.xy += pushDir * influence * 0.62;
      pos.z += influence * 0.42;
    }

    // Radial shockwave ripple on pointer click (active for ~1.6s)
    vPulseHighlight = 0.0;
    if (uReducedMotion < 0.5 && uPulseAge >= 0.0 && uPulseAge < 1.6) {
      vec2 pulseCenter = uPulseOrigin * vec2(4.4, 2.8);
      float distFromPulse = length(pos.xy - pulseCenter);
      float waveFront = uPulseAge * 4.8;
      float band = exp(-pow((distFromPulse - waveFront) * 1.65, 2.0));
      float decay = 1.0 - smoothstep(0.0, 1.6, uPulseAge);
      float ripple = band * decay;
      pos.z += ripple * 0.55;
      vPulseHighlight = ripple;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depth = max(1.2, -mvPosition.z);
    float pulseBoost = 1.0 + vPulseHighlight * 0.65;
    gl_PointSize = clamp((19.5 * aScale * pulseBoost * uPixelRatio) / depth, 1.5, 10.5);
    vAlpha = clamp((1.35 - (depth / 12.5)) + vPulseHighlight * 0.25, 0.18, 0.96);
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorPrimary;
  uniform vec3 uColorSecondary;

  varying float vMix;
  varying float vAlpha;
  varying float vPulseHighlight;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);
    if (dist > 0.5) discard;

    float falloff = smoothstep(0.5, 0.04, dist);
    vec3 tint = mix(uColorPrimary, uColorSecondary, vMix);
    tint = mix(tint, vec3(0.88, 0.98, 1.0), clamp(vPulseHighlight * 0.75, 0.0, 0.75));
    gl_FragColor = vec4(tint, falloff * vAlpha * 0.8);
  }
`;

interface ParticleSceneProps {
  activeSection: string;
  particleCount: number;
  isMobile: boolean;
  pointerEnabled: boolean;
  reducedMotion: boolean;
  isSoftwareGl: boolean;
  tabHidden: boolean;
}

function ParticleFieldScene({
  activeSection,
  particleCount,
  isMobile,
  pointerEnabled,
  reducedMotion,
  isSoftwareGl,
  tabHidden,
}: ParticleSceneProps) {
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const pointsRef = useRef<THREE.Points | null>(null);
  const fromAttrRef = useRef<THREE.BufferAttribute | null>(null);
  const toAttrRef = useRef<THREE.BufferAttribute | null>(null);

  const scrollProgressRef = useRef<number>(0);
  const targetPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dampedPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const elapsedRef = useRef<number>(0);
  const pulseTimerRef = useRef<number>(9.0);
  const morphMixRef = useRef<number>(1.0);
  const currentShapeRef = useRef<SectionShapeId>(resolveSectionShape(activeSection).shapeId);

  const { camera, gl, invalidate } = useThree();

  // Deterministic per-particle attributes and all 9 section constellation buffers
  const baseMeta = useMemo(() => generateParticleBuffers(particleCount, 2026), [particleCount]);
  const sectionBuffers = useMemo(
    () => generateAllSectionShapeBuffers(particleCount),
    [particleCount],
  );

  // Working GPU buffers that smoothly morph on every section change
  const workingBuffers = useMemo(() => {
    const initialShape = resolveSectionShape('hero').shapeId;
    return {
      fromPositions: new Float32Array(sectionBuffers[initialShape]),
      toPositions: new Float32Array(sectionBuffers[initialShape]),
    };
  }, [sectionBuffers]);

  const shaderUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, PARTICLE_FIELD_CONFIG.maxPixelRatio) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPointerStrength: { value: pointerEnabled && !reducedMotion ? PARTICLE_FIELD_CONFIG.pointerInfluence : 0 },
      uReducedMotion: { value: reducedMotion ? 1 : 0 },
      uMorphMix: { value: 1.0 },
      uPulseAge: { value: 9.0 },
      uPulseOrigin: { value: new THREE.Vector2(0, 0) },
      uColorPrimary: { value: new THREE.Color(PARTICLE_FIELD_CONFIG.sectionKeyframes[0].primaryColor) },
      uColorSecondary: { value: new THREE.Color(PARTICLE_FIELD_CONFIG.sectionKeyframes[0].secondaryColor) },
    }),
    [],
  );

  // Trigger particle constellation morph whenever activeSection changes
  useEffect(() => {
    const nextShape = resolveSectionShape(activeSection).shapeId;
    const fromAttr = fromAttrRef.current;
    const toAttr = toAttrRef.current;
    if (!fromAttr || !toAttr) {
      currentShapeRef.current = nextShape;
      return;
    }

    const fromArr = fromAttr.array as Float32Array;
    const toArr = toAttr.array as Float32Array;
    const targetBuffer = sectionBuffers[nextShape];

    if (reducedMotion) {
      fromArr.set(targetBuffer);
      toArr.set(targetBuffer);
      fromAttr.needsUpdate = true;
      toAttr.needsUpdate = true;
      morphMixRef.current = 1.0;
      if (materialRef.current) materialRef.current.uniforms.uMorphMix.value = 1.0;
      currentShapeRef.current = nextShape;
      invalidate();
      return;
    }

    if (nextShape === currentShapeRef.current) return;

    // Bake the exact mid-morph point positions into `fromArr` so rapid jumps never pop
    const rawT = Math.min(1, Math.max(0, morphMixRef.current));
    const easedT = rawT * rawT * (3 - 2 * rawT);
    const invT = 1 - easedT;
    for (let i = 0; i < fromArr.length; i++) {
      fromArr[i] = fromArr[i] * invT + toArr[i] * easedT;
    }
    toArr.set(targetBuffer);
    fromAttr.needsUpdate = true;
    toAttr.needsUpdate = true;
    morphMixRef.current = 0;
    if (materialRef.current) {
      materialRef.current.uniforms.uMorphMix.value = 0;
    }
    currentShapeRef.current = nextShape;
    invalidate();
  }, [activeSection, invalidate, reducedMotion, sectionBuffers]);

  // Track scroll progress without triggering React re-renders
  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      scrollProgressRef.current =
        maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      if (reducedMotion || isSoftwareGl) {
        invalidate();
      }
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [invalidate, isSoftwareGl, reducedMotion]);

  // Track pointer movement and click ripple only on desktop fine-pointer devices when motion is allowed
  useEffect(() => {
    if (!pointerEnabled || reducedMotion) {
      targetPointerRef.current.x = 0;
      targetPointerRef.current.y = 0;
      dampedPointerRef.current.x = 0;
      dampedPointerRef.current.y = 0;
      return;
    }

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      targetPointerRef.current.x = nx;
      targetPointerRef.current.y = ny;
    };

    const onPointerDown = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      pulseTimerRef.current = 0;
      if (materialRef.current) {
        materialRef.current.uniforms.uPulseOrigin.value.set(nx, ny);
        materialRef.current.uniforms.uPulseAge.value = 0;
      }
    };

    const onPointerLeave = () => {
      targetPointerRef.current.x = 0;
      targetPointerRef.current.y = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [pointerEnabled, reducedMotion]);

  // Keep dynamic shader toggles synced cleanly
  useEffect(() => {
    if (!materialRef.current) return;
    materialRef.current.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
    materialRef.current.uniforms.uPointerStrength.value =
      pointerEnabled && !reducedMotion ? PARTICLE_FIELD_CONFIG.pointerInfluence : 0;
    materialRef.current.uniforms.uPixelRatio.value = isSoftwareGl
      ? 1
      : Math.min(window.devicePixelRatio || 1, PARTICLE_FIELD_CONFIG.maxPixelRatio);
    invalidate();
  }, [invalidate, isSoftwareGl, pointerEnabled, reducedMotion]);

  // Paced software-WebGL invalidation loop so SwiftShader never blocks UI rendering
  useEffect(() => {
    if (!isSoftwareGl || tabHidden || reducedMotion) return;

    let cancelled = false;
    let timerId = 0;

    const scheduleNext = () => {
      if (cancelled) return;
      const context = gl.getContext() as WebGL2RenderingContext;
      if (typeof context.fenceSync === 'function') {
        const sync = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
        context.flush();
        const poll = () => {
          if (cancelled) {
            if (sync) context.deleteSync(sync);
            return;
          }
          const status = sync ? context.getSyncParameter(sync, context.SYNC_STATUS) : context.SIGNALED;
          if (status === context.UNSIGNALED) {
            timerId = window.setTimeout(poll, 8);
          } else {
            if (sync) context.deleteSync(sync);
            timerId = window.setTimeout(() => {
              if (!cancelled) {
                invalidate();
                scheduleNext();
              }
            }, 95);
          }
        };
        timerId = window.setTimeout(poll, 8);
      } else {
        timerId = window.setTimeout(() => {
          if (!cancelled) {
            invalidate();
            scheduleNext();
          }
        }, 120);
      }
    };

    invalidate();
    scheduleNext();

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [gl, invalidate, isSoftwareGl, reducedMotion, tabHidden]);

  useFrame((_state, delta) => {
    if (tabHidden) return;

    const dt = Math.min(0.1, Math.max(0.001, delta));
    const mat = materialRef.current;
    const pts = pointsRef.current;
    const scrollP = scrollProgressRef.current;
    const target = interpolateScrollSceneTarget(scrollP, PARTICLE_FIELD_CONFIG.sectionKeyframes);

    if (mat) {
      _colorA.set(target.primaryColor);
      _colorB.set(target.secondaryColor);
      mat.uniforms.uColorPrimary.value.lerp(_colorA, reducedMotion ? 1 : Math.min(1, dt * 3.5));
      mat.uniforms.uColorSecondary.value.lerp(_colorB, reducedMotion ? 1 : Math.min(1, dt * 3.5));

      if (reducedMotion) {
        mat.uniforms.uMorphMix.value = 1.0;
        mat.uniforms.uPulseAge.value = 9.0;
      } else {
        elapsedRef.current += dt;
        pulseTimerRef.current = Math.min(9.0, pulseTimerRef.current + dt);
        morphMixRef.current = Math.min(1.0, morphMixRef.current + dt * 1.45);
        mat.uniforms.uTime.value = elapsedRef.current;
        mat.uniforms.uPulseAge.value = pulseTimerRef.current;
        mat.uniforms.uMorphMix.value = morphMixRef.current;

        const lambda = PARTICLE_FIELD_CONFIG.dampingLambda;
        dampedPointerRef.current.x = THREE.MathUtils.damp(
          dampedPointerRef.current.x,
          targetPointerRef.current.x,
          lambda,
          dt,
        );
        dampedPointerRef.current.y = THREE.MathUtils.damp(
          dampedPointerRef.current.y,
          targetPointerRef.current.y,
          lambda,
          dt,
        );
        mat.uniforms.uPointer.value.set(dampedPointerRef.current.x, dampedPointerRef.current.y);
      }
    }

    if (reducedMotion) {
      camera.position.set(0, 0.15, 7.6);
      camera.lookAt(0, 0, 0);
      return;
    }

    const pointerOffsetX = pointerEnabled ? dampedPointerRef.current.x * 0.42 : 0;
    const pointerOffsetY = pointerEnabled ? dampedPointerRef.current.y * 0.28 : 0;

    _targetCamPos.set(
      target.cameraPosition[0] + pointerOffsetX,
      target.cameraPosition[1] + pointerOffsetY,
      target.cameraPosition[2],
    );
    _targetLookAt.set(target.lookAt[0], target.lookAt[1], target.lookAt[2]);

    const camLambda = 3.2;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, camLambda, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, camLambda, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, camLambda, dt);

    _currentLookAt.x = THREE.MathUtils.damp(_currentLookAt.x, _targetLookAt.x, camLambda, dt);
    _currentLookAt.y = THREE.MathUtils.damp(_currentLookAt.y, _targetLookAt.y, camLambda, dt);
    _currentLookAt.z = THREE.MathUtils.damp(_currentLookAt.z, _targetLookAt.z, camLambda, dt);
    camera.lookAt(_currentLookAt);

    if (pts) {
      const activeShapeId = currentShapeRef.current;
      // Keep the Hero </> emblem oriented front-facing with subtle sway; orbit other shapes wider
      const targetYaw =
        activeShapeId === 'code-icon'
          ? Math.sin(elapsedRef.current * 0.42) * 0.08 + pointerOffsetX * 0.09
          : Math.sin(elapsedRef.current * 0.22) * 0.34 + pointerOffsetX * 0.12;
      pts.rotation.y = THREE.MathUtils.damp(pts.rotation.y, targetYaw, 2.8, dt);
      pts.rotation.x = THREE.MathUtils.damp(pts.rotation.x, -pointerOffsetY * 0.1, 2.5, dt);
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0.15, 7.6]} fov={50} near={0.1} far={40} />

      {/* 8,000-point morphing GLSL particle constellation switching per active section */}
      <points ref={pointsRef} key={particleCount} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            ref={fromAttrRef}
            attach="attributes-position"
            args={[workingBuffers.fromPositions, 3]}
          />
          <bufferAttribute
            ref={toAttrRef}
            attach="attributes-aTargetPos"
            args={[workingBuffers.toPositions, 3]}
          />
          <bufferAttribute attach="attributes-aPhase" args={[baseMeta.phases, 1]} />
          <bufferAttribute attach="attributes-aScale" args={[baseMeta.scales, 1]} />
          <bufferAttribute attach="attributes-aMix" args={[baseMeta.mixWeights, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={materialRef}
          uniforms={shaderUniforms}
          vertexShader={PARTICLE_VERTEX_SHADER}
          fragmentShader={PARTICLE_FRAGMENT_SHADER}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Procedural multi-part 3D sculpture: </> Code Icon on Hero, morphing per section */}
      <SectionFocalSculpture
        activeSection={activeSection}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        pointerRef={dampedPointerRef}
      />
    </>
  );
}

interface ParticleCanvasProps {
  activeSection?: string;
}

/**
 * Fixed full-screen decorative R3F canvas with 3D morphing particle constellations,
 * per-section procedural wireframe sculpture (</> Code Icon in Hero morphing per section),
 * tab-visibility pause, mobile 70% particle reduction, and reduced-motion guard.
 */
export function ParticleCanvas({ activeSection = 'hero' }: ParticleCanvasProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [webglFailed, setWebglFailed] = useState<boolean>(() => !supportsWebGL());
  const [tabHidden, setTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false,
  );
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.innerWidth < PARTICLE_FIELD_CONFIG.mobileBreakpointPx ||
        window.matchMedia('(pointer: coarse)').matches
      : false,
  );
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);

  useEffect(() => {
    const updateDevice = () => {
      const mobileViewport = window.innerWidth < PARTICLE_FIELD_CONFIG.mobileBreakpointPx;
      const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
      setIsMobile(mobileViewport || coarsePointer);
    };

    const onVisibilityChange = () => {
      setTabHidden(document.visibilityState === 'hidden');
    };

    updateDevice();
    window.addEventListener('resize', updateDevice, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('resize', updateDevice);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const particleCount = computeEffectiveParticleCount(
    PARTICLE_FIELD_CONFIG.defaultCount,
    isMobile,
    PARTICLE_FIELD_CONFIG.mobileParticleScale,
  );
  const pointerEnabled = !isMobile && !prefersReducedMotion;
  const activeShape = resolveSectionShape(activeSection);

  const frameloop: 'always' | 'demand' | 'never' = tabHidden
    ? 'never'
    : prefersReducedMotion || isSoftwareGl
      ? 'demand'
      : 'always';

  const gradientFallback = (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_74%_24%,rgba(34,211,238,0.18),transparent_56%),radial-gradient(ellipse_at_18%_78%,rgba(14,165,233,0.1),transparent_52%)]"
    />
  );

  return (
    <div
      aria-hidden="true"
      data-testid="r3f-canvas-host"
      data-particles={particleCount}
      data-pointer-active={pointerEnabled ? 'true' : 'false'}
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      data-tab-hidden={tabHidden ? 'true' : 'false'}
      data-webgl-fallback={webglFailed ? 'true' : 'false'}
      data-active-section={activeSection}
      data-active-shape={activeShape.shapeId}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0B0D12]"
    >
      {/* Subtle ambient radial gradient beneath canvas for depth & instant first paint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_22%,rgba(34,211,238,0.11),transparent_58%)]"
      />

      {webglFailed ? (
        gradientFallback
      ) : (
        <CanvasErrorBoundary fallback={gradientFallback} onError={() => setWebglFailed(true)}>
          <Canvas
            frameloop={frameloop}
            dpr={isSoftwareGl ? 1 : [1, PARTICLE_FIELD_CONFIG.maxPixelRatio]}
            gl={{
              antialias: !isSoftwareGl,
              alpha: true,
              powerPreference: 'high-performance',
            }}
            onCreated={({ gl }) => {
              const canvasEl = gl.domElement;
              canvasEl.addEventListener(
                'webglcontextlost',
                (event) => {
                  event.preventDefault();
                  setWebglFailed(true);
                },
                false,
              );
            }}
          >
            <ParticleFieldScene
              activeSection={activeSection}
              particleCount={particleCount}
              isMobile={isMobile}
              pointerEnabled={pointerEnabled}
              reducedMotion={prefersReducedMotion}
              isSoftwareGl={isSoftwareGl}
              tabHidden={tabHidden}
            />
          </Canvas>
        </CanvasErrorBoundary>
      )}
    </div>
  );
}
