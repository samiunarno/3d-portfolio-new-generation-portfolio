import test from 'node:test';
import assert from 'node:assert/strict';
import { PARTICLE_FIELD_CONFIG, PORTFOLIO_SECTIONS } from '../config';
import { ACHIEVEMENTS } from '../data/achievements';
import { EXPERIENCE_ITEMS } from '../data/experience';
import { MOUSE_CAROUSEL_ITEMS } from '../data/mouseCarousel';
import { PROJECTS } from '../data/projects';
import { SHOWCASE_SLIDES, SHOWCASE_VERTICAL_LANES } from '../data/showcaseSlides';
import { SKILLS } from '../data/skills';
import {
  ALL_SECTION_SHAPES,
  generateSectionShapeBuffer,
  resolveSectionShape,
} from './sectionShapes';
import {
  advanceSlideIndex,
  computeCardTilt,
  computeCarouselSlotTransform,
  computeEffectiveParticleCount,
  computeMorphWeights,
  filterAchievements,
  filterProjects,
  filterSkills,
  filterTimelineEntries,
  generateParticleBuffers,
  interpolateScrollSceneTarget,
  partitionSlidesIntoColumns,
  resolveActiveSection,
  snapSpinToFullTurn,
  validateContactForm,
} from './portfolioLogic';

test('computeEffectiveParticleCount uses 8,000 on desktop and reduces by 70% on mobile', () => {
  assert.equal(computeEffectiveParticleCount(8000, false, 0.3), 8000);
  assert.equal(computeEffectiveParticleCount(8000, true, 0.3), 2400);
  assert.equal(computeEffectiveParticleCount(PARTICLE_FIELD_CONFIG.defaultCount, true, PARTICLE_FIELD_CONFIG.mobileParticleScale), 2400);
});

test('generateParticleBuffers returns bounded finite arrays of expected length', () => {
  const count = 400;
  const buffers = generateParticleBuffers(count, 42);
  assert.equal(buffers.positions.length, count * 3);
  assert.equal(buffers.morphPositionsA.length, count * 3);
  assert.equal(buffers.morphPositionsB.length, count * 3);
  assert.equal(buffers.phases.length, count);
  assert.equal(buffers.scales.length, count);
  assert.equal(buffers.mixWeights.length, count);

  for (let i = 0; i < buffers.positions.length; i++) {
    assert.equal(Number.isFinite(buffers.positions[i]), true);
    assert.equal(Number.isFinite(buffers.morphPositionsA[i]), true);
    assert.equal(Number.isFinite(buffers.morphPositionsB[i]), true);
    assert.ok(Math.abs(buffers.positions[i]) < 20);
    assert.ok(Math.abs(buffers.morphPositionsA[i]) < 25);
    assert.ok(Math.abs(buffers.morphPositionsB[i]) < 25);
  }
  for (let i = 0; i < count; i++) {
    assert.ok(buffers.scales[i] > 0 && buffers.scales[i] < 3);
    assert.ok(buffers.mixWeights[i] >= 0 && buffers.mixWeights[i] <= 1);
  }
});

test('computeMorphWeights transitions cleanly across scroll stops and sums to 1', () => {
  assert.deepEqual(computeMorphWeights(0), [1, 0, 0]);
  assert.deepEqual(computeMorphWeights(0.5), [0, 1, 0]);
  assert.deepEqual(computeMorphWeights(1), [0, 0, 1]);

  const mid = computeMorphWeights(0.25);
  const sum = mid[0] + mid[1] + mid[2];
  assert.ok(Math.abs(sum - 1) < 1e-6);
});

test('computeCardTilt clamps pointer offsets and computes opposing tilt angles', () => {
  const rect = { left: 100, top: 100, width: 300, height: 200 };
  const center = computeCardTilt(250, 200, rect, 8);
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);

  const clamped = computeCardTilt(999, -50, rect, 6);
  assert.equal(clamped.rotateY, 6);
  assert.equal(clamped.rotateX, 6);
  assert.equal(clamped.spotlightX, 300);
  assert.equal(clamped.spotlightY, 0);
});

test('snapSpinToFullTurn rounds drag angle cleanly to nearest 360-degree turn', () => {
  assert.equal(snapSpinToFullTurn(190), 360);
  assert.equal(snapSpinToFullTurn(170), 0);
  assert.equal(snapSpinToFullTurn(-200), -360);
  assert.equal(snapSpinToFullTurn(Number.NaN), 0);
});

test('advanceSlideIndex and partitionSlidesIntoColumns manage vertical slider lanes cleanly', () => {
  assert.equal(SHOWCASE_SLIDES.length, 12);
  assert.equal(advanceSlideIndex(0, 5, 1), 1);
  assert.equal(advanceSlideIndex(4, 5, 1), 0);
  assert.equal(advanceSlideIndex(0, 5, -1), 4);
  assert.equal(advanceSlideIndex(2, 0, 1), 0);

  const columns = partitionSlidesIntoColumns(SHOWCASE_SLIDES, SHOWCASE_VERTICAL_LANES);
  assert.equal(columns.length, 3);
  assert.deepEqual(
    columns.map((c) => c.length),
    [4, 4, 4],
  );
});

test('computeCarouselSlotTransform produces symmetric 3D arc coordinates and cyclic wraparound', () => {
  assert.equal(MOUSE_CAROUSEL_ITEMS.length, 7);

  const center = computeCarouselSlotTransform(3, 3, 7, 280);
  assert.equal(center.wrappedOffset, 0);
  assert.equal(center.translateX, 0);
  assert.equal(center.translateZ, 0);
  assert.equal(center.rotateY, 0);
  assert.equal(center.scale, 1);
  assert.equal(center.opacity, 1);

  const left = computeCarouselSlotTransform(2, 3, 7, 280);
  const right = computeCarouselSlotTransform(4, 3, 7, 280);
  assert.equal(left.wrappedOffset, -1);
  assert.equal(right.wrappedOffset, 1);
  assert.equal(left.translateX, -right.translateX);
  assert.equal(left.rotateY, -right.rotateY);
  assert.equal(left.scale, right.scale);
  assert.equal(left.translateZ, right.translateZ);

  // Cyclic wraparound: card 0 when cursor is at 6 should sit at +1 to the right
  const wrappedRight = computeCarouselSlotTransform(0, 6, 7, 280);
  assert.equal(wrappedRight.wrappedOffset, 1);
  assert.equal(wrappedRight.translateX, 280);

  // Far slots fade out smoothly
  const farSlot = computeCarouselSlotTransform(0, 3, 7, 280);
  assert.equal(farSlot.opacity, 0);
});

test('every portfolio section resolves to a distinct 3D shape with Hero starting on </> code-icon', () => {
  const heroShape = resolveSectionShape('hero');
  assert.equal(heroShape.shapeId, 'code-icon');

  const seenShapes = new Set<string>([heroShape.shapeId]);
  for (const section of PORTFOLIO_SECTIONS) {
    const resolved = resolveSectionShape(section.id);
    assert.equal(seenShapes.has(resolved.shapeId), false, `Duplicate shape for ${section.id}`);
    seenShapes.add(resolved.shapeId);
  }
  assert.equal(seenShapes.size, ALL_SECTION_SHAPES.length);

  for (const shapeId of ALL_SECTION_SHAPES) {
    const buf = generateSectionShapeBuffer(shapeId, 240, 1);
    assert.equal(buf.length, 240 * 3);
    for (let i = 0; i < buf.length; i++) {
      assert.equal(Number.isFinite(buf[i]), true);
      assert.ok(Math.abs(buf[i]) < 20);
    }
  }
});

test('interpolateScrollSceneTarget clamps progress and interpolates smoothly between keyframes', () => {
  const start = interpolateScrollSceneTarget(-0.2, PARTICLE_FIELD_CONFIG.sectionKeyframes);
  assert.deepEqual(start.cameraPosition, PARTICLE_FIELD_CONFIG.sectionKeyframes[0].cameraPosition);
  assert.equal(start.blendT, 0);

  const end = interpolateScrollSceneTarget(1.5, PARTICLE_FIELD_CONFIG.sectionKeyframes);
  const last = PARTICLE_FIELD_CONFIG.sectionKeyframes[PARTICLE_FIELD_CONFIG.sectionKeyframes.length - 1];
  assert.deepEqual(end.cameraPosition, last.cameraPosition);

  const mid = interpolateScrollSceneTarget(0.5, PARTICLE_FIELD_CONFIG.sectionKeyframes);
  for (const val of mid.cameraPosition) {
    assert.equal(Number.isFinite(val), true);
  }
  assert.ok(mid.blendT >= 0 && mid.blendT <= 1);
});

test('PROJECTS dataset loads exactly 6 case studies and filters cleanly', () => {
  assert.equal(PROJECTS.length, 6);
  assert.equal(filterProjects(PROJECTS, 'All').length, 6);
  assert.equal(filterProjects(PROJECTS, 'Systems').length, 3);
  assert.equal(filterProjects(PROJECTS, 'Graphics & AI').length, 2);
  assert.equal(filterProjects(PROJECTS, 'Full-Stack').length, 1);
  assert.equal(filterProjects(PROJECTS, 'All', 'vulkan').length, 1);
});

test('filterSkills, filterTimelineEntries, and filterAchievements filter items accurately', () => {
  assert.equal(filterSkills(SKILLS, 'All').length, SKILLS.length);
  assert.ok(filterSkills(SKILLS, 'Languages').every((s) => s.category === 'Languages'));

  assert.equal(filterTimelineEntries(EXPERIENCE_ITEMS, 'All').length, EXPERIENCE_ITEMS.length);
  assert.ok(filterTimelineEntries(EXPERIENCE_ITEMS, 'Research').every((e) => e.kind === 'Research'));

  assert.equal(filterAchievements(ACHIEVEMENTS, 'All').length, 6);
  assert.ok(filterAchievements(ACHIEVEMENTS, 'Competitions').every((a) => a.category === 'Competitions'));
});

test('resolveActiveSection selects section matching scroll anchor and handles bottom lock', () => {
  const rects = [
    { id: 'hero', top: -800 },
    { id: 'about', top: -200 },
    { id: 'skills', top: 160 },
    { id: 'contact', top: 1200 },
  ];

  assert.equal(resolveActiveSection(rects, 200, false), 'skills');
  assert.equal(resolveActiveSection(rects, 120, false), 'about');
  assert.equal(resolveActiveSection(rects, 120, true), 'contact');
  assert.equal(resolveActiveSection([], 200, false), 'hero');
});

test('validateContactForm rejects invalid fields and accepts valid input', () => {
  const invalid = validateContactForm({
    name: 'A',
    email: 'invalid-email',
    subject: 'Hi',
    message: 'Too short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    name: 'Elena Vance',
    email: 'elena@example.com',
    subject: 'Summer 2027 Internship',
    message: 'Hello, we reviewed your Vulkan renderer and would like to schedule an interview.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});
