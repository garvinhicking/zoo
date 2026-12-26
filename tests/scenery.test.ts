import { Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import { WALK_SPEED, footStep } from '../src/animation/gait';
import { advanceMotion, initialMotion, motionIndex, motionState, type Motion } from '../src/animation/motion';
import { Poser } from '../src/animation/poser';
import { NATURAL, SPECIES_IDS, uniformSelection, type Selection, type Shaping } from '../src/catalog';
import { atmosphereOf } from '../src/scenery/atmosphere';
import { Kind, trianglesOf } from '../src/scenery/builder';
import { luminance, times } from '../src/scenery/colors';
import { LAND_BUDGET, buildLandscape, terrainOf } from '../src/scenery/landscapes';
import { PARTICLE_BUDGET, buildParticles, particleKind } from '../src/scenery/particles';
import { placeVertex, visibility } from '../src/scenery/placement';
import { BACKDROPS, BODIES, CLOUDS, DEFAULT_SCENERY, TIMES, WEATHERS, bodyOf, loadScenery, readScenery, saveScenery, showsSky, type Scenery } from '../src/scenery/scenery';
import { SKY_BUDGET, buildSky } from '../src/scenery/sky';
import { MOUNTAIN_PATH, STEPPING_STONES, hullAt, soleOf, waterline, type Terrain } from '../src/scenery/terrain';
import { buildSkeleton } from '../src/skeleton/build';
import { CameraRig, viewPosition } from '../src/view/camera';
import { SAMPLES } from './helpers';

const DT = 1 / 60;
const places = BACKDROPS.map(([id]) => id);

describe('ground and feet', () => {
  /** Highest point by which the real ground pokes through a carrying sole, and distance of its contact from the ground plane it rests on. */
  function walkOver(terrain: Terrain, selection: Selection, shaping: Shaping, seconds: number) {
    const skeleton = buildSkeleton(selection, shaping);
    const poser = new Poser(skeleton, terrain);
    const worst = { through: 0, above: 0, slip: 0, slide: 0, jump: 0 };
    let state = initialMotion();
    let last: Record<string, { z: number; carries: boolean }> = {};
    let height = NaN;
    const plan: [Motion, number][] = [['stand', 0.4], ['walk', seconds], ['stand', 1]];
    for (const [motion, duration] of plan) {
      for (let t = 0; t < duration; t += DT) {
        poser.update((state = advanceMotion(state, DT, motion, skeleton.stride)));
        const base = terrain.base(state.ground);
        const walk = state.mix[motionIndex('walk')];
        const now: typeof last = {};
        for (const slot of skeleton.legSlots) {
          const { foot, contact, upper } = skeleton.legs[slot];
          const carries = footStep(slot, state.phase).lift === 0;
          const p = poser.contactPoint(slot);
          const sole = soleOf(skeleton.shapes, foot, contact, skeleton.bones[foot].rest[1]);
          let gap = Infinity;
          for (const x of [-sole.side, 0, sole.side]) {
            for (const z of [-sole.back, 0, sole.front]) {
              const at = new Vector3(x, 0, z).applyQuaternion(poser.worldRotation[foot]).add(p);
              const ground = terrain.height(at.x, at.z + state.ground) - base;
              // A foot may brush the edge of a stone while it swings, but it never sinks in while it carries.
              if (carries || walk === 0) worst.through = Math.max(worst.through, ground - at.y);
              gap = Math.min(gap, at.y - ground);
            }
          }
          if (carries || walk === 0) worst.above = Math.max(worst.above, gap);
          if (walk === 1 && carries && last[slot]?.carries) worst.slip = Math.max(worst.slip, Math.abs(p.z - last[slot].z + WALK_SPEED * skeleton.stride * DT));
          worst.slide = Math.max(worst.slide, Math.abs(poser.slide[upper]));
          now[slot] = { z: p.z, carries };
        }
        if (!Number.isNaN(height)) worst.jump = Math.max(worst.jump, Math.abs(poser.stand.height - height));
        height = poser.stand.height;
        last = now;
      }
    }
    return worst;
  }

  const shapes: [string, Selection, Shaping][] = [
    ...SPECIES_IDS.map((species): [string, Selection, Shaping] => [species, uniformSelection(species), NATURAL]),
    ...SAMPLES.map(([name, selection]): [string, Selection, Shaping] => [name, selection, NATURAL]),
    ['elephant on three legs', uniformSelection('elephant'), { ...NATURAL, removed: ['legFrontLeft'] }],
    ['dog without front legs', uniformSelection('dog'), { ...NATURAL, removed: ['legFrontLeft', 'legFrontRight'] }],
    ['elephant on two legs', uniformSelection('elephant'), { ...NATURAL, stance: 2 }],
    ['horse with one long and one short leg', uniformSelection('horse'), { ...NATURAL, sizes: { legHindLeft: { length: 1.4, width: 1 }, legFrontRight: { length: 0.7, width: 1 } } }],
  ];

  test.each([['stones', STEPPING_STONES], ['mountains', MOUNTAIN_PATH]] as const)('every animal stands and walks on %s', (_name, terrain) => {
    for (const [name, selection, shaping] of shapes) {
      const worst = walkOver(terrain, selection, shaping, 7);
      expect(worst.through, `${name} sinks in`).toBeLessThan(0.015);
      expect(worst.above, `${name} hovers`).toBeLessThan(0.02);
      expect(worst.slip, `${name} slips`).toBeLessThan(0.002);
      expect(worst.jump, `${name} jumps`).toBeLessThan(0.02);
      // Legs may not be torn out of the body.
      expect(worst.slide, `${name} stretches`).toBeLessThan(0.245);
    }
  });

  test('flat ground keeps all feet at height 0', () => {
    for (const place of places) {
      const terrain = terrainOf(place);
      if (!terrain.flat || terrain.afloat) continue;
      const poser = new Poser(buildSkeleton(uniformSelection('dog')), terrain);
      poser.update(motionState('walk', { phase: 0.4, ground: 5, time: 2 }));
      expect(poser.stand).toEqual({ height: 0, lean: 0 });
      expect(poser.contactPoint('legFrontLeft').y).toBeCloseTo(0, 3);
    }
  });

  test('the drawn ground has exactly the computed height', () => {
    for (const [place, terrain] of [['stones', STEPPING_STONES], ['mountains', MOUNTAIN_PATH]] as const) {
      const mesh = buildLandscape(place, false).mesh!;
      const travel = 7.3;
      const passing = { travel, time: 1, period: terrain.period, lift: -terrain.base(travel), eye: [0, 0] as const, swell: 0 };
      const triangles = Array.from({ length: trianglesOf(mesh) }, (_, t) => t)
        // Only what belongs to the ground, not things that stand on it.
        .filter((t) => (place === 'stones' ? mesh.place[t * 12 + 2] === 0 && t >= 2 && t < 6000 : mesh.place[t * 12 + 3] === Kind.Strip))
        .map((t) => [0, 1, 2].map((k) => placeVertex(mesh, t * 3 + k, passing)));
      const drawn = (x: number, z: number) => {
        let height = place === 'stones' ? -terrain.base(travel) : -Infinity;
        for (const [a, b, c] of triangles) {
          const area = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]);
          if (Math.abs(area) < 1e-9) continue;
          const u = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / area;
          const v = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / area;
          if (u >= 0 && v >= 0 && u + v <= 1) height = Math.max(height, a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v);
        }
        return height;
      };
      for (let i = 0; i < 150; i++) {
        const [x, z] = [((i * 0.618) % 1) * 2.6 - 1.3, ((i * 0.377) % 1) * 5 - 2.5];
        expect(drawn(x, z), `${place} at ${x}, ${z}`).toBeCloseTo(terrain.height(x, z + travel) - terrain.base(travel), 3);
      }
    }
  });

  test('the camera stays above uneven ground', () => {
    const travel = 3;
    const floor = (x: number, z: number) => MOUNTAIN_PATH.height(x, z + travel) - MOUNTAIN_PATH.base(travel);
    const rig = new CameraRig({ target: new Vector3(0, 1.7, 0), distance: 9, azimuth: 0, polar: 2.4 });
    rig.setFloor(floor);
    for (let i = 0; i < 40; i++) {
      const p = viewPosition(rig.view);
      expect(p.y).toBeGreaterThan(floor(p.x, p.z) + 0.1);
      rig.orbit(0.16, 0.1);
    }
  });
});

describe('water', () => {
  test('every animal floats with a wet belly and a dry face', () => {
    for (const species of SPECIES_IDS) {
      const skeleton = buildSkeleton(uniformSelection(species));
      const level = waterline(skeleton.shapes, skeleton.swims);
      const torso = skeleton.shapes.filter(({ part }) => ['chest', 'belly', 'rump'].includes(part));
      const heights = torso.flatMap((s) => (s.kind === 'capsule' ? [s.from[1], s.to[1]].map((y) => [y - Math.max(...s.radii), y + Math.max(...s.radii)]) : [[s.center[1] - s.radii[1], s.center[1] + s.radii[1]]]));
      expect(level, species).toBeGreaterThan(Math.min(...heights.map(([low]) => low)));
      expect(level, species).toBeLessThan(Math.max(...heights.map(([, high]) => high)));
      if (!skeleton.swims) expect(skeleton.bones.find(({ name }) => name === 'eyes.left')!.rest[1], species).toBeGreaterThan(level);
      const hull = hullAt(skeleton.shapes, level);
      expect(hull.halfLength).toBeGreaterThan(0.15);
      expect(hull.halfLength).toBeLessThan(2.5);
    }
  });

  test('the whole animal rises and sinks with the waves', () => {
    const skeleton = buildSkeleton(uniformSelection('dog'));
    const poser = new Poser(skeleton, terrainOf('water'));
    const heights: number[] = [];
    for (let t = 0; t < 6; t += 0.1) {
      poser.update({ ...initialMotion(), time: t });
      heights.push(poser.stand.height);
      for (const slot of skeleton.legSlots) expect(Math.abs(poser.contactPoint(slot).y - poser.stand.height)).toBeLessThan(0.04);
    }
    expect(Math.max(...heights) - Math.min(...heights)).toBeGreaterThan(0.06);
  });
});

describe('landscapes', () => {
  test.each(places)('%s stays within its budget and passes by without gaps', (place) => {
    for (const [mode, high] of [['performance', false], ['highQuality', true]] as const) {
      const { mesh, period, terrain } = buildLandscape(place, high);
      if (!mesh) {
        expect(place).toBe('plain');
        continue;
      }
      expect(trianglesOf(mesh)).toBeLessThanOrEqual(LAND_BUDGET[mode]);
      expect(period % terrain.period === 0 || terrain.flat).toBe(true);
      for (const values of [mesh.position, mesh.normal, mesh.color, mesh.place]) expect(values.every(Number.isFinite)).toBe(true);
      // Nothing solid stands in the way of the animal.
      for (let v = 0; v < mesh.place.length / 4; v++) {
        if (mesh.trait[v * 3 + 2] >= 0.5) expect(Math.abs(mesh.place[v * 4])).toBeGreaterThan(2.4);
      }
      // One full period further, everything is back in its place.
      const passing = { travel: 0, time: 0, period, lift: 0, eye: [8, 3] as const, swell: 0 };
      for (let v = 0; v < mesh.place.length / 4; v += 97) {
        const [a, b] = [placeVertex(mesh, v, passing), placeVertex(mesh, v, { ...passing, travel: period })];
        a.forEach((value, k) => expect(b[k]).toBeCloseTo(value, 4));
      }
    }
  });

  test('things between camera and animal give way', () => {
    expect(visibility(5, 0, 1, [10, 0])).toBe(0);
    expect(visibility(-5, 0, 1, [10, 0])).toBe(1);
    expect(visibility(5, 6, 1, [10, 0])).toBe(1);
    expect(visibility(5, 0, 0, [10, 0])).toBe(1);
  });
});

describe('choices', () => {
  const all: Scenery[] = [];
  for (const [backdrop] of BACKDROPS) for (const [time] of TIMES) for (const [clouds] of CLOUDS) for (const [weather] of WEATHERS) for (const [body] of BODIES) all.push({ ...DEFAULT_SCENERY, backdrop, time, clouds, weather, body });

  test('all combinations give valid light and a sky within its budget', () => {
    expect(all).toHaveLength(11 * 4 * 3 * 4 * 6);
    for (const scenery of all) {
      const air = atmosphereOf(scenery);
      for (const color of [...air.sky, air.below, air.tint, air.fill.sky, air.fill.ground, air.sun.color]) for (const v of color) expect(v >= 0 && v <= 1.05).toBe(true);
      // The animal is always lit well enough to stand out.
      expect(air.fill.intensity + air.sun.intensity).toBeGreaterThan(2);
      const { position, color } = buildSky(scenery, air);
      if (position.length / 9 > SKY_BUDGET.performance || !position.every(Number.isFinite) || !color.every(Number.isFinite)) throw new Error(`${JSON.stringify(scenery)}: ${position.length / 9}`);
    }
  });

  test('sky, bodies and weather follow the choice', () => {
    expect(bodyOf({ body: 'auto', time: 'day' })).toBe('sun');
    expect(bodyOf({ body: 'auto', time: 'night' })).toBe('moon');
    const size = (change: Partial<Scenery>) => {
      const scenery = { ...DEFAULT_SCENERY, ...change };
      return buildSky(scenery, atmosphereOf(scenery)).discs.length;
    };
    expect(size({ clouds: 'none' })).toBeLessThan(size({ clouds: 'few' }));
    expect(size({ clouds: 'few' })).toBeLessThan(size({ clouds: 'many' }));
    expect(size({ body: 'none' })).toBeLessThan(size({ body: 'mushroom' }));
    // Neither under water nor in the studio the sky matters.
    expect(size({ backdrop: 'plain', clouds: 'many' })).toBe(0);
    expect(particleKind({ backdrop: 'underwater', weather: 'snow' })).toBe('bubbles');
    expect(particleKind({ backdrop: 'plain', weather: 'rain' })).toBeNull();
    for (const kind of ['rain', 'snow', 'leaves', 'bubbles'] as const) {
      expect(buildParticles(kind, false).seed.length / 9).toBeLessThanOrEqual(PARTICLE_BUDGET.performance);
      expect(buildParticles(kind, true).seed.length / 9).toBeLessThanOrEqual(PARTICLE_BUDGET.highQuality);
    }
  });

  test('night darkens the land, not the animal', () => {
    for (const backdrop of places.filter((place) => showsSky({ backdrop: place }))) {
      const [day, night] = (['day', 'night'] as const).map((time) => atmosphereOf({ ...DEFAULT_SCENERY, backdrop, time }));
      const light = (air: typeof day) => luminance(air.fill.sky) * air.fill.intensity + luminance(air.sun.color) * air.sun.intensity;
      const land = (air: typeof day) => light(air) * luminance(times(air.tint, [1, 1, 1]));
      expect(land(night) / land(day), backdrop).toBeLessThan(0.55);
      expect(light(night) / light(day), backdrop).toBeGreaterThan(0.45);
    }
  });

  test('a stored choice survives, anything broken becomes the default', () => {
    const store = new Map<string, string>();
    const storage = { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => void store.set(key, value) };
    const chosen: Scenery = { backdrop: 'plain', color: '#123abc', time: 'dusk', clouds: 'many', weather: 'snow', body: 'mars' };
    saveScenery(storage, chosen);
    expect(loadScenery(storage)).toEqual(chosen);
    store.set('zoo.scenery', '{broken');
    expect(loadScenery(storage)).toEqual(DEFAULT_SCENERY);
    expect(readScenery({ backdrop: 'moonbase', time: 'night', color: 'red', clouds: 7 })).toEqual({ ...DEFAULT_SCENERY, time: 'night' });
    expect(readScenery(null)).toEqual(DEFAULT_SCENERY);
    const refuse = { getItem: () => { throw new Error('blocked'); } };
    expect(loadScenery(refuse)).toEqual(DEFAULT_SCENERY);
  });
});
