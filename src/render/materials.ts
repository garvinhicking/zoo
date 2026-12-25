import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshDepthMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  type Material,
} from 'three';
import type { RenderMode } from '../mesh/quality';
import { applySoftSkin } from './softSkin';
import { SKIN_TEXTURE_SIZE, skinTexturePixels } from './skinTexture';

/** Computing the pattern takes a while, so mode changes reuse it. */
let cachedPixels: ReturnType<typeof skinTexturePixels> | undefined;

export interface CreatureMaterials {
  body: Material;
  details: Material;
  /** Casts the shadow of the deformed body. */
  bodyDepth: Material | null;
  dispose(): void;
}

export function createMaterials(mode: RenderMode): CreatureMaterials {
  if (mode === 'performance') {
    const shared = new MeshLambertMaterial({ vertexColors: true });
    shared.onBeforeCompile = (shader) => applySoftSkin(shader, false);
    return { body: shared, details: shared, bodyDepth: null, dispose: () => shared.dispose() };
  }
  const texture = new DataTexture((cachedPixels ??= skinTexturePixels()), SKIN_TEXTURE_SIZE, SKIN_TEXTURE_SIZE);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  const body = skinMaterial(texture);
  const details = detailMaterial();
  const bodyDepth = new MeshDepthMaterial();
  bodyDepth.onBeforeCompile = (shader) => applySoftSkin(shader, true);
  return {
    body,
    details,
    bodyDepth,
    dispose() {
      bodyDepth.dispose();
      body.dispose();
      details.dispose();
      texture.dispose();
    },
  };
}

/** Eyes shine, lids and hair do not: each vertex carries its own gloss. */
function detailMaterial(): MeshStandardMaterial {
  const material = new MeshStandardMaterial({ vertexColors: true });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float gloss;\nvarying float vGloss;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGloss = gloss;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGloss;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(0.9, 0.12, vGloss);');
  };
  return material;
}

/**
 * Adds wrinkles and fur to the standard material. The body has no texture
 * coordinates, so the pattern is projected along the three axes of the rest
 * pose; that keeps it attached to the skin while the animal moves.
 *
 * surfaceMix: x skin, y fur, z trunk folds, w moist areas.
 */
function skinMaterial(texture: DataTexture): MeshStandardMaterial {
  const material = new MeshStandardMaterial({ vertexColors: true });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.skinMap = { value: texture };
    applySoftSkin(shader, true);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute vec4 surfaceMix;
        varying vec4 vSurfaceMix;
        varying vec3 vRestPosition;
        varying vec3 vRestNormal;
        varying float vCrease;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vSurfaceMix = surfaceMix;
        vRestPosition = position;
        vRestNormal = normal;
        // Light hardly reaches into a tight crease.
        vCrease = fold.z > 0.0 ? clamp(squeezeGain * (0.5 - fold.w), 0.0, 0.6) : 0.0;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D skinMap;
        varying vec4 vSurfaceMix;
        varying vec3 vRestPosition;
        varying vec3 vRestNormal;
        varying float vCrease;
        vec4 projected(float scale, vec3 axis) {
          vec3 p = vRestPosition * scale;
          return texture2D(skinMap, p.zy) * axis.x + texture2D(skinMap, p.xz) * axis.y + texture2D(skinMap, p.xy) * axis.z;
        }
        vec3 bumped(vec3 position, vec3 n, float height) {
          vec3 dx = dFdx(position);
          vec3 dy = dFdy(position);
          vec3 r1 = cross(dy, n);
          vec3 r2 = cross(n, dx);
          float det = dot(dx, r1);
          vec3 gradient = sign(det) * (dFdx(height) * r1 + dFdy(height) * r2);
          return normalize(abs(det) * n - gradient);
        }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 axis = pow(abs(normalize(vRestNormal)), vec3(4.0));
        axis /= axis.x + axis.y + axis.z;
        vec4 coarse = projected(1.1, axis);
        vec4 fine = projected(3.7, axis);
        float fold = sqrt(abs(sin(vRestPosition.y * 38.0 + coarse.b * 5.0)));
        float skinHeight = 0.009 * coarse.r + 0.0025 * fine.r;
        float furHeight = 0.006 * fine.g + 0.004 * coarse.g;
        float relief = vSurfaceMix.x * skinHeight + vSurfaceMix.y * furHeight + vSurfaceMix.z * 0.012 * fold;
        float tone = vSurfaceMix.x * (0.62 + 0.3 * coarse.r + 0.16 * fine.r)
          + vSurfaceMix.y * (0.4 + 0.75 * fine.g + 0.45 * coarse.g)
          + vSurfaceMix.w;
        tone *= mix(1.0, 0.72 + 0.32 * fold, vSurfaceMix.z);
        diffuseColor.rgb *= (1.0 - vCrease) * tone * (0.88 + 0.24 * coarse.b);`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `float roughnessFactor = mix(0.88, 0.3, vSurfaceMix.w);`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        normal = bumped(-vViewPosition, normal, relief);`,
      );
  };
  return material;
}
