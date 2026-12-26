import { runMeshJob, type MeshRequest } from './meshJob';

const post = self.postMessage as (message: unknown, transfer: Transferable[]) => void;

self.onmessage = (event: MessageEvent<MeshRequest>) => {
  const response = runMeshJob(event.data);
  const arrays =
    'mesh' in response ? [...Object.values(response.mesh), ...Object.values(response.tissue), ...Object.values(response.details), ...Object.values(response.paint), ...Object.values(response.unkneaded ?? {})] : [];
  const buffers = arrays.map((array) => array.buffer as ArrayBuffer);
  post(response, buffers);
};
