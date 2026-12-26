import { isMotion, type Motion } from '../animation/motion';
import type { RenderMode } from '../mesh/quality';

export interface DeviceInfo {
  userAgent: string;
  /** Renderer name reported by WebGL, empty if hidden. */
  gpu: string;
}

/** Recent Apple devices and dedicated graphics cards get high quality, all others the safe choice. */
export function suggestMode({ userAgent, gpu }: DeviceInfo): RenderMode {
  if (/Android|Silk/i.test(userAgent)) return 'performance';
  if (/SwiftShader|llvmpipe|Software/i.test(gpu)) return 'performance';
  return /Apple|GeForce|RTX|Radeon (RX|Pro)/i.test(gpu) ? 'highQuality' : 'performance';
}

const KEY = 'zoo.renderMode';

export function loadMode(storage: Pick<Storage, 'getItem'>): RenderMode | null {
  try {
    const value = storage.getItem(KEY);
    return value === 'performance' || value === 'highQuality' ? value : null;
  } catch {
    return null;
  }
}

export function saveMode(storage: Pick<Storage, 'setItem'>, mode: RenderMode): void {
  try {
    storage.setItem(KEY, mode);
  } catch {
    // Private browsing may forbid storage; the choice then lasts until reload.
  }
}

export function browserName(userAgent: string): string {
  const silk = /Silk\/([\d.]+)/.exec(userAgent);
  if (silk) return `Silk ${silk[1]}`;
  const firefox = /Firefox\/([\d.]+)/.exec(userAgent);
  if (firefox) return `Firefox ${firefox[1]}`;
  const chrome = /Chrome\/([\d.]+)/.exec(userAgent);
  if (chrome) return `Chrome ${chrome[1]}`;
  const safari = /Version\/([\d.]+).*Safari/i.exec(userAgent);
  return safari ? `Safari ${safari[1]}` : userAgent;
}

const MOTION_KEY = 'zoo.motion';

export function loadMotion(storage: Pick<Storage, 'getItem'>): Motion {
  try {
    const value = storage.getItem(MOTION_KEY);
    return isMotion(value) ? value : 'stand';
  } catch {
    return 'stand';
  }
}

export function saveMotion(storage: Pick<Storage, 'setItem'>, motion: Motion): void {
  try {
    storage.setItem(MOTION_KEY, motion);
  } catch {
    // See saveMode.
  }
}

const MARKERS_KEY = 'zoo.showMarkers';

export function loadShowMarkers(storage: Pick<Storage, 'getItem'>): boolean {
  try {
    return storage.getItem(MARKERS_KEY) !== 'no';
  } catch {
    return true;
  }
}

export function saveShowMarkers(storage: Pick<Storage, 'setItem'>, show: boolean): void {
  try {
    storage.setItem(MARKERS_KEY, show ? 'yes' : 'no');
  } catch {
    // See saveMode.
  }
}
