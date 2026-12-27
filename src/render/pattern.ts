import type { WebGLProgramParametersWithUniforms } from 'three';

type Shader = Pick<WebGLProgramParametersWithUniforms, 'vertexShader' | 'fragmentShader'>;

/**
 * Draws stripes, spots, nets and patches per pixel, so that they stay sharp on
 * coarse meshes. Mirrors `patternAt` in catalog/surfaces.ts.
 */
export function applyPattern(shader: Shader): void {
  shader.vertexShader = shader.vertexShader
    .replace(
      'void main() {',
      `attribute vec3 patternColor;
      attribute vec4 patternMix;
      varying vec3 vPatternColor;
      varying vec4 vPatternMix;
      varying vec3 vPatternPlace;
      void main() {
        vPatternColor = patternColor;
        vPatternMix = patternMix;
        vPatternPlace = position;`,
    );
  shader.fragmentShader = shader.fragmentShader
    .replace(
      'void main() {',
      `varying vec3 vPatternColor;
      varying vec4 vPatternMix;
      varying vec3 vPatternPlace;
      float patternShare(vec3 p, vec4 kinds) {
        float wave = sin(p.y * 3.1 + p.z * 1.7) + sin(p.z * 2.9 - p.x * 2.3 + p.y * 1.3);
        float share = 0.0;
        if (kinds.x > 0.0) {
          float leg = 1.0 - smoothstep(0.95, 1.35, p.y);
          float lean = 0.2 + 0.45 * sin(p.y * 4.7 + p.x * 3.1 + p.z * 3.7);
          float around = smoothstep(lean - 0.3, lean + 0.05, sin(p.z * 24.0 + 1.5 * wave));
          float across = smoothstep(lean - 0.3, lean + 0.05, sin(p.y * 24.0 + 1.5 * wave));
          share += kinds.x * mix(around, across, leg);
        }
        if (kinds.y > 0.0) {
          share += kinds.y * smoothstep(0.3, 0.42, sin(p.x * 15.0 + wave) * sin(p.y * 15.0 - wave * 1.3) * sin(p.z * 15.0 + wave * 0.9) + 0.1 * wave);
        } else if (kinds.y < 0.0) {
          // A negative share of the spots carries the bars, see patternChannel in catalog/surfaces.ts.
          share -= kinds.y * smoothstep(-0.05, 0.3, sin((p.z * 0.82 - p.y * 0.57) * 58.0 + abs(p.x) * 9.0 + 0.6 * wave));
        }
        if (kinds.z > 0.0) {
          float a = abs(sin(p.y * 7.5 + 1.1 * wave));
          float b = abs(sin(p.z * 7.0 - 0.9 * wave + p.y * 2.0));
          share += kinds.z * (1.0 - smoothstep(0.14, 0.26, min(a, b)));
        } else if (kinds.z < 0.0) {
          // A negative share of the net carries the rosettes.
          float blob = abs(sin(p.x * 13.0 + wave) * sin(p.y * 13.0 - wave * 1.3) * sin(p.z * 13.0 + wave * 0.9));
          share -= kinds.z * (smoothstep(0.2, 0.3, blob) - smoothstep(0.5, 0.6, blob)) * smoothstep(-0.9, -0.6, sin(p.x * 23.0 + p.y * 19.0 - p.z * 21.0));
        }
        if (kinds.w > 0.0) {
          share += kinds.w * smoothstep(0.05, 0.2, sin(p.z * 3.9 + 1.3) * sin(p.y * 4.6 + p.x * 2.1 + 0.4) + 0.32 * sin(p.x * 6.1 + p.z * 5.3));
        }
        return share;
      }
      void main() {`,
    )
    .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vPatternColor, patternShare(vPatternPlace, vPatternMix));');
}

/** `float patternShare(vec3 place, vec4 kinds)` alone, for shaders that are not built on a material of three.js. */
export function patternFunction(): string {
  const shader = { vertexShader: '', fragmentShader: 'void main() {' };
  applyPattern(shader);
  const { fragmentShader } = shader;
  return fragmentShader.slice(fragmentShader.indexOf('float patternShare('), fragmentShader.indexOf('void main() {'));
}
