import { Bone, Skeleton, type WebGLProgramParametersWithUniforms } from 'three';
import { DATA_MATRICES, DRIFT_TEXEL, HAIR_TEXEL, JOINT_TEXELS, SWAY_TEXEL, type SoftBody } from '../animation/softBody';
import type { Squish } from '../animation/squish';
import { FLATTENING, MAX_SQUEEZE, SIDEWAYS } from '../mesh/deform';

/** How much darker the flanks of muscles and the bottom of folds are. */
const FLANK_SHADE = 0.75;
const CREASE_SHADE = 0.7;

const float = (value: number) => value.toFixed(6);

const DECLARATIONS = /* glsl */ `
  attribute vec4 fold;
  attribute vec4 muscles;
  attribute vec3 muscleSlopeA;
  attribute vec2 sway;
  #ifdef FINE_TISSUE
    attribute vec3 foldSlope;
    attribute vec3 muscleSlopeB;
  #else
    attribute vec4 hair;
    attribute vec3 hairGuard;
  #endif
  vec4 animalData(int i) {
    int size = textureSize(boneTexture, 0).x;
    return texelFetch(boneTexture, ivec2(i % size, i / size), 0);
  }
  float muscleTension(float index) {
    int i = int(index + 0.5);
    float value = animalData(${JOINT_TEXELS} + i / 4)[i % 4];
    return value > 0.0 ? value : value * ${float(FLATTENING)};
  }`;

/** Runs once per vertex, before normals and positions are needed. */
const PREPARE = /* glsl */ `
  int jointIndex = int(floor(fold.x));
  float jointShare = fract(fold.x);
  vec4 jointPivot = jointShare > 0.0 ? animalData(jointIndex * 2) : vec4(0.0);
  float squeezeGain = (inversesqrt(clamp(1.0 - jointPivot.w * fold.z, ${float(MAX_SQUEEZE)}, 1.6)) - 1.0) * jointShare;
  float tensionA = muscles.y > 0.0 ? muscleTension(muscles.x) : 0.0;
  float tensionB = 0.0;
  #ifdef FINE_TISSUE
    if (muscles.w > 0.0) tensionB = muscleTension(muscles.z);
  #endif`;

const NORMAL = /* glsl */ `
  objectNormal -= tensionA * muscleSlopeA;
  #ifdef FINE_TISSUE
    objectNormal -= tensionB * muscleSlopeB + squeezeGain * foldSlope;
  #endif`;

const POSITION = /* glsl */ `
  #ifndef FINE_TISSUE
  if (hair.x > 0.0) {
    vec4 drift = animalData(${DRIFT_TEXEL});
    vec3 pull = animalData(${HAIR_TEXEL} + int(hair.y + 0.5)).xyz;
    pull += drift.y * vec3(sin(drift.x + hair.z), 0.6 * sin(drift.x * 0.83 + hair.z * 1.7), cos(drift.x * 0.71 + hair.z));
    pull *= hair.x;
    // Locks slide along the skin instead of into it.
    transformed += pull - hairGuard * min(0.0, dot(pull, hairGuard) + hair.w);
  }
  #endif
  transformed += normal * (tensionA * muscles.y + tensionB * muscles.w);
  vec4 skinVertex = bindMatrix * vec4(transformed, 1.0);
  vec4 skinned = boneMatX * skinVertex * skinWeight.x + boneMatY * skinVertex * skinWeight.y
    + boneMatZ * skinVertex * skinWeight.z + boneMatW * skinVertex * skinWeight.w;
  if (jointShare > 0.0) {
    vec3 hinge = animalData(jointIndex * 2 + 1).xyz;
    vec3 fromPivot = skinned.xyz - jointPivot.xyz;
    vec3 sideways = hinge * dot(fromPivot, hinge);
    float cut = sqrt(1.0 - 2.0 * fold.y * (1.0 - fold.y) * (1.0 - cos(jointPivot.w)));
    float radial = (1.0 - jointShare + jointShare / cut) * (1.0 + squeezeGain * fold.w);
    float lateral = 1.0 + squeezeGain * ${float(SIDEWAYS)} * max(0.0, fold.w);
    skinned.xyz = jointPivot.xyz + (fromPivot - sideways) * radial + sideways * lateral;
  }
  if (sway.x > 0.0) skinned.xyz += animalData(${SWAY_TEXEL}).xyz * sway.x;
  if (sway.y > 0.0) skinned.xyz += animalData(${SWAY_TEXEL + 1}).xyz * sway.y;
  transformed = (bindMatrixInverse * skinned).xyz;
  #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
    // Little light reaches the flanks of a tense muscle and the bottom of a fold.
    float flank = min(1.0, length(muscleSlopeA) * abs(tensionA));
    float crease = fold.z > 0.0 ? clamp(squeezeGain * (1.0 - fold.w), 0.0, 1.0) : 0.0;
    vColor.rgb *= (1.0 - ${float(FLANK_SHADE)} * flank) * (1.0 - ${float(CREASE_SHADE)} * crease) * (1.0 + 2.2 * tensionA * muscles.y);
  #endif`;

/**
 * Replaces the plain skinning of a built-in material by the soft one. The fine skin has no
 * room left for the two attributes of hair, which is a mesh of its own there.
 */
export function applySoftSkin(shader: Pick<WebGLProgramParametersWithUniforms, 'vertexShader'>, fine: boolean): void {
  shader.vertexShader = (fine ? '#define FINE_TISSUE\n' : '') + shader.vertexShader
    .replace('#include <skinning_pars_vertex>', `#include <skinning_pars_vertex>\n${DECLARATIONS}`)
    // Depth materials have no normals, so the preparation belongs to the bones.
    .replace('#include <skinbase_vertex>', `#include <skinbase_vertex>\n${PREPARE}`)
    .replace('#include <skinnormal_vertex>', `${NORMAL}\n#include <skinnormal_vertex>`)
    .replace('#include <skinning_vertex>', POSITION);
}

/**
 * Bones of one animal. The first matrices carry the soft tissue data instead of
 * real bones. That way every copy of an animal and its shadow get their own values.
 */
export class AnimalBones extends Skeleton {
  constructor(
    bones: Bone[],
    private readonly soft: SoftBody,
    private readonly root: Bone,
  ) {
    super([...Array.from({ length: DATA_MATRICES }, () => new Bone()), ...bones]);
  }

  /**
   * Rubber body that stretches the bones of the next picture, see `Squish.maps`. Bones only turn;
   * whatever makes them longer or thinner is put on top of their finished places here, so that
   * neither the vertices nor the shaders have to know about it.
   */
  stretch: Squish | null = null;

  override update(): void {
    const place = this.root.parent?.matrixWorld.elements;
    if (this.stretch && place) {
      const { maps } = this.stretch;
      for (let i = DATA_MATRICES; i < this.bones.length; i++) {
        const e = this.bones[i].matrixWorld.elements;
        const m = (i - DATA_MATRICES) * 12;
        for (let column = 0; column < 4; column++) {
          const at = column * 4;
          // The last column is a place, seen from where the animal stands.
          const [x, y, z, w] = column < 3 ? [e[at], e[at + 1], e[at + 2], 0] : [e[at] - place[12], e[at + 1] - place[13], e[at + 2] - place[14], 1];
          for (let row = 0; row < 3; row++) e[at + row] = maps[m + row * 4] * x + maps[m + row * 4 + 1] * y + maps[m + row * 4 + 2] * z + w * (maps[m + row * 4 + 3] + place[12 + row]);
        }
      }
      this.stretch = null;
    }
    super.update();
    const target = this.boneMatrices;
    if (!target) return;
    target.set(this.soft.data);
    // Joints are given relative to the animal, which may stand anywhere.
    if (!place) return;
    if (place[0] < 0) {
      // Turned around to face another animal: so do the pivots, their hinges and the swing of tissue and hair.
      for (let j = 0; j < JOINT_TEXELS; j++) turnAround(target, j * 4);
      for (let j = 0; j < 2; j++) turnAround(target, (SWAY_TEXEL + j) * 4);
    }
    for (let j = 0; j < JOINT_TEXELS / 2; j++) for (let k = 0; k < 3; k++) target[j * 8 + k] += place[12 + k];
  }
}

/** Half a turn around the vertical axis. */
function turnAround(values: Float32Array | number[], at: number): void {
  values[at] = -values[at];
  values[at + 2] = -values[at + 2];
}
