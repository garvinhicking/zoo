// Runs in a browser: compares the soft skinning shader with its reference on the CPU.
import {
  BufferAttribute, DepthTexture, FloatType, MeshLambertMaterial, NearestFilter, PerspectiveCamera, Scene, SkinnedMesh, WebGLRenderTarget, WebGLRenderer,
} from 'three';
import { motionState, type Motion } from '../../src/animation/motion';
import { Poser } from '../../src/animation/poser';
import { SWAY_TEXEL, SoftBody } from '../../src/animation/softBody';
import { boneTransforms } from '../../src/animation/transforms';
import { uniformSelection, type Shaping, type SpeciesId } from '../../src/catalog';
import { deformVertex, pullHair, type Point } from '../../src/mesh/deform';
import { CreatureGeometry, CreatureInstance } from '../../src/render/creature';
import { createMaterials } from '../../src/render/materials';
import { applySoftSkin } from '../../src/render/softSkin';
import { runMeshJob } from '../../src/worker/meshJob';

const SIZE = 64;
const POSED: Shaping = {
  removed: [], sizes: {}, pose: { torso: [-14, 0, 5], neck: [20, 30, 0], trunk1: [-60, 0, 0], kneeFrontLeft: [50, 0, 0], tail0: [50, 30, 0], stepHindLeft: [10, 0, 10] }, weights: { head: 3, belly: 4, legFrontLeft: 4 },
};

/** Largest distance between shader and reference in metres, over a sample of vertices. */
function compare(species: SpeciesId, phase: number, offset: number, motion: Motion = 'walk', hair = false, shaping?: Shaping): { position: number; normal: number; moved: number } {
  const selection = uniformSelection(species);
  const data = runMeshJob({ id: 1, selection, mode: 'highQuality', level: 1, shaping });
  if ('error' in data) throw new Error(data.error);
  const { mesh, tissue, skeleton, details } = data;
  const poser = new Poser(skeleton);
  const soft = new SoftBody(skeleton);
  // Two frames, so that the springs are in motion as well.
  for (const time of [0, 0.03]) {
    const state = motionState(motion, { time, phase: phase + time * 0.55 });
    poser.update(state);
    soft.update(poser, state);
  }
  const geometry = new CreatureGeometry(data, 'highQuality');
  const materials = createMaterials('highQuality');
  const instance = new CreatureInstance(geometry, materials, soft, false);
  instance.group.position.set(offset, 0, -offset);
  instance.apply(poser, null);
  const skinned = instance.group.children.filter((c): c is SkinnedMesh => c instanceof SkinnedMesh)[hair ? 1 : 0];

  // Every sampled vertex becomes a triangle that covers exactly one pixel.
  const count = (hair ? details : mesh).positions.length / 3;
  const interesting = Array.from({ length: count }, (_, v) => v).filter((v) => hair ? details.hair[v * 4] > 0 : tissue.fold[v * 4] > 0 || tissue.muscles[v * 4 + 1] > 0 || tissue.sway[v * 2] > 0);
  const samples = Array.from({ length: SIZE * SIZE }, (_, i) => interesting[(i * 7) % interesting.length]);
  const body = hair ? geometry.details! : geometry.body;
  body.setIndex(new BufferAttribute(Uint32Array.from(samples.flatMap((v) => [v, v, v])), 1));
  body.setIndex(null);
  for (const [name, attribute] of Object.entries(body.attributes)) {
    const { itemSize, array } = attribute;
    const values = new (array.constructor as Float32ArrayConstructor)(samples.length * 3 * itemSize);
    samples.forEach((v, i) => {
      for (let c = 0; c < 3; c++) for (let k = 0; k < itemSize; k++) values[(i * 3 + c) * itemSize + k] = array[v * itemSize + k];
    });
    body.setAttribute(name, new BufferAttribute(values, itemSize));
  }

  const renderer = new WebGLRenderer();
  const read = (what: 'position' | 'normal'): Float32Array => {
    const material = new MeshLambertMaterial();
    material.onBeforeCompile = (shader) => {
      applySoftSkin(shader, !hair);
      shader.vertexShader = shader.vertexShader
        .replace('void main() {', 'varying vec3 vResult;\nvoid main() {')
        .replace(
          '#include <project_vertex>',
          `#include <project_vertex>
          vResult = ${what === 'position' ? '(modelMatrix * vec4(transformed, 1.0)).xyz' : 'normalize(objectNormal)'};
          int sampleIndex = gl_VertexID / 3;
          vec2 corner = vec2(gl_VertexID % 3 == 1 ? 1.9 : 0.05, gl_VertexID % 3 == 2 ? 1.9 : 0.05);
          gl_Position = vec4((vec2(sampleIndex % ${SIZE}, sampleIndex / ${SIZE}) + corner) / ${SIZE}.0 * 2.0 - 1.0, 0.0, 1.0);`,
        );
      shader.fragmentShader = 'varying vec3 vResult;\nvoid main() { gl_FragColor = vec4(vResult, 1.0); }';
    };
    material.customProgramCacheKey = () => what;
    material.depthTest = false;
    skinned.material = material;
    const target = new WebGLRenderTarget(SIZE, SIZE, { type: FloatType, magFilter: NearestFilter, minFilter: NearestFilter, depthTexture: new DepthTexture(SIZE, SIZE) });
    const scene = new Scene();
    scene.add(instance.group);
    renderer.setRenderTarget(target);
    renderer.render(scene, new PerspectiveCamera());
    const pixels = new Float32Array(SIZE * SIZE * 4);
    renderer.readRenderTargetPixels(target, 0, 0, SIZE, SIZE, pixels);
    return pixels;
  };

  const positions = read('position');
  const normals = read('normal');
  const bones = boneTransforms(skeleton, poser);
  const point = (a: Float32Array, v: number): Point => [a[v * 3], a[v * 3 + 1], a[v * 3 + 2]];
  const worst = { position: 0, normal: 0, moved: 0 };
  const lock = (v: number) => {
    const position = bones.blend(details, v, pullHair(details, v, point(details.positions, v), soft.data), 1);
    for (let s = 0; s < 2; s++) for (let k = 0; k < 3; k++) position[k] += soft.data[(SWAY_TEXEL + s) * 4 + k] * details.sway[v * 2 + s];
    const n = bones.blend(details, v, point(details.normals, v), 0);
    const length = Math.hypot(...n);
    return { position, normal: n.map((e) => e / length) as Point };
  };
  samples.forEach((v, i) => {
    const plain = hair ? bones.blend(details, v, point(details.positions, v), 1) : bones.blend(mesh, v, point(mesh.positions, v), 1);
    const expected = hair ? lock(v) : deformVertex(tissue, v, point(mesh.positions, v), point(mesh.normals, v), soft.data, (p, w) => bones.blend(mesh, v, p, w));
    const place = [offset, 0, -offset];
    const away = (a: ArrayLike<number>, b: ArrayLike<number>) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    worst.position = Math.max(worst.position, away(positions.subarray(i * 4), expected.position.map((x, k) => x + place[k])));
    worst.normal = Math.max(worst.normal, away(normals.subarray(i * 4), expected.normal));
    worst.moved = Math.max(worst.moved, away(plain, expected.position));
  });
  renderer.dispose();
  return worst;
}

declare global {
  interface Window {
    result?: { name: string; position: number; normal: number; moved: number }[];
    failure?: string;
  }
}

try {
  window.result = (['elephant', 'dog'] as const).flatMap((species) => [
    ...[0.1, 0.35, 0.6, 0.85].map((phase) => ({ name: `${species} at ${phase}`, ...compare(species, phase, phase < 0.5 ? 0 : 3) })),
    // Bodies in the air may be turned in any way.
    { name: `falling ${species}`, ...compare(species, 0.5, 3, 'fall') },
  ]).concat([false, true].map((hair) => ({ name: `${hair ? 'hair of ' : ''}posed and heavy mammoth`, ...compare('mammoth', 0.3, 3, 'trot', hair, POSED) }))).concat((['gallop', 'fall'] as const).flatMap((motion) => (['horse', 'mammoth'] as const).map((species) => ({ name: `hair of ${species} in ${motion}`, ...compare(species, 0.4, 3, motion, true) }))));
} catch (error) {
  window.failure = String(error);
}
