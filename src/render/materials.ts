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
import { applyPattern } from './pattern';
import { applySoftSkin } from './softSkin';
import { SKIN_TEXTURE_SIZE, skinTexturePixels } from './skinTexture';

/** Computing the pattern takes a while, so mode changes reuse it. */
let cachedPixels: ReturnType<typeof skinTexturePixels> | undefined;

export interface CreatureMaterials {
  body: Material;
  details: Material;
  /** Casts the shadow of the deformed body. */
  bodyDepth: Material | null;
  /** The same for hair. */
  detailsDepth: Material | null;
  dispose(): void;
}

export function createMaterials(mode: RenderMode): CreatureMaterials {
  if (mode === 'performance') {
    const shared = new MeshLambertMaterial({ vertexColors: true });
    shared.onBeforeCompile = (shader) => {
      applySoftSkin(shader, false);
      applyPattern(shader);
    };
    return { body: shared, details: shared, bodyDepth: null, detailsDepth: null, dispose: () => shared.dispose() };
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
  const detailsDepth = new MeshDepthMaterial();
  detailsDepth.onBeforeCompile = (shader) => applySoftSkin(shader, false);
  // Otherwise both would share one program.
  detailsDepth.customProgramCacheKey = () => 'details';
  return {
    body,
    details,
    bodyDepth,
    detailsDepth,
    dispose() {
      detailsDepth.dispose();
      bodyDepth.dispose();
      body.dispose();
      details.dispose();
      texture.dispose();
    },
  };
}

/** Eyes shine, lids do not: each vertex carries its own gloss. Negative values are hair: -1 to -2 is the position across a lock. */
function detailMaterial(): MeshStandardMaterial {
  const material = new MeshStandardMaterial({ vertexColors: true });
  material.onBeforeCompile = (shader) => {
    applySoftSkin(shader, false);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float gloss;\nvarying float vGloss;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGloss = gloss;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGloss;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        if (vGloss < -0.5) {
          // Single hairs as fine lines along the lock.
          float across = -vGloss - 1.0;
          float strands = 0.5 * sin(across * 47.0) + 0.3 * sin(across * 83.0 + 1.3) + 0.2 * sin(across * 21.0 + 4.0);
          diffuseColor.rgb *= 0.92 + 0.24 * strands;
        }`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vGloss < -0.5 ? 0.62 : mix(0.9, 0.12, vGloss);');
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
        attribute vec2 surfaceMore;
        varying vec2 vSurfaceMore;
        varying vec4 vSurfaceMix;
        varying vec3 vRestPosition;
        varying vec3 vRestNormal;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vSurfaceMix = surfaceMix;
        vSurfaceMore = surfaceMore;
        vRestPosition = position;
        vRestNormal = normal;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform sampler2D skinMap;
        varying vec4 vSurfaceMix;
        varying vec2 vSurfaceMore;
        varying vec3 vRestPosition;
        varying vec3 vRestNormal;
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
        // Feathers are longer than wide and lie back and down along the body.
        vec3 lying = vec3(vRestPosition.x * 0.9, (vRestPosition.z + vRestPosition.y) * 0.64, (vRestPosition.z - vRestPosition.y) * 0.25);
        vec4 plumage = texture2D(skinMap, lying.zy) * axis.x + texture2D(skinMap, vec2(lying.x, vRestPosition.z * 0.35)) * axis.y + texture2D(skinMap, vec2(lying.x, vRestPosition.y * 0.35)) * axis.z;
        float relief = vSurfaceMix.x * skinHeight + vSurfaceMix.y * furHeight + vSurfaceMix.z * 0.012 * fold
          + vSurfaceMore.x * 0.014 * coarse.a + vSurfaceMore.y * (0.02 * plumage.a + 0.004 * fine.g);
        float tone = vSurfaceMix.x * (0.62 + 0.3 * coarse.r + 0.16 * fine.r)
          + vSurfaceMix.y * (0.4 + 0.75 * fine.g + 0.45 * coarse.g)
          + vSurfaceMix.w
          + max(0.0, 1.0 - vSurfaceMix.x - vSurfaceMix.y - vSurfaceMix.w - vSurfaceMore.x - vSurfaceMore.y)
          + vSurfaceMore.x * (0.55 + 0.5 * coarse.a)
          + vSurfaceMore.y * (0.58 + 0.3 * plumage.a + 0.25 * fine.g);
        tone *= mix(1.0, 0.72 + 0.32 * fold, vSurfaceMix.z);
        diffuseColor.rgb *= tone * (0.88 + 0.24 * coarse.b);`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `float roughnessFactor = mix(0.88, 0.3, vSurfaceMix.w) - 0.3 * vSurfaceMore.x;`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        normal = bumped(-vViewPosition, normal, relief);`,
      );
    applyPattern(shader);
  };
  return material;
}
