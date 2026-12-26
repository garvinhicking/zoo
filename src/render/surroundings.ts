import {
  BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshLambertMaterial, PlaneGeometry, ShaderMaterial, ShadowMaterial, Vector2, Vector3, Vector4,
  type Material, type Vector3Tuple,
} from 'three';
import { atmosphereOf, type Atmosphere } from '../scenery/atmosphere';
import type { Rgb } from '../scenery/colors';
import { buildLandscape, type Landscape } from '../scenery/landscapes';
import { PLACEMENT_SHADER } from '../scenery/placement';
import type { Scenery } from '../scenery/scenery';
import { buildSky, DRIFT_SPEED } from '../scenery/sky';
import type { Hull } from '../scenery/terrain';
import { buildParticles, particleKind, type ParticleKind } from '../scenery/particles';

export interface SurroundingsState {
  travel: number;
  time: number;
  /** Camera position. */
  eye: Vector3;
  /** Height of the water around the animal; only used at sea. */
  level: number;
  hull: Hull;
  /** How far the motion has lifted the animal. */
  height: number;
}

const color = ([r, g, b]: Rgb) => new Color().setRGB(r, g, b);

/** Everything around the animal: at most four draw calls, all moved by the graphics card. */
export class Surroundings {
  readonly group = new Group();
  readonly atmosphere: Atmosphere;
  readonly landscape: Landscape;
  /** The soft spot below the animal is not part of the ground. */
  readonly needsBlob: boolean;
  private readonly sky: Mesh;
  private readonly atSea: boolean;
  private readonly uniforms = {
    travel: { value: 0 }, time: { value: 0 }, period: { value: 48 }, lift: { value: 0 }, swell: { value: 0 }, eye: { value: new Vector2() },
    drift: { value: 0 },
  };
  private readonly hull = { value: new Vector3(0, 1, 1) };
  /** Strength of the ripples around the body and of the soft spot below it. */
  private readonly wet = { value: 1 };
  private readonly spot: { value: number };
  private readonly shade: number;

  constructor(scenery: Scenery, high: boolean) {
    this.atmosphere = atmosphereOf(scenery, high);
    this.landscape = buildLandscape(scenery.backdrop, high);
    this.atSea = scenery.backdrop === 'water';
    this.needsBlob = !high && !this.landscape.mesh;
    this.uniforms.period.value = this.landscape.period;
    this.uniforms.swell.value = this.atSea ? 0.07 : 0;

    // Real shadows replace the soft spot in high quality.
    this.shade = high || this.atSea ? 0 : 0.78;
    this.spot = { value: this.shade };
    this.sky = this.add(this.skyGeometry(scenery), this.skyMaterial(), 0);
    if (this.landscape.mesh) {
      const land = this.add(this.landGeometry(), this.landMaterial(scenery), 0);
      land.receiveShadow = high;
    } else if (high) {
      const floor = this.add(new PlaneGeometry(24, 24).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.32 }), 1);
      floor.receiveShadow = true;
    }
    if (this.atSea) this.add(this.seaGeometry(high), this.seaMaterial(), 2);
    const kind = particleKind(scenery);
    if (kind) this.add(this.particleGeometry(kind, high), this.particleMaterial(kind), 3);
  }

  update({ travel, time, eye, level, hull, height }: SurroundingsState): void {
    const { uniforms, landscape } = this;
    uniforms.travel.value = travel % landscape.period;
    // Small numbers keep the graphics card precise.
    uniforms.time.value = time % 3600;
    uniforms.lift.value = this.atSea ? level : -landscape.terrain.base(travel);
    uniforms.eye.value.set(eye.x, eye.z);
    uniforms.drift.value = (time * DRIFT_SPEED) % (Math.PI * 2);
    this.hull.value.set(hull.z, hull.halfWidth, hull.halfLength);
    this.wet.value = Math.max(0, 1 - Math.abs(height) / 0.9);
    this.spot.value = this.shade * paleness(height);
    this.sky.position.copy(eye);
  }

  dispose(): void {
    this.group.removeFromParent();
    for (const child of this.group.children as Mesh[]) {
      child.geometry.dispose();
      (child.material as Material).dispose();
    }
  }

  private add(geometry: BufferGeometry, material: Material, order: number): Mesh {
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    this.group.add(mesh);
    return mesh;
  }

  // --- sky -------------------------------------------------------------------

  private skyGeometry(scenery: Scenery): BufferGeometry {
    const { position, color, drift } = buildSky(scenery, this.atmosphere);
    return geometryOf({ position: [position, 3], color: [color, 4], drift: [drift, 1] });
  }

  private skyMaterial(): ShaderMaterial {
    return new ShaderMaterial({
      uniforms: { turn: this.uniforms.drift },
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: 2,
      vertexShader: /* glsl */ `
        attribute float drift;
        uniform float turn;
        varying vec4 vShade;
        void main() {
          vShade = color;
          float c = cos(turn * drift);
          float s = sin(turn * drift);
          vec3 p = vec3(position.x * c + position.z * s, position.y, position.z * c - position.x * s);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec4 vShade;
        void main() {
          gl_FragColor = vShade;
          #include <colorspace_fragment>
        }`,
    });
  }

  // --- land ------------------------------------------------------------------

  private landGeometry(): BufferGeometry {
    const { position, normal, color, place, trait } = this.landscape.mesh!;
    return geometryOf({ position: [position, 3], normal: [normal, 3], color: [color, 3], place: [place, 4], trait: [trait, 3] });
  }

  private landMaterial(scenery: Scenery): MeshLambertMaterial {
    const { tint, glow, snow } = this.atmosphere;
    const material = new MeshLambertMaterial({ vertexColors: true, color: color(tint) });
    const own = {
      glow: { value: glow }, snow: { value: snow },
      spot: this.spot,
      caustics: { value: scenery.backdrop === 'underwater' ? 0.2 : 0 },
    };
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms, own);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${PLACEMENT_SHADER}\nvarying vec3 vPlace;\nvarying float vUp;\nvarying float vGlow;`)
        .replace('#include <begin_vertex>', 'vec3 transformed = passingBy(position);\nvPlace = transformed;\nvUp = normal.y;\nvGlow = trait.y;');
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec3 vPlace;
          varying float vUp;
          varying float vGlow;
          uniform float glow, snow, spot, caustics, time, travel;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuse, vec3(1.0), 0.3) * vec3(0.92, 0.95, 1.0), snow * smoothstep(0.35, 0.75, vUp));
          // Soft dark spot below the animal.
          float under = 1.0 - min(1.0, length((vPlace.xz - vec2(0.0, 0.2)) / vec2(1.5, 2.7)));
          diffuseColor.rgb *= 1.0 - spot * under * step(vPlace.y, 1.2);
          if (caustics > 0.0) {
            vec2 c = vPlace.xz + vec2(0.0, travel);
            float web = sin(c.x * 2.3 + 1.7 * sin(c.y * 1.570796 + time * 0.7)) * sin(c.y * 2.094395 + 1.9 * sin(c.x * 1.4 - time * 0.6));
            diffuseColor.rgb *= 1.0 + caustics * smoothstep(0.35, 0.0, abs(web)) * step(0.5, vUp);
          }`,
        )
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.72, 0.36) * vGlow * glow;');
    };
    return material;
  }

  // --- sea -------------------------------------------------------------------

  /** Rings that get wider with the distance. */
  private seaGeometry(high: boolean): BufferGeometry {
    const segments = high ? 48 : 28;
    const radii = [0, 1.5, 3, 5, 8, 13, 22, 40, 95];
    const position: number[] = [];
    const point = (r: number, i: number): Vector3Tuple => [Math.sin((i / segments) * Math.PI * 2) * r, 0, Math.cos((i / segments) * Math.PI * 2) * r];
    for (let k = 1; k < radii.length; k++) {
      for (let i = 0; i < segments; i++) {
        const [a, b, c, d] = [point(radii[k - 1], i), point(radii[k], i), point(radii[k], i + 1), point(radii[k - 1], i + 1)];
        position.push(...a, ...b, ...c);
        if (k > 1) position.push(...a, ...c, ...d);
      }
    }
    return geometryOf({ position: [Float32Array.from(position), 3] });
  }

  private seaMaterial(): ShaderMaterial {
    const { sky, below, fog } = this.atmosphere;
    const light = color(sky[2]).lerp(color(below), 0.45);
    return new ShaderMaterial({
      uniforms: {
        travel: this.uniforms.travel, time: this.uniforms.time, lift: this.uniforms.lift, hull: this.hull, wet: this.wet,
        deep: { value: color(below) }, light: { value: light }, horizon: { value: color(sky[0]) }, foam: { value: color(sky[0]).lerp(new Color(1, 1, 1), 0.45) },
        haze: { value: new Vector4(fog[0], fog[1], 0, 0) },
      },
      transparent: true,
      vertexShader: /* glsl */ `
        uniform float time, travel, lift;
        varying vec2 vAt;
        varying float vWave;
        varying float vFar;
        void main() {
          vAt = position.xz;
          float along = position.z + travel;
          vWave = sin(position.x * 0.9 + time * 1.1) * 0.5 + sin(along * 0.785398 - time * 1.4 + position.x * 0.3) * 0.5;
          vec4 p = viewMatrix * vec4(position.x, lift + 0.05 * vWave, position.z, 1.0);
          vFar = -p.z;
          gl_Position = projectionMatrix * p;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 deep, light, horizon, foam, hull;
        uniform vec4 haze;
        uniform float time, travel, wet;
        varying vec2 vAt;
        varying float vWave;
        varying float vFar;
        void main() {
          float along = vAt.y + travel;
          float far = smoothstep(4.0, 30.0, vFar);
          vec3 shade = mix(deep, light, 0.42 + 0.22 * vWave + 0.2 * far);
          // Short painted crests.
          float row = along * 0.75 + 0.13 * sin(vAt.x * 1.6 + time * 0.7);
          float own = mod(floor(row), 36.0) * 2.4;
          float strokes = smoothstep(0.07, 0.03, abs(fract(row) - 0.5)) * smoothstep(0.55, 0.8, sin(vAt.x * 0.9 + own + time * 0.25)) * (1.0 - far) * smoothstep(3.0, 8.0, vFar);
          // Ripples that leave the body.
          float around = length((vAt - vec2(0.0, hull.x)) / (hull.yz + 0.12));
          float away = (around - 1.0) * min(hull.y, hull.z);
          float rings = smoothstep(0.72, 0.9, sin(away * 9.0 - time * 2.2)) * smoothstep(1.3, 0.1, away) * step(0.0, away);
          float edge = smoothstep(0.14, 0.02, abs(away));
          float white = max(strokes * 0.75, wet * max(rings * 0.7, edge * 0.85));
          vec3 mixed = mix(mix(shade, foam, white), horizon, smoothstep(haze.x, haze.y, vFar));
          gl_FragColor = vec4(mixed, max(white, mix(0.74, 1.0, smoothstep(5.0, 20.0, vFar))));
          #include <colorspace_fragment>
        }`,
    });
  }

  // --- weather and bubbles -----------------------------------------------------

  private particleGeometry(kind: ParticleKind, high: boolean): BufferGeometry {
    const { seed, corner, shade } = buildParticles(kind, high);
    return geometryOf({ position: [seed, 3], corner: [corner, 3], shade: [shade, 3] });
  }

  private particleMaterial(kind: ParticleKind): ShaderMaterial {
    const { fill, glow } = this.atmosphere;
    const bright = color(fill.sky).lerp(new Color(1, 1, 1), 0.5).multiplyScalar(1 - 0.35 * glow);
    return new ShaderMaterial({
      uniforms: {
        travel: this.uniforms.travel, time: this.uniforms.time, period: this.uniforms.period, eye: this.uniforms.eye, bright: { value: bright },
        speed: { value: { rain: -10, snow: -1.1, leaves: -1.2, bubbles: 0.9 }[kind] },
        style: { value: { rain: 0, snow: 1, leaves: 2, bubbles: 3 }[kind] },
        walls: { value: this.landscape.walls },
      },
      transparent: true,
      depthWrite: false,
      side: 2,
      vertexShader: /* glsl */ `
        attribute vec3 corner;
        attribute vec3 shade;
        uniform float travel, time, period, speed, style, walls;
        uniform vec2 eye;
        varying vec2 vCorner;
        varying vec3 vShade;
        varying float vFade;
        void main() {
          vCorner = corner.xy;
          vShade = shade;
          // Boxes that repeat; their length divides the period, so that nothing jumps.
          vec3 box = vec3(walls > 0.0 ? 40.0 : 20.0, 9.0, period / 2.0);
          float own = 0.75 + 0.5 * fract(corner.z * 7.31);
          vec3 center = vec3(walls > 0.0 ? 0.0 : eye.x * 0.4, 0.0, eye.y * 0.4);
          vec3 p = position * box;
          p.y += speed * own * time;
          p.z -= travel;
          if (style > 0.5) {
            p.x += 0.5 * sin(time * own + corner.z * 40.0);
            p.z += 0.4 * cos(time * 0.8 * own + corner.z * 25.0);
          }
          p.xz = mod(p.xz - center.xz + box.xz * 0.5, box.xz) - box.xz * 0.5 + center.xz;
          p.y = mod(p.y, box.y);
          vFade = 1.0;
          if (walls > 0.0) {
            // It only rains outside, and not between the camera and the open room.
            if (abs(p.x) < walls + 0.4 || p.x * eye.x > 0.0) vFade = 0.0;
          }
          // Nothing large right in front of the camera.
          vFade *= smoothstep(1.5, 4.5, distance(p, cameraPosition));
          vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
          vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          vec2 size = vec2(0.035 + 0.03 * fract(corner.z * 3.7));
          vec2 c = corner.xy;
          if (style < 0.5) {
            size = vec2(0.014, 0.26);
            up = vec3(0.0, 1.0, 0.0);
          } else if (style > 1.5 && style < 2.5) {
            size = vec2(0.13, 0.075) * (0.8 + 0.5 * fract(corner.z * 3.7));
            float turn = time * own * 1.6 + corner.z * 30.0;
            c.y *= 0.35 + 0.65 * abs(sin(turn * 1.3));
            c = vec2(c.x * size.x * cos(turn) - c.y * size.y * sin(turn), c.x * size.x * sin(turn) + c.y * size.y * cos(turn));
            size = vec2(1.0);
          }
          p += (right * c.x * size.x + up * c.y * size.y) * vFade;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float style;
        uniform vec3 bright;
        varying vec2 vCorner;
        varying vec3 vShade;
        varying float vFade;
        void main() {
          float r = length(vCorner);
          float alpha = 0.75 * (1.0 - abs(vCorner.x));
          if (style > 0.5) alpha = smoothstep(1.0, 0.65, r);
          // Leaves are pointed at both ends.
          if (style > 1.5) alpha = step(abs(vCorner.y), 1.0 - vCorner.x * vCorner.x);
          if (style > 2.5) alpha = smoothstep(1.0, 0.85, r) * (0.18 + 0.8 * smoothstep(0.55, 0.9, r) + 0.7 * smoothstep(0.3, 0.1, distance(vCorner, vec2(-0.35, 0.35))));
          gl_FragColor = vec4(vShade * bright, alpha * vFade);
          #include <colorspace_fragment>
        }`,
    });
  }
}

/** The soft shadow gets paler the higher the animal is. */
export const paleness = (height: number): number => 1 / (1 + 0.55 * Math.max(0, height));

function geometryOf(attributes: Record<string, [Float32Array, number]>): BufferGeometry {
  const geometry = new BufferGeometry();
  for (const [name, [values, size]] of Object.entries(attributes)) geometry.setAttribute(name, new BufferAttribute(values, size));
  return geometry;
}
