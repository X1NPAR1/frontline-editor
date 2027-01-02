/** A process beside the window: takes jobs from it one by one (crew.ts) and never holds it up. */
import os from 'node:os'
import { J, begin, halt, listen, setCtx } from './jobs.ts'
const port = (process as any).parentPort as { on(e: 'message', f: (e: { data: any }) => void): void; postMessage(m: any): void }, kind = process.argv[2] ?? 'look'
// whatever the user does comes first
if (kind !== 'look') try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL) } catch { /* it works without */ }
listen((ch, d) => port.postMessage({ ch, d })); let ready = false
port.on('message', async ({ data: m }) => {
  if (m.t === 'stop') { halt(); port.postMessage({ t: 'here' }); return }
  try { setCtx(m.x); if (!ready) { ready = true; begin(kind) } const r = await J[m.c](...m.a); port.postMessage({ n: m.n, r }) } catch (e: any) { port.postMessage({ n: m.n, e: String(e?.message ?? e) }) }
})
