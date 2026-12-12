import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { resolveSectionShape, type SectionShapeId } from '../utils/sectionShapes';

interface SectionFocalSculptureProps {
  activeSection: string;
  isMobile: boolean;
  reducedMotion: boolean;
  pointerRef: { current: { x: number; y: number } };
}

function createBracketShape(direction: 'left' | 'right'): THREE.Shape {
  const s = new THREE.Shape();
  const sign = direction === 'left' ? 1 : -1;
  if (direction === 'left') {
    s.moveTo(-1.38 * sign, 0);
    s.lineTo(-0.62 * sign, 0.78);
    s.lineTo(-0.46 * sign, 0.62);
    s.lineTo(-1.04 * sign, 0);
    s.lineTo(-0.46 * sign, -0.62);
    s.lineTo(-0.62 * sign, -0.78);
    s.closePath();
  } else {
    s.moveTo(1.38, 0);
    s.lineTo(0.62, -0.78);
    s.lineTo(0.46, -0.62);
    s.lineTo(1.04, 0);
    s.lineTo(0.46, 0.62);
    s.lineTo(0.62, 0.78);
    s.closePath();
  }
  return s;
}

function createSlashShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.34, -0.88);
  s.lineTo(-0.14, -0.88);
  s.lineTo(0.34, 0.88);
  s.lineTo(0.14, 0.88);
  s.closePath();
  return s;
}

function createBeaconDartShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(1.15, 0.15);
  s.lineTo(-0.95, 0.85);
  s.lineTo(-0.48, 0.08);
  s.lineTo(-0.95, -0.72);
  s.closePath();
  return s;
}

/**
 * Procedural multi-part Three.js focal sculpture inside the single shared Canvas.
 * Renders an unmistakable beveled 3D </> Code Emblem in the Hero section and
 * morphs cleanly into a distinct multi-part 3D silhouette for every portfolio section.
 */
export function SectionFocalSculpture({
  activeSection,
  isMobile,
  reducedMotion,
  pointerRef,
}: SectionFocalSculptureProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const spinGroupRef = useRef<THREE.Group | null>(null);

  const meta = resolveSectionShape(activeSection);
  const targetShape = meta.shapeId;
  const [displayedShape, setDisplayedShape] = useState<SectionShapeId>(targetShape);

  const morphPhaseRef = useRef<{
    current: SectionShapeId;
    target: SectionShapeId;
    scale: number;
    spinBoost: number;
  }>({
    current: targetShape,
    target: targetShape,
    scale: 1,
    spinBoost: 0,
  });

  useEffect(() => {
    if (reducedMotion) {
      morphPhaseRef.current.current = targetShape;
      morphPhaseRef.current.target = targetShape;
      morphPhaseRef.current.scale = 1;
      setDisplayedShape(targetShape);
      return;
    }
    morphPhaseRef.current.target = targetShape;
  }, [reducedMotion, targetShape]);

  // Procedural geometries for Hero </> Code Emblem, Double Helix strands, and Telemetry Dart
  const proceduralGeos = useMemo(() => {
    const extrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.03,
      bevelSegments: 2,
    };

    const leftBracket = new THREE.ExtrudeGeometry(createBracketShape('left'), extrudeOpts);
    leftBracket.translate(0, 0, -0.08);
    const rightBracket = new THREE.ExtrudeGeometry(createBracketShape('right'), extrudeOpts);
    rightBracket.translate(0, 0, -0.08);
    const slashBar = new THREE.ExtrudeGeometry(createSlashShape(), extrudeOpts);
    slashBar.translate(0, 0, -0.08);

    const leftEdges = new THREE.EdgesGeometry(leftBracket, 22);
    const rightEdges = new THREE.EdgesGeometry(rightBracket, 22);
    const slashEdges = new THREE.EdgesGeometry(slashBar, 22);

    const helixPtsA: THREE.Vector3[] = [];
    const helixPtsB: THREE.Vector3[] = [];
    const steps = 42;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const t = u * Math.PI * 3.5;
      const y = (u - 0.5) * 2.5;
      helixPtsA.push(new THREE.Vector3(Math.cos(t) * 0.78, y, Math.sin(t) * 0.78));
      helixPtsB.push(new THREE.Vector3(-Math.cos(t) * 0.78, y, -Math.sin(t) * 0.78));
    }
    const curveA = new THREE.CatmullRomCurve3(helixPtsA);
    const curveB = new THREE.CatmullRomCurve3(helixPtsB);
    const tubeA = new THREE.TubeGeometry(curveA, 48, 0.045, 8, false);
    const tubeB = new THREE.TubeGeometry(curveB, 48, 0.045, 8, false);

    const dartGeo = new THREE.ExtrudeGeometry(createBeaconDartShape(), {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    dartGeo.translate(0, 0, -0.06);
    const dartEdges = new THREE.EdgesGeometry(dartGeo, 18);

    return {
      leftBracket,
      rightBracket,
      slashBar,
      leftEdges,
      rightEdges,
      slashEdges,
      tubeA,
      tubeB,
      dartGeo,
      dartEdges,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(proceduralGeos).forEach((geo) => geo.dispose());
    };
  }, [proceduralGeos]);

  const elapsedRef = useRef(0);

  useFrame((_state, delta) => {
    const dt = Math.min(0.1, Math.max(0.001, delta));
    const phase = morphPhaseRef.current;

    if (!reducedMotion) {
      elapsedRef.current += dt;
    }

    // Smooth shrink -> swap -> spring-expand morph whenever activeSection changes
    if (phase.current !== phase.target) {
      phase.scale = THREE.MathUtils.damp(phase.scale, 0.02, 16, dt);
      phase.spinBoost = THREE.MathUtils.damp(phase.spinBoost, 1.4, 12, dt);
      if (phase.scale < 0.12) {
        phase.current = phase.target;
        setDisplayedShape(phase.target);
      }
    } else {
      phase.scale = THREE.MathUtils.damp(phase.scale, 1.0, 7.5, dt);
      phase.spinBoost = THREE.MathUtils.damp(phase.spinBoost, 0, 5.5, dt);
    }

    const basePos = isMobile ? meta.focalMobilePos : meta.focalDesktopPos;
    const pointerX = pointerRef.current.x * 0.28;
    const pointerY = pointerRef.current.y * 0.22;

    if (groupRef.current) {
      const targetScale = (isMobile ? 0.56 : 1.0) * phase.scale;
      groupRef.current.position.x = THREE.MathUtils.damp(
        groupRef.current.position.x,
        basePos[0] + pointerX,
        3.2,
        dt,
      );
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        basePos[1] + pointerY,
        3.2,
        dt,
      );
      groupRef.current.position.z = THREE.MathUtils.damp(
        groupRef.current.position.z,
        basePos[2],
        3.2,
        dt,
      );
      groupRef.current.scale.setScalar(
        THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 8.0, dt),
      );
    }

    if (spinGroupRef.current && !reducedMotion) {
      const t = elapsedRef.current;
      if (displayedShape === 'code-icon') {
        // Keep </> facing forward with confident 3D parallax sway rather than flipping upside-down
        spinGroupRef.current.rotation.y = Math.sin(t * 0.65) * 0.28 + pointerX * 0.55 + phase.spinBoost;
        spinGroupRef.current.rotation.x = Math.cos(t * 0.45) * 0.12 - pointerY * 0.45;
        spinGroupRef.current.rotation.z = Math.sin(t * 0.35) * 0.05;
      } else {
        spinGroupRef.current.rotation.y = t * 0.28 + pointerX * 0.6 + phase.spinBoost;
        spinGroupRef.current.rotation.x = Math.sin(t * 0.24) * 0.22 - pointerY * 0.4;
        spinGroupRef.current.rotation.z = Math.cos(t * 0.18) * 0.08;
      }
    }
  });

  const opScale = (isMobile ? 0.58 : 1.0) * meta.desktopOpacity;

  return (
    <group
      ref={groupRef}
      position={isMobile ? meta.focalMobilePos : meta.focalDesktopPos}
      scale={isMobile ? 0.56 : 1.0}
    >
      <Float
        speed={reducedMotion ? 0 : 1.35}
        rotationIntensity={reducedMotion ? 0 : 0.18}
        floatIntensity={reducedMotion ? 0 : 0.32}
      >
        <group ref={spinGroupRef}>
          {displayedShape === 'code-icon' && (
            <group>
              {/* Crisp beveled </> solid core + high-contrast cyan wireframe outline */}
              <mesh geometry={proceduralGeos.leftBracket}>
                <meshBasicMaterial color="#0EA5E9" transparent opacity={0.14 * opScale} />
              </mesh>
              <lineSegments geometry={proceduralGeos.leftEdges}>
                <lineBasicMaterial color="#22D3EE" transparent opacity={0.82 * opScale} />
              </lineSegments>

              <mesh geometry={proceduralGeos.slashBar}>
                <meshBasicMaterial color="#22D3EE" transparent opacity={0.22 * opScale} />
              </mesh>
              <lineSegments geometry={proceduralGeos.slashEdges}>
                <lineBasicMaterial color="#67E8F9" transparent opacity={0.9 * opScale} />
              </lineSegments>

              <mesh geometry={proceduralGeos.rightBracket}>
                <meshBasicMaterial color="#0EA5E9" transparent opacity={0.14 * opScale} />
              </mesh>
              <lineSegments geometry={proceduralGeos.rightEdges}>
                <lineBasicMaterial color="#22D3EE" transparent opacity={0.82 * opScale} />
              </lineSegments>

              {/* Outer framing orbital ring */}
              <mesh rotation={[Math.PI * 0.38, -Math.PI * 0.14, 0]}>
                <torusGeometry args={[1.92, 0.009, 6, 64]} />
                <meshBasicMaterial color="#38BDF8" transparent opacity={0.28 * opScale} />
              </mesh>
            </group>
          )}

          {displayedShape === 'orbital-atom' && (
            <group>
              <mesh>
                <icosahedronGeometry args={[0.52, 1]} />
                <meshBasicMaterial color="#67E8F9" wireframe transparent opacity={0.42 * opScale} />
              </mesh>
              <mesh rotation={[0.4, 0.2, 0]}>
                <torusGeometry args={[1.38, 0.014, 6, 54]} />
                <meshBasicMaterial color="#22D3EE" transparent opacity={0.45 * opScale} />
              </mesh>
              <mesh rotation={[-0.75, 0.55, Math.PI / 3]}>
                <torusGeometry args={[1.38, 0.012, 6, 54]} />
                <meshBasicMaterial color="#38BDF8" transparent opacity={0.38 * opScale} />
              </mesh>
              <mesh rotation={[0.85, -0.65, -Math.PI / 3]}>
                <torusGeometry args={[1.38, 0.012, 6, 54]} />
                <meshBasicMaterial color="#22D3EE" transparent opacity={0.34 * opScale} />
              </mesh>
            </group>
          )}

          {displayedShape === 'hex-prism' && (
            <group>
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.65, 0]}>
                <torusGeometry args={[1.05, 0.018, 6, 6]} />
                <meshBasicMaterial color="#22D3EE" transparent opacity={0.46 * opScale} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, Math.PI / 6]}>
                <torusGeometry args={[1.32, 0.02, 6, 6]} />
                <meshBasicMaterial color="#67E8F9" transparent opacity={0.5 * opScale} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.65, 0]}>
                <torusGeometry args={[1.05, 0.018, 6, 6]} />
                <meshBasicMaterial color="#38BDF8" transparent opacity={0.42 * opScale} />
              </mesh>
              <mesh>
                <cylinderGeometry args={[0.62, 0.62, 1.55, 6, 1, true]} />
                <meshBasicMaterial color="#22D3EE" wireframe transparent opacity={0.28 * opScale} />
              </mesh>
            </group>
          )}

          {displayedShape === 'tesseract-cube' && (
            <group>
              <mesh rotation={[0.45, 0.6, 0]}>
                <boxGeometry args={[1.65, 1.65, 1.65]} />
                <meshBasicMaterial color="#22D3EE" wireframe transparent opacity={0.4 * opScale} />
              </mesh>
              <mesh rotation={[-0.35, 0.9, 0.25]}>
                <boxGeometry args={[0.92, 0.92, 0.92]} />
                <meshBasicMaterial color="#67E8F9" wireframe transparent opacity={0.55 * opScale} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.34, 0]} />
                <meshBasicMaterial color="#22D3EE" wireframe transparent opacity={0.62 * opScale} />
              </mesh>
            </group>
          )}

          {displayedShape === 'double-helix' && (
            <group>
              <mesh geometry={proceduralGeos.tubeA}>
                <meshBasicMaterial color="#22D3EE" wireframe transparent opacity={0.46 * opScale} />
              </mesh>
              <mesh geometry={proceduralGeos.tubeB}>
                <meshBasicMaterial color="#38BDF8" wireframe transparent opacity={0.46 * opScale} />
              </mesh>
              <mesh position={[0, 0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.02, 0.02, 1.48, 6]} />
                <meshBasicMaterial color="#67E8F9" transparent opacity={0.45 * opScale} />
              </mesh>
              <mesh position={[0, -0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.02, 0.02, 1.48, 6]} />
                <meshBasicMaterial color="#67E8F9" transparent opacity={0.45 * opScale} />
              </mesh>
            </group>
          )}

          {displayedShape === 'trophy-crown' && (
            <group>
              <mesh>
                <tetrahedronGeometry args={[1.18, 0]} />
                <meshBasicMaterial color="#22D3EE" wireframe transparent opacity={0.46 * opScale} />
              </mesh>
              <mesh rotation={[Math.PI, Math.PI / 3, 0]}>
                <tetrahedronGeometry args={[1.18, 0]} />
                <meshBasicMaterial color="#67E8F9" wireframe transparent opacity={0.46 * opScale} />
              </mesh>
              <mesh rotation={[Math.PI / 2.2, 0, 0]} position={[0, -0.82, 0]}>
                <torusGeometry args={[1.38, 0.016, 6, 48]} />
                <meshBasicMaterial color="#38BDF8" transparent opacity={0.38 * opScale} />
              </mesh>
            </group>
          )}

          {displayedShape === 'aperture-iris' && (
            <group>
              <mesh>
                <torusGeometry args={[1.4, 0.022, 6, 48]} />
                <meshBasicMaterial color="#22D3EE" transparent opacity={0.5 * opScale} />
              </mesh>
              <mesh>
                <torusGeometry args={[0.72, 0.014, 6, 36]} />
                <meshBasicMaterial color="#67E8F9" transparent opacity={0.44 * opScale} />
              </mesh>
              {[0, 1, 2, 3, 4, 5].map((idx) => {
                const ang = (idx / 6) * Math.PI * 2;
                return (
                  <mesh
                    key={idx}
                    position={[Math.cos(ang) * 1.02, Math.sin(ang) * 1.02, 0]}
                    rotation={[0, 0, ang + 0.55]}
                  >
                    <boxGeometry args={[0.78, 0.05, 0.04]} />
                    <meshBasicMaterial color="#38BDF8" wireframe transparent opacity={0.46 * opScale} />
                  </mesh>
                );
              })}
            </group>
          )}

          {displayedShape === 'spatial-fan' && (
            <group>
              {[-1, 0, 1].map((slot) => (
                <mesh
                  key={slot}
                  position={[slot * 0.72, slot === 0 ? 0.06 : -0.04, -Math.abs(slot) * 0.36]}
                  rotation={[0, -slot * 0.34, 0]}
                >
                  <boxGeometry args={[0.76, 1.18, 0.03]} />
                  <meshBasicMaterial
                    color={slot === 0 ? '#67E8F9' : '#22D3EE'}
                    wireframe
                    transparent
                    opacity={(slot === 0 ? 0.56 : 0.34) * opScale}
                  />
                </mesh>
              ))}
            </group>
          )}

          {displayedShape === 'signal-beacon' && (
            <group>
              <mesh geometry={proceduralGeos.dartGeo} rotation={[0, 0, 0.16]}>
                <meshBasicMaterial color="#0EA5E9" transparent opacity={0.18 * opScale} />
              </mesh>
              <lineSegments geometry={proceduralGeos.dartEdges} rotation={[0, 0, 0.16]}>
                <lineBasicMaterial color="#67E8F9" transparent opacity={0.82 * opScale} />
              </lineSegments>
              <mesh position={[0.45, 0.12, -0.15]} rotation={[0.25, -0.45, 0]}>
                <torusGeometry args={[1.25, 0.014, 6, 42, Math.PI * 1.1]} />
                <meshBasicMaterial color="#22D3EE" transparent opacity={0.42 * opScale} />
              </mesh>
              <mesh position={[0.6, 0.15, -0.25]} rotation={[0.25, -0.45, 0]}>
                <torusGeometry args={[1.65, 0.012, 6, 42, Math.PI * 0.95]} />
                <meshBasicMaterial color="#38BDF8" transparent opacity={0.32 * opScale} />
              </mesh>
            </group>
          )}
        </group>
      </Float>
    </group>
  );
}
