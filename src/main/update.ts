/** Looks for a newer release, fetches its installer, proves it by its checksum and starts it. */
import { app, net } from 'electron'
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import { newer, oldSetups, readRelease } from '../core/version.ts'
import type { Release } from '../core/version.ts'

export const RELEASES = 'https://github.com/X1NPAR1/frontline-editor/releases/latest', API = 'https://api.github.com/repos/X1NPAR1/frontline-editor/releases/latest'
export interface UpState { s: 'idle' | 'look' | 'none' | 'found' | 'load' | 'ready' | 'fail'; now: string; v?: string; frac?: number; /** false: the portable copy, updated by hand */ can: boolean; /** this version was tried before and did not arrive */ tried?: boolean }
export class Updater {
  st: UpState; rel: Release | null = null; file = ''; busy: Promise<UpState> | null = null
  dir: string; tell: (s: UpState) => void; api: string
  test?: { api: string; now: string }
  constructor(dir: string, tell: (s: UpState) => void, test?: { api: string; now: string }) { this.test = test; this.dir = dir; this.tell = tell; this.api = test?.api ?? API; this.st = { s: 'idle', now: test?.now ?? app.getVersion(), can: !!test || app.isPackaged && fs.existsSync(path.join(path.dirname(process.execPath), 'Uninstall Frontline Editor.exe')) } }
  put(c: Partial<UpState>) { this.st = { ...this.st, ...c }; this.tell(this.st); return this.st }
  tried() { try { return fs.readFileSync(path.join(this.dir, 'tried.txt'), 'utf8').trim() } catch { return '' } }
  look() { return this.busy ??= this.look1().finally(() => { this.busy = null }) }
  private async look1() {
    if (this.st.s === 'ready') return this.st; this.put({ s: 'look' })
    try { const r = await net.fetch(this.api, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'frontline-editor' }, signal: AbortSignal.timeout(15000) }); if (!r.ok) return this.put({ s: 'fail' }); this.rel = readRelease(await r.json(), this.test && new URL(this.api).origin + '/') } catch { return this.put({ s: 'fail' }) }
    if (!this.rel || !newer(this.rel.v, this.st.now)) { this.sweep(); return this.put({ s: 'none' }) } return this.put({ s: 'found', v: this.rel.v, tried: this.tried() === this.rel.v })
  }
  /** installers of older updates are not needed any more */
  sweep(keep = '') { try { for (const f of fs.readdirSync(this.dir)) if (/^FrontlineEditor-Setup-[\d.]+\.exe(\.part)?$/.test(f) && f !== keep) fs.rmSync(path.join(this.dir, f), { force: true }) } catch { /* nothing there */ } }
  /** after an update the installer that did it, and the copy the setup keeps for itself, only take up room; right after the start it may still be running, so it is tried again */
  clean(waits = [0, 5000, 20000, 60000, 300000]) {
    if (!this.st.can) return
    const once = () => {
      let left = false; const drop = (f: string) => { try { fs.rmSync(f, { force: true }) } catch { left = true } }
      let files: string[] = []; try { files = fs.readdirSync(this.dir) } catch { /* never updated */ }
      for (const f of oldSetups(files, this.st.now)) drop(path.join(this.dir, f))
      const kept = !this.test && process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'frontline-editor-updater') : ''
      if (kept) { drop(path.join(kept, 'installer.exe')); try { fs.rmdirSync(kept) } catch { /* not there, or something else lies in it */ } }
      return left
    }
    const go = (i: number) => { if (i < waits.length) setTimeout(() => { if (once()) go(i + 1) }, waits[i]).unref?.() }; go(0)
  }
  load() { return this.busy ??= this.load1().finally(() => { this.busy = null }) }
  private async load1() {
    const R = this.rel; if (!R || !this.st.can || this.st.s === 'ready') return this.st; fs.mkdirSync(this.dir, { recursive: true }); this.sweep(R.name); const f = path.join(this.dir, R.name), part = f + '.part', hash = createHash('sha256'); this.put({ s: 'load', frac: 0 })
    try {
      const old = fs.existsSync(f) && createHash('sha256').update(fs.readFileSync(f)).digest('hex') === R.sha; if (!old) {
        const r = await net.fetch(R.url, { headers: { 'user-agent': 'frontline-editor' } }); if (!r.ok || !r.body) throw new Error('http ' + r.status); const out = fs.openSync(part, 'w'); let got = 0, told = 0
        try { for await (const c of r.body as any as AsyncIterable<Uint8Array>) { fs.writeSync(out, c); hash.update(c); got += c.length; if (got - told > R.size / 100) { told = got; this.put({ frac: got / R.size }) } } } finally { fs.closeSync(out) }
        if (hash.digest('hex') !== R.sha) throw new Error('checksum'); fs.renameSync(part, f)
      } this.file = f; return this.put({ s: 'ready', frac: 1 })
    } catch { fs.rmSync(part, { force: true }); return this.put({ s: 'fail' }) }
  }
  /** starts the installer; it replaces the program in its folder, leaves the data folder alone and opens the program again */
  run(again: boolean) {
    if (this.st.s !== 'ready' || !this.file || !this.rel) return false; fs.writeFileSync(path.join(this.dir, 'tried.txt'), this.rel.v)
    if (this.test) { fs.writeFileSync(path.join(this.dir, 'ran.txt'), this.file + (again ? ' again' : '')); return true }
    // the folder is the last word and stands without quotes, as the installer wants it
    spawn(this.file, ['--updated', '/S', ...(again ? ['--force-run'] : []), '/D=' + path.dirname(process.execPath)], { detached: true, stdio: 'ignore', windowsVerbatimArguments: true, shell: false }).on('error', () => { }).unref(); return true
  }
}
