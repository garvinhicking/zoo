import {
  BufferAttribute, BufferGeometry, CircleGeometry, DataTexture, Matrix4, Mesh, MeshBasicMaterial, NearestFilter, OrthographicCamera, Scene, ShaderMaterial, Vector2, Vector4, WebGLRenderTarget,
  type PerspectiveCamera, type WebGLRenderer,
} from 'three';
import type { Poser } from '../animation/poser';
import type { FlatWindow } from '../view/flatWindow';
import type { CreatureMaterials } from './materials';
import { CHANNELS, PALETTE_WIDTH, paletteOf } from './flatInk';
import { patternFunction } from './pattern';
import { EDGE, FAR_SIDE, HAIR_TONE, LINE_WIDTH, OUTLINE } from './profile';
import { applySoftSkin } from './softSkin';
import type { SurfaceId } from '../catalog';

/** Metres on both sides of the middle of the animal that the depth in the picture covers. */
const DEPTH = 4;
/** Metres by which soft tissue and hair may leave the reach of their bones. */
const LOOSE = 0.15;
/** Without the soft edges of the finer drawn pause, a line has to be a little thicker to look the same. */
const BOLD = 1.35;
const NEAR = 0.8;
const FAR = 200;
/** More pixels than the thickest line. */
const RIM = 16;
/** Order among the transparent things of the scene: after land and sea, before the water in front and the weather. */
const ANIMAL_ORDER = 2.4;

const float = (value: number) => value.toFixed(6);

/**
 * The look of the pause for a moving animal. First the animal alone is drawn from the side into a picture of its own:
 * plain colours, with the depth in the alpha channel. Then one rectangle puts it into the scene and draws a line
 * wherever the depth jumps, by the same rules as `drawProfile`.
 */
export class FlatLook {
  /** Holds nothing but the animal. */
  readonly scene = new Scene();
  readonly lens = new OrthographicCamera();
  /** Rectangle with the finished animal and the spot below it; both belong to the main scene. */
  readonly picture: Mesh<BufferGeometry, ShaderMaterial>;
  readonly shadow: Mesh<CircleGeometry, MeshBasicMaterial>;
  /** One for the animal, another one for its partner in the breeding mode: every animal has its own palette. */
  private readonly skins: FlatSkin[] = [];
  private readonly target = new WebGLRenderTarget(1, 1, { minFilter: NearestFilter, magFilter: NearestFilter });
  private readonly size = new Vector2();
  private readonly box = new Vector4();

  /** `smoothing` draws the animal this many times larger than the screen. */
  constructor(private readonly smoothing: number) {
    this.target.scissorTest = true;
    const corners = new BufferGeometry();
    corners.setAttribute('position', new BufferAttribute(Float32Array.from([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0]), 3));
    this.picture = new Mesh(corners, pictureMaterial(this.target, this.box, smoothing));
    this.picture.renderOrder = ANIMAL_ORDER;
    this.shadow = new Mesh(new CircleGeometry(1, 40), new MeshBasicMaterial({ color: 0x141c18, transparent: true, depthWrite: false, fog: false }));
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.set(0, 0.012, -0.1);
    this.shadow.scale.set(1, 2.3, 1);
    this.shadow.renderOrder = 1;
    for (const mesh of [this.picture, this.shadow]) mesh.frustumCulled = false;
  }

  /** Material for an animal with the given surfaces and lean of its back. */
  dress(index: number, surfaces: readonly SurfaceId[], pitch: number): CreatureMaterials {
    const skin = (this.skins[index] ??= new FlatSkin());
    skin.setSurfaces(surfaces, pitch);
    return skin.materials;
  }

  /** Gives back the material of a partner that has gone. */
  undress(index: number): void {
    for (const skin of this.skins.splice(index)) skin.dispose();
  }

  /** Points both cameras at the window: the scene in perspective, the animal without any. */
  aim(camera: PerspectiveCamera, { metre, front, back, top, bottom, eye }: FlatWindow, ratio: number): void {
    const near = NEAR / eye.x;
    camera.position.set(eye.x, eye.y, eye.z);
    camera.rotation.set(0, Math.PI / 2, 0);
    camera.projectionMatrix.makePerspective((eye.z - front) * near, (eye.z - back) * near, (top - eye.y) * near, (bottom - eye.y) * near, NEAR, FAR, camera.coordinateSystem);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const { lens } = this;
    lens.position.set(DEPTH * 5, (top + bottom) / 2, (front + back) / 2);
    lens.rotation.copy(camera.rotation);
    Object.assign(lens, { left: (back - front) / 2, right: (front - back) / 2, top: (top - bottom) / 2, bottom: (bottom - top) / 2, near: DEPTH * 3, far: DEPTH * 7 });
    lens.updateProjectionMatrix();
    lens.updateMatrixWorld();
    // A line as thick as in the pause; close up it grows along with the animal, but stays a line.
    const pixels = metre * ratio * this.smoothing;
    this.picture.material.uniforms.line.value = Math.min(3.4 * ratio * this.smoothing, Math.max(1, pixels * LINE_WIDTH * (this.smoothing > 1 ? 1.1 : BOLD)));
    // The spot is as high on the screen as in the pause, from whatever height it is seen.
    this.shadow.scale.x = Math.min(2, (0.16 * eye.x) / Math.max(0.3, eye.y));
  }

  /** Draws the animal alone. Only the part of the screen that it can reach is looked at afterwards, see `outline`. */
  draw(renderer: WebGLRenderer, { front, back, top, bottom }: Outline): void {
    const { size, target, lens, box, smoothing } = this;
    renderer.getDrawingBufferSize(size);
    const [width, height] = [size.x * smoothing, size.y * smoothing];
    if (target.width !== width || target.height !== height) target.setSize(width, height);
    const inside = (value: number) => Math.min(1, Math.max(0, value));
    const [wide, tall] = [lens.right - lens.left, lens.top - lens.bottom];
    box.set(
      inside((lens.position.z - front - lens.left) / wide), inside((bottom - lens.position.y - lens.bottom) / tall),
      inside((lens.position.z - back - lens.left) / wide), inside((top - lens.position.y - lens.bottom) / tall),
    );
    // Neither cleared nor drawn beyond that, apart from the few pixels that the lines look around.
    const [x, y] = [Math.max(0, Math.floor(box.x * width) - RIM), Math.max(0, Math.floor(box.y * height) - RIM)];
    target.scissor.set(x, y, Math.min(width, Math.ceil(box.z * width) + RIM) - x, Math.min(height, Math.ceil(box.w * height) + RIM) - y);
    renderer.setRenderTarget(target);
    renderer.setClearColor(0x000000, 0);
    renderer.render(this.scene, lens);
    renderer.setRenderTarget(null);
  }

  dispose(): void {
    this.target.dispose();
    for (const skin of this.skins) skin.dispose();
    for (const mesh of [this.picture, this.shadow]) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  }
}

/** Plain colours of one animal. */
class FlatSkin {
  private readonly skin = skinMaterial();
  private palette: DataTexture | null = null;
  readonly materials: CreatureMaterials = { body: this.skin, details: this.skin, bodyDepth: null, detailsDepth: null, dispose: () => this.dispose() };

  setSurfaces(surfaces: readonly SurfaceId[], pitch: number): void {
    this.palette?.dispose();
    this.palette = new DataTexture(paletteOf(surfaces), PALETTE_WIDTH, surfaces.length);
    this.palette.needsUpdate = true;
    this.skin.uniforms.palette.value = this.palette;
    this.skin.uniforms.slope.value.set(Math.cos(pitch), Math.sin(pitch));
  }

  dispose(): void {
    this.palette?.dispose();
    this.skin.dispose();
  }
}

/** Reach of an animal as seen from the side; ahead of it is `front`. */
export interface Outline {
  front: number;
  back: number;
  top: number;
  bottom: number;
}

const SPIN = new Matrix4();

/** Rectangle around the animal as seen from the side, never too small. `boxes` come from `boxesOfBones`. */
export function outline({ worldPosition, worldRotation }: Pick<Poser, 'worldPosition' | 'worldRotation'>, boxes: Float32Array): Outline {
  let [front, back, top, bottom] = [-Infinity, Infinity, -Infinity, Infinity];
  for (let i = 0; i * 6 < boxes.length; i++) {
    if (boxes[i * 6 + 3] < 0) continue;
    const m = SPIN.makeRotationFromQuaternion(worldRotation[i]).elements;
    let [y, z] = [worldPosition[i].y, worldPosition[i].z];
    let [tall, long] = [LOOSE, LOOSE];
    for (let k = 0; k < 3; k++) {
      const [middle, half] = [boxes[i * 6 + k], boxes[i * 6 + 3 + k]];
      y += m[k * 4 + 1] * middle;
      z += m[k * 4 + 2] * middle;
      tall += Math.abs(m[k * 4 + 1]) * half;
      long += Math.abs(m[k * 4 + 2]) * half;
    }
    front = Math.max(front, z + long);
    back = Math.min(back, z - long);
    top = Math.max(top, y + tall);
    bottom = Math.min(bottom, y - tall);
  }
  return { front, back, top, bottom };
}

/** Colours by the rules of `drawProfile`; the palette already holds what the screen shows. */
function skinMaterial(): ShaderMaterial {
  const shader = {
    vertexShader: /* glsl */ `
      #include <common>
      #include <skinning_pars_vertex>
      attribute vec4 ink;
      attribute vec4 inkSlot;
      attribute vec2 mark;
      varying vec4 vInk;
      varying vec4 vInkSlot;
      varying vec2 vMark;
      varying vec3 vRest;
      varying vec3 vFacing;
      void main() {
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec4 at = modelMatrix * vec4(transformed, 1.0);
        vInk = ink;
        vInkSlot = inkSlot;
        vMark = mark;
        vRest = position;
        vFacing = vec3(objectNormal.yz, at.x);
        gl_Position = projectionMatrix * viewMatrix * at;
      }`,
  };
  applySoftSkin(shader, false);
  return new ShaderMaterial({
    uniforms: { palette: { value: null }, slope: { value: new Vector2(1, 0) } },
    vertexShader: shader.vertexShader,
    fragmentShader: /* glsl */ `
      uniform sampler2D palette;
      uniform vec2 slope;
      varying vec4 vInk;
      varying vec4 vInkSlot;
      varying vec2 vMark;
      varying vec3 vRest;
      varying vec3 vFacing;
      ${patternFunction()}
      void main() {
        vec3 shade;
        float tone = 1.0;
        if (vMark.y < 0.5) {
          int best = 0;
          int second = 0;
          float most = -1.0;
          float next = -1.0;
          for (int i = 0; i < ${CHANNELS}; i++) {
            if (vInk[i] > most) {
              second = best;
              next = most;
              best = i;
              most = vInk[i];
            } else if (vInk[i] > next) {
              second = i;
              next = vInk[i];
            }
          }
          float up = vFacing.x;
          tone = up > 0.62 ? 1.1 : up < -0.3 ? 0.84 : 1.0;
          float back = up * slope.x - vFacing.y * slope.y;
          int side = back < -0.12 ? 1 : 0;
          int row = int(vInkSlot[best] + 0.5);
          vec4 plain = texelFetch(palette, ivec2(side, row), 0);
          shade = plain.rgb;
          if (next > 0.4) shade = 0.5 * (shade + texelFetch(palette, ivec2(side, int(vInkSlot[second] + 0.5)), 0).rgb);
          int kind = int(plain.a * 255.0 + 0.5);
          if (kind > 0 && back > -0.3 && patternShare(vRest, (kind > 4 ? -1.0 : 1.0) * vec4(equal(ivec4(kind > 4 ? kind - 4 : kind), ivec4(1, 2, 3, 4)))) > 0.5) shade = texelFetch(palette, ivec2(2, row), 0).rgb;
        } else {
          shade = vInk.rgb;
          // Locks of many shades become a few flat tones.
          float light = max(max(shade.r, shade.g), max(shade.b, 0.004));
          if (vMark.y > 1.5) shade *= max(1.0, floor(light * ${float(255 / HAIR_TONE)} + 0.5)) * ${float(HAIR_TONE / 255)} / light;
        }
        if (vMark.x > 0.5) tone *= ${float(FAR_SIDE)};
        // Zero stands for no animal.
        gl_FragColor = vec4(shade * tone, clamp((vFacing.z + ${float(DEPTH)}) / ${float(DEPTH * 2)}, 0.004, 1.0));
      }`,
  });
}

/** Lines lie on the side that is further away, so that near parts keep their full shape. */
function pictureMaterial(target: WebGLRenderTarget, box: Vector4, smoothing: number): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { map: { value: target.texture }, box: { value: box }, line: { value: 1 } },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: 2,
    vertexShader: /* glsl */ `
      uniform vec4 box;
      void main() {
        gl_Position = vec4(mix(box.xy, box.zw, position.xy) * 2.0 - 1.0, 0.0, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform float line;
      const vec3 INK = vec3(${OUTLINE.map((c) => float(c / 255)).join(', ')});
      float depth(ivec2 at) {
        return texelFetch(map, at, 0).a;
      }
      /** The same for the four corners only, which tells most of the picture from the neighbourhood of a line. */
      float corners(ivec2 at, int r) {
        ivec2 low = max(at - r, ivec2(0));
        ivec2 high = min(at + r, textureSize(map, 0) - 1);
        return max(max(depth(low), depth(high)), max(depth(ivec2(low.x, high.y)), depth(ivec2(high.x, low.y))));
      }
      /** Depth of whatever lies nearest at a distance of r pixels. Outside of the picture there is nothing. */
      float nearest(ivec2 at, int r) {
        ivec2 low = max(at - r, ivec2(0));
        ivec2 high = min(at + r, textureSize(map, 0) - 1);
        return max(
          corners(at, r),
          max(max(depth(ivec2(low.x, at.y)), depth(ivec2(high.x, at.y))), max(depth(ivec2(at.x, low.y)), depth(ivec2(at.x, high.y))))
        );
      }
      vec4 inked(ivec2 at) {
        vec4 own = texelFetch(map, at, 0);
        float jump = own.a > 0.0 ? own.a + ${float(EDGE / (DEPTH * 2))} : 0.0;
        // A line of 1.4 pixels is one full pixel and a paler one beside it.
        float share = 0.0;
        if (corners(at, int(line) + 1) > jump) share = nearest(at, int(line)) > jump ? 1.0 : fract(line);
        if (own.a > 0.0) return vec4(mix(own.rgb, INK, share), 1.0);
        return vec4(INK, 1.0) * share;
      }
      void main() {
        vec4 sum = vec4(0.0);
        ivec2 first = ivec2(gl_FragCoord.xy) * ${smoothing};
        for (int y = 0; y < ${smoothing}; y++) for (int x = 0; x < ${smoothing}; x++) sum += inked(first + ivec2(x, y));
        if (sum.a == 0.0) discard;
        gl_FragColor = vec4(sum.rgb / sum.a, sum.a * ${float(1 / smoothing ** 2)});
      }`,
  });
}
