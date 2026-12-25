import { uniformSelection } from './catalog';
import { DEFAULT_DETAIL } from './mesh/quality';
import { MeshBuilder } from './worker/meshBuilder';
import MeshWorker from './worker/mesh.worker?worker';

// Rendering follows once the device test has settled the Three.js version.
const app = document.getElementById('app')!;
const builder = new MeshBuilder(
  new MeshWorker(),
  ({ mesh, duration }) => {
    app.textContent = `Elefant berechnet: ${mesh.indices.length / 3} Dreiecke in ${Math.round(duration)} ms`;
  },
  (message) => {
    app.textContent = `Fehler beim Berechnen: ${message}`;
  },
);
builder.request({ selection: uniformSelection('elephant'), mode: 'performance', level: DEFAULT_DETAIL });
