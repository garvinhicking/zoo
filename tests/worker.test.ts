import { expect, test, vi } from 'vitest';
import { build } from 'vite';
import { uniformSelection } from '../src/catalog';
import { MeshBuilder, type MeshWorker } from '../src/worker/meshBuilder';
import { runMeshJob, type MeshRequest, type MeshResponse } from '../src/worker/meshJob';

const job = { selection: uniformSelection('elephant'), mode: 'performance', level: 1 } as const;

function setup() {
  const sent: MeshRequest[] = [];
  const worker: MeshWorker = { postMessage: (r) => sent.push(r), onmessage: null, onerror: null };
  const ready = vi.fn();
  const failed = vi.fn();
  const builder = new MeshBuilder(worker, ready, failed);
  const reply = (data: object) => worker.onmessage!({ data: data as MeshResponse } as MessageEvent<MeshResponse>);
  return { sent, worker, ready, failed, builder, reply };
}

test('outdated results are dropped and skipped requests never run', () => {
  const { sent, ready, builder, reply } = setup();
  builder.request(job);
  builder.request({ ...job, level: 2 });
  builder.request({ ...job, level: 3 });
  expect(sent.map((r) => r.id)).toEqual([1]);

  reply({ id: 1 });
  expect(ready).not.toHaveBeenCalled();
  expect(sent.map((r) => [r.id, r.level])).toEqual([[1, 1], [3, 3]]);

  reply({ id: 3 });
  expect(ready).toHaveBeenCalledExactlyOnceWith({ id: 3 });
});

test('the builder keeps working after an error', () => {
  const { sent, ready, failed, builder, reply } = setup();
  builder.request(job);
  reply({ id: 1, error: 'broken' });
  expect(failed).toHaveBeenCalledExactlyOnceWith('broken');
  builder.request(job);
  expect(sent).toHaveLength(2);
  reply({ id: 2 });
  expect(ready).toHaveBeenCalledOnce();
});

test('a job returns mesh and skeleton', () => {
  const result = runMeshJob({ ...job, id: 7 });
  expect(result).toMatchObject({ id: 7 });
  expect('mesh' in result && result.mesh.indices.length).toBeGreaterThan(0);
});

test('the built worker is a classic script', async () => {
  const result = await build({ logLevel: 'silent', build: { write: false } });
  const output = (Array.isArray(result) ? result : [result]).flatMap((r) => ('output' in r ? r.output : []));
  const worker = output.find((file) => /worker.*\.js$/.test(file.fileName))!;
  const code = worker.type === 'chunk' ? worker.code : String(worker.source);
  // new Function parses script syntax and rejects import and export statements.
  expect(() => new Function(code)).not.toThrow();
  // Optional chaining is `?.` without a digit; `a?.5:1` is a plain conditional.
  expect(/import\.meta|\?\.(?!\d)|\?\?/.exec(code)?.[0]).toBeUndefined();

  const main = output.find((file) => file.type === 'chunk' && file.isEntry)!;
  expect(main.type === 'chunk' && main.code).not.toMatch(/type:\s*["'`]module/);
});
