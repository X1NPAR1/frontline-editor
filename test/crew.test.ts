import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { Hand, newest } from '../src/main/crew.ts'
import type { Crew, Proc } from '../src/main/crew.ts'
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))
/** a process that answers what the test wants */
function fake(o: Partial<Crew> = {}) {
  const sent: any[] = [], heard: any[] = [], F: Record<string, ((x: any) => void)[]> = { message: [], exit: [] }; let made = 0, killed = 0
  const say = (m: any) => F.message.forEach(f => f(m)), hand = new Hand({ ctx: () => ({ guest: 'g' }) as any, hear: (c, d) => heard.push([c, d]), make: () => { made++; F.message = []; F.exit = []; return { postMessage: (m: any) => sent.push(m), kill: () => { killed++ }, on: (e: string, f: any) => F[e].push(f) } as Proc }, ...o })
  return { hand, sent, heard, say, die: () => F.exit.forEach(f => f(1)), get made() { return made }, get killed() { return killed } }
}
test('a job goes to one process, its answer comes back to whoever asked', async () => {
  const q = fake(), a = q.hand.call('tex', ['x']), b = q.hand.call('model', ['y']); assert.equal(q.made, 1); assert.deepEqual(q.sent.map(m => [m.c, m.a[0], m.x.guest]), [['tex', 'x', 'g'], ['model', 'y', 'g']])
  q.say({ n: q.sent[1].n, r: 2 }); q.say({ ch: 'build', d: 5 }); q.say({ n: q.sent[0].n, r: null }); assert.equal(await b, 2); assert.equal(await a, null); assert.deepEqual(q.heard, [['build', 5]]); assert.equal(q.hand.busy, false)
  const c = q.hand.call('script'); q.say({ n: q.sent[2].n, e: 'gone' }); await assert.rejects(c, /gone/)
})
test('a process that falls over leaves nobody waiting and is started again', async () => {
  let gone = 0; const q = fake({ lost: (c, s) => c === 'build' ? { ok: false, s } : undefined, gone: () => gone++ }), a = q.hand.call('build'), b = q.hand.call('tex'); q.die()
  assert.deepEqual(await a, { ok: false, s: false }); await assert.rejects(b); assert.equal(gone, 1); assert.equal(q.hand.up, false); const c = q.hand.call('tex'); assert.equal(q.made, 2); q.say({ n: q.sent.at(-1).n, r: 7 }); assert.equal(await c, 7)
})
test('stopping: one that answers ends by itself, one that is stuck is ended', async () => {
  const q = fake({ lost: (_c, s) => ({ s }) }); await q.hand.halt(5); assert.equal(q.sent.length, 0); const a = q.hand.call('build'), h = q.hand.halt(50); assert.deepEqual(q.sent.at(-1), { t: 'stop' }); q.say({ t: 'here' }); await h; assert.equal(q.killed, 0); q.say({ n: q.sent[0].n, r: 'stopped' }); assert.equal(await a, 'stopped')
  const b = q.hand.call('build'); await q.hand.halt(10); assert.equal(q.killed, 1); assert.deepEqual(await b, { s: true }); const c = q.hand.call('relit'); await q.hand.halt(0); await wait(20); assert.equal(q.killed, 1); q.say({ n: q.sent.findLast(m => m.n).n, r: 1 }); assert.equal(await c, 1)
})
test('a process without work goes after a while', async () => {
  const q = fake({ rest: 15 }), a = q.hand.call('check'); await wait(40); assert.equal(q.killed, 0); q.say({ n: q.sent[0].n, r: 1 }); await a; await wait(40); assert.equal(q.killed, 1); assert.equal(q.hand.up, false)
})
test('of many checks only the newest waiting one is done', async () => {
  const ran: number[] = [], end: ((v: number) => void)[] = [], f = newest((n: number) => { ran.push(n); return new Promise<number>(r => end.push(r)) }), L = [f(1), f(2), f(3), f(4)]
  assert.deepEqual(ran, [1]); end[0](10); assert.equal(await L[0], 10); await wait(1); assert.deepEqual(ran, [1, 4]); end[1](40); assert.deepEqual(await Promise.all(L.slice(1)), [40, 40, 40]); const z = f(5); assert.deepEqual(ran, [1, 4, 5]); end[2](50); assert.equal(await z, 50)
  let n = 0; const g = newest(async () => { if (!n++) throw new Error('x'); return n }), a = g(0), b = g(0); await assert.rejects(a); assert.equal(await b, 2)
})
test('the process of the window never builds, checks or reads the files of the game itself', () => {
  const s = fs.readFileSync(new URL('../src/main/main.ts', import.meta.url), 'utf8'); for (const w of ['new Game(', 'writeSources', 'compileMap', 'importBase(', "core/check.ts'", "core/assets.ts'", 'jobs.ts']) assert.ok(!s.includes(w) || /^importBase/.test(w) && !/import \{[^}]*importBase/.test(s), w)
  const jobs = fs.readFileSync(new URL('../src/main/jobs.ts', import.meta.url), 'utf8'); for (const k of /const LOOK = '([^']+)'/.exec(s)![1].split(' ')) assert.ok(new RegExp(`(^|[ ,])${k}: `, 'm').test(jobs), k); for (const m of s.matchAll(/\b(?:work|look|quietly)\.call\('(\w+)'/g)) assert.ok(new RegExp(`(^|[ ,])${m[1]}(: |,)`, 'm').test(jobs), m[1])
})
