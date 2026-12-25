import { runMeshJob, type MeshRequest } from './meshJob';

const post = self.postMessage as (message: unknown, transfer: Transferable[]) => void;

self.onmessage = (event: MessageEvent<MeshRequest>) => {
  const response = runMeshJob(event.data);
  const buffers = 'mesh' in response ? Object.values(response.mesh).map((array) => array.buffer as ArrayBuffer) : [];
  post(response, buffers);
};
