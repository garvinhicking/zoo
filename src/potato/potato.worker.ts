import { runSkinJob, type SkinRequest } from './skinJob';

const post = self.postMessage as (message: unknown, transfer: Transferable[]) => void;

self.onmessage = (event: MessageEvent<SkinRequest>) => {
  const answer = runSkinJob(event.data);
  post(answer, 'arrays' in answer ? answer.arrays.map((array) => array.buffer as ArrayBuffer) : []);
};
