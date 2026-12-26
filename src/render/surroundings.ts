import {
  BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, ShaderMaterial, ShadowMaterial, Vector2, Vector3, Vector4,
  type Material, type Vector3Tuple,
} from 'three';
import { atmosphereOf, type Atmosphere } from '../scenery/atmosphere';
import { luminance, mix, scale, times, type Rgb } from '../scenery/colors';
import { buildLandscape, type Landscape } from '../scenery/landscapes';
import { PLACEMENT_SHADER } from '../scenery/placement';
import type { Scenery } from '../scenery/scenery';
import { BODY_AZIMUTH, buildSky, DRIFT_SPEED } from '../scenery/sky';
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
  /** Tangent of half the angle that the picture covers sideways; only used by the flat look. */
  wide?: number;
  /** Middle between two animals and half of their distance; only while there are two. */
  apart?: readonly [number, number];
}

/** Height of the waves in front of the animal in the flat look. */
const CREST = 0.035;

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
  /** Where the soft spots lie: middle between them and half of their distance. */
  private readonly spots = { value: new Vector2(0.2, 0) };
  private readonly shade: number;

  /** `flat` draws everything in the plain colours of the pause, without any light. */
  constructor(scenery: Scenery, high: boolean, flat = false) {
    this.atmosphere = atmosphereOf(scenery, high);
    this.landscape = buildLandscape(scenery.backdrop, high);
    this.atSea = scenery.backdrop === 'water';
    this.needsBlob = !high && !flat && !this.landscape.mesh;
    this.uniforms.period.value = this.landscape.period;
    this.uniforms.swell.value = this.atSea ? 0.07 : 0;

    // Real shadows replace the soft spot in high quality.
    this.shade = high || this.atSea ? 0 : 0.78;
    this.spot = { value: this.shade };
    this.sky = this.add(this.skyGeometry(scenery), this.skyMaterial(), 0);
    if (this.landscape.mesh) {
      const land = this.add(this.landGeometry(), flat ? this.flatLandMaterial() : this.landMaterial(scenery), 0);
      land.receiveShadow = high;
    } else if (high) {
      const floor = this.add(new PlaneGeometry(24, 24).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.32 }), 1);
      floor.receiveShadow = true;
    }
    if (this.atSea && !flat) this.add(this.seaGeometry(high), this.seaMaterial(), 2);
    if (this.atSea && flat) this.add(new PlaneGeometry(900, 200).translate(0, -100, 0).rotateY(Math.PI / 2).translate(-100, 0, 0), this.backSeaMaterial(), 0.5);
    if (this.atSea && flat) this.add(new PlaneGeometry(240, 60).translate(0, -30 + CREST, 0).rotateY(Math.PI / 2), this.frontSeaMaterial(), 2.7);
    const kind = particleKind(scenery);
    if (kind) this.add(this.particleGeometry(kind, high), this.particleMaterial(kind), 3);
  }

  update({ travel, time, eye, level, hull, height, wide, apart }: SurroundingsState): void {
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
    this.spots.value.set(apart?.[0] ?? 0.2, apart?.[1] ?? 0);
    this.sky.position.copy(eye);
    // As in the pause, the sky turns so that sun or moon can be seen in its corner.
    if (wide !== undefined) this.sky.rotation.y = -Math.PI / 2 + 0.76 * Math.atan(wide) - BODY_AZIMUTH;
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
      spot: this.spot, spots: this.spots,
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
          uniform float glow, snow, spot, caustics, time, travel;
          uniform vec2 spots;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuse, vec3(1.0), 0.3) * vec3(0.92, 0.95, 1.0), snow * smoothstep(0.35, 0.75, vUp));
          // Soft dark spot below the animal, or below both.
          float under = 1.0 - min(1.0, length(vec2(vPlace.x, abs(vPlace.z - spots.x) - spots.y) / vec2(1.5, 2.7)));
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

  /** The colours of `FlatScenery.drawLand`: one tone per triangle, only the haze changes within it. */
  private flatLandMaterial(): MeshBasicMaterial {
    const { sky, tint, fog, snow, glow, fill, sun } = this.atmosphere;
    const light = times(tint, mix([1, 1, 1], scale(fill.sky, 1 / Math.max(0.2, luminance(fill.sky))), 0.35));
    const material = new MeshBasicMaterial({ vertexColors: true, fog: false });
    const own = {
      light: { value: color(light) }, snowy: { value: color(scale(tint, 0.95)) }, horizon: { value: color(sky[0]) },
      air: { value: new Vector4(fog[0], fog[1], snow, glow) }, level: { value: Math.min(1.05, 0.45 + 0.24 * sun.intensity) }, below: { value: this.atSea ? 0 : 0.45 }, spots: this.spots,
    };
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms, own);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${PLACEMENT_SHADER}\nuniform vec3 light, snowy;\nuniform vec4 air;\nuniform float level;\nvarying vec4 vPlace;\nvarying float vShine;`)
        .replace('#include <color_vertex>', `
          vColor.rgb = color * light;
          if (normal.y > 0.55) vColor.rgb = mix(vColor.rgb, snowy, air.z);
          vColor.rgb *= (0.8 + 0.2 * normal.y + 0.08 * normal.x) * level;
          vShine = min(1.0, trait.y * air.w);`)
        .replace('#include <begin_vertex>', 'vec3 transformed = passingBy(position);')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvPlace = vec4(transformed, -mvPosition.z);\nif (place.w < 0.5) vPlace.x = 1000.0;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 horizon;\nuniform vec4 air;\nuniform float below;\nuniform vec2 spots;\nvarying vec4 vPlace;\nvarying float vShine;')
        .replace('#include <color_fragment>', `
          diffuseColor.rgb = vColor.rgb;
          float under = 1.0 - min(1.0, length(vec2(vPlace.x / 1.5, (abs(vPlace.z - spots.x) - spots.y) / 2.7)));
          if (vPlace.y < 0.6) diffuseColor.rgb *= 1.0 - below * under;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.8, 0.42), vShine);
          diffuseColor.rgb = mix(diffuseColor.rgb, horizon, clamp((vPlace.w - air.x) / (air.y - air.x), 0.0, 1.0));`);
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

  /** Water behind the animal down to the edge of the screen, with the colours of `FlatScenery.drawSea`. */
  private backSeaMaterial(): ShaderMaterial {
    const { sky, below } = this.atmosphere;
    return new ShaderMaterial({
      uniforms: { lift: this.uniforms.lift, far: { value: color(sky[0]) }, middle: { value: color(mix(below, sky[2], 0.55)) }, near: { value: color(mix(below, sky[2], 0.25)) } },
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        uniform float lift;
        varying float vDown;
        void main() {
          mat4 view = projectionMatrix * viewMatrix;
          gl_Position = view * vec4(position.x, position.y + lift, position.z, 1.0);
          vec4 edge = view * vec4(position.x, lift, position.z, 1.0);
          // Share of the way from the horizon to the lower edge of the screen.
          vDown = (edge.y - gl_Position.y) / max(0.05 * edge.w, edge.y + edge.w);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 far, middle, near;
        varying float vDown;
        void main() {
          gl_FragColor = vec4(vDown < 0.25 ? mix(far, middle, vDown * 4.0) : mix(middle, near, clamp((vDown - 0.25) / 0.75, 0.0, 1.0)), 1.0);
          #include <colorspace_fragment>
        }`,
    });
  }

  /** Water in front of the animal as an upright sheet with a wavy edge, like `FlatScenery.drawBefore`. */
  private frontSeaMaterial(): ShaderMaterial {
    const { sky, below } = this.atmosphere;
    return new ShaderMaterial({
      uniforms: {
        time: this.uniforms.time, lift: this.uniforms.lift, hull: this.hull, wet: this.wet,
        water: { value: color(mix(below, sky[2], 0.25)) }, foam: { value: color(mix(sky[0], [1, 1, 1], 0.5)) },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: 2,
      vertexShader: /* glsl */ `
        uniform float lift;
        varying vec2 vAt;
        void main() {
          vAt = position.zy;
          gl_Position = projectionMatrix * viewMatrix * vec4(position.x, position.y + lift, position.z, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float time, wet;
        uniform vec3 water, foam, hull;
        varying vec2 vAt;
        // Foam where the body leaves the water: half length, depth and thickness.
        float stroke(vec3 s, float down) {
          return step(abs(vAt.x - hull.x), hull.z * s.x) * step(abs(down - s.y), s.z * 0.5);
        }
        void main() {
          float down = ${CREST.toFixed(3)} * sin(vAt.x * 4.35 + time * 1.3) - vAt.y;
          float white = stroke(vec3(1.12, 0.0, 0.05), down) + stroke(vec3(0.8, 0.16, 0.035), down) + stroke(vec3(0.5, 0.29, 0.03), down);
          white = min(1.0, white) * wet * 0.9;
          if (down < 0.0 && white == 0.0) discard;
          gl_FragColor = vec4(mix(water, foam, white), max(white, 0.72 * step(0.0, down)));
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
