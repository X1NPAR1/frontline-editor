/** Spreads the looking at closed houses over the cores and keeps what was found on the disk.
 *  A build asks for the houses one after the other and waits for each, so its result is the same as without helpers. */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { MessageChannel, receiveMessageOnPort, Worker } from 'node:worker_threads'
import type { MessagePort } from 'node:worker_threads'
import { helpers, kept } from '../core/seal.ts'
import type { Kept } from '../core/seal.ts'
import type { Obj } from '../core/schema.ts'

interface Hand { w: Worker; port: MessagePort; dead: boolean; /** it has answered once */ up: boolean; /** jobs it still has to do */ has: Set<number> }
const LONGEST = 60000
export const pool = { /** houses done by helpers, and those a build had to do by itself */ sent: 0, missed: 0 }
export function startPool(file: string, store: string, mark: string, most = Math.max(1, Math.min(8, os.availableParallelism() - 3))) {
  let hands: Hand[] = [], n = 0, idle: NodeJS.Timeout | null = null, last: string | undefined; const newest = () => [...kept.keys()].at(-1); const bell = new Int32Array(new SharedArrayBuffer(4)), jobs = new Map<string, number>(), known = new Set<string>()
  const sign = (o: Obj, fill: boolean) => JSON.stringify([o.id, o.d, fill])
  try { const s = JSON.parse(fs.readFileSync(store, 'utf8')); if (s.mark === mark) { for (const [k, v] of s.kept) kept.set(k, v); for (const k of s.known) known.add(k) } } catch { /* nothing kept yet */ } last = newest()
  const open = () => { while (hands.length < most) { const c = new MessageChannel(), w = new Worker(file, { workerData: { port: c.port2, bell }, transferList: [c.port2] }), h: Hand = { w, port: c.port1, dead: false, up: false, has: new Set() }; const off = () => { h.dead = true }; w.on('error', off); w.on('exit', off); w.unref(); c.port1.unref(); hands.push(h) } }
  const take = () => { for (const h of hands) for (let m; (m = receiveMessageOnPort(h.port));) { h.up = true; h.has.delete(m.message.n); for (const [k, v] of m.message.out as [string, Kept][]) kept.set(k, v) } }
  const rest = () => { if (idle) clearTimeout(idle); idle = setTimeout(() => { const l = hands; hands = []; jobs.clear(); for (const h of l) h.w.terminate() }, 90000); idle.unref() }
  helpers.ahead = l => {
    jobs.clear(); const todo = l.map(q => ({ ...q, s: sign(q.o, q.fill) })).filter(q => !known.has(q.s)); if (todo.length < 2 || !most) return
    try { open(); for (const h of hands) if (h.dead) { hands = hands.filter(q => q !== h) } if (!hands.length) return; for (const q of todo) { const h = hands.reduce((a, b) => b.has.size < a.has.size ? b : a), i = ++n; h.has.add(i); h.w.postMessage({ n: i, o: q.o, fill: q.fill }); jobs.set(q.o.id, i); known.add(q.s); pool.sent++ } } catch { jobs.clear() } rest()
  }
  helpers.wait = id => {
    const i = jobs.get(id); if (i === undefined) return; jobs.delete(id); const t0 = Date.now()
    for (;;) { const v = Atomics.load(bell, 0); take(); const h = hands.find(q => q.has.has(i)); if (!h) return; if (Date.now() - t0 > (h.up ? LONGEST : 15000)) { /* without helpers from now on */ pool.missed++; most = 0; jobs.clear(); return } Atomics.wait(bell, 0, v, 500) }
  }
  return { /** writes down what was found since the last time */ save: () => { take(); if (newest() === last) return; last = newest(); try { fs.mkdirSync(path.dirname(store), { recursive: true }); const t = `${store}.${process.pid}`; fs.writeFileSync(t, JSON.stringify({ mark, known: [...known].slice(-800), kept: [...kept] })); fs.renameSync(t, store) } catch { /* found again next time */ } }, stop: () => { for (const h of hands) h.w.terminate(); hands = [] } }
}
