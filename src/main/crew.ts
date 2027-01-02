/** The window lives in the main process, and everything typed or clicked goes through it. So nothing that takes long may
 *  happen there: files of the game, checks and builds are done by processes of their own. */
import type { Ctx } from './disk.ts'
export interface Proc { postMessage(m: any): void; kill(): unknown; on(e: 'message', f: (m: any) => void): unknown; on(e: 'exit', f: (code: number) => void): unknown }
interface Job { c: string; ok: (r: any) => void; no: (e: Error) => void }
export interface Crew { /** starts the process */ make: () => Proc; ctx: () => Ctx; /** a message for the window */ hear: (ch: string, d: any) => void; /** what a job gives when its process had to be ended, undefined: an error */ lost?: (c: string, stopped: boolean) => any; /** ends the process after this time without a job */ rest?: number; gone?: () => void }
export class Hand {
  private w: Proc | null = null; private n = 0; private jobs = new Map<number, Job>(); private idle: NodeJS.Timeout | undefined; private here: (() => void) | null = null; private stopped = false
  private o: Crew
  constructor(o: Crew) { this.o = o }
  get busy() { return this.jobs.size > 0 }
  get up() { return !!this.w }
  private start(): Proc {
    if (this.w) return this.w; const w = this.w = this.o.make(); this.stopped = false
    w.on('message', m => { if (this.w !== w) return; if (m.t === 'here') this.here?.(); else if (m.ch) this.o.hear(m.ch, m.d); else { const j = this.jobs.get(m.n); if (!j) return; this.jobs.delete(m.n); this.resting(); 'e' in m ? j.no(new Error(m.e)) : j.ok(m.r) } })
    w.on('exit', () => this.ended(w)); return w
  }
  private ended(w: Proc) { if (this.w !== w) return; this.w = null; clearTimeout(this.idle); this.here?.(); const l = [...this.jobs.values()], s = this.stopped; this.jobs.clear(); this.o.gone?.(); for (const j of l) { const r = this.o.lost?.(j.c, s); r === undefined ? j.no(new Error('The program stopped in the middle of this job. Try again.')) : j.ok(r) } }
  private resting() { clearTimeout(this.idle); if (this.o.rest && !this.jobs.size) { this.idle = setTimeout(() => this.kill(), this.o.rest); this.idle.unref?.() } }
  call(c: string, a: any[] = []): Promise<any> { clearTimeout(this.idle); const w = this.start(), n = ++this.n; return new Promise((ok, no) => { this.jobs.set(n, { c, ok, no }); try { w.postMessage({ n, c, a, x: this.o.ctx() }) } catch (e) { this.jobs.delete(n); no(e as Error) } }) }
  /** asks for the running job to be broken off. A process that is too deep in its work to answer is ended; with 0 it is only asked */
  async halt(ms = 1500) { const w = this.w; if (!w || !this.busy) return; if (!ms) { w.postMessage({ t: 'stop' }); return } const ans = new Promise<boolean>(r => { const h = setTimeout(() => r(false), ms); this.here = () => { clearTimeout(h); r(true) } }); w.postMessage({ t: 'stop' }); const ok = await ans; this.here = null; if (!ok && this.w === w) { this.stopped = true; this.kill() } }
  kill() { const w = this.w; if (!w) return; w.kill(); this.ended(w) }
}
/** one job at a time; of those that came meanwhile only the newest is done, and all who waited get its result */
export function newest<A, R>(run: (a: A) => Promise<R>): (a: A) => Promise<R> {
  let now: Promise<unknown> | null = null, next: { a: A; r: Promise<R>; go: () => void } | null = null
  const begin = (a: A) => { const r = run(a); now = r; const end = () => { now = null; const q = next; next = null; q?.go() }; r.then(end, end); return r }
  return a => { if (!now) return begin(a); if (next) { next.a = a; return next.r } const q: any = { a }; q.r = new Promise<R>((ok, no) => { q.go = () => begin(q.a).then(ok, no) }); next = q; return q.r }
}
