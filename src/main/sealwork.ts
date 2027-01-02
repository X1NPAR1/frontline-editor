/** One thread that looks at closed houses from all sides; sealpool.ts hands them out. */
import { parentPort, workerData } from 'node:worker_threads'
import type { MessagePort } from 'node:worker_threads'
import { buildHouse } from '../core/house.ts'
import { fillInside, hideInside, kept } from '../core/seal.ts'
const { port, bell } = workerData as { port: MessagePort; bell: Int32Array }
const ring = () => { Atomics.add(bell, 0, 1); Atomics.notify(bell, 0) }
port.postMessage({ n: 0, out: [] }); ring()
parentPort!.on('message', ({ n, o, fill }) => {
  kept.clear(); let out: unknown = []; try { const q = hideInside(buildHouse(o, fill).prims); if (fill) fillInside(q.prims, q.sees, 60, q.key); out = [...kept] } catch { /* it is done again where it is needed, and fails there with its reason */ }
  port.postMessage({ n, out }); ring()
})
