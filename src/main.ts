import { App, showFailure } from './app/app';
import { stopBrowserGestures } from './app/browserGestures';
import MeshWorker from './worker/mesh.worker?worker';

declare global {
  /** Build number, commit and time, filled in by Vite. */
  const __BUILD__: string;

  interface Window {
    zoo?: App;
  }
}

stopBrowserGestures(document);
try {
  window.zoo = new App(() => new MeshWorker());
} catch (error) {
  const webgl = document.createElement('canvas').getContext('webgl2');
  showFailure(
    webgl
      ? `Beim Start ist ein Fehler aufgetreten: ${error instanceof Error ? error.message : error}`
      : 'Dieser Browser oder das Gerät unterstützt kein WebGL 2, das für die 3D-Darstellung nötig ist.',
  );
}
