/** Old changes left in the game folder can break every mission: a script of the soldiers in which the throw of the grenade
 *  was taken out makes the engine stop the game as soon as a man wants to throw one back. The files there belong to the
 *  user and stay as they are; a small package with a later name brings the sound script of this very game to the front. */
import fs from 'node:fs'
import path from 'node:path'
import { Vfs, zip } from './vfs.ts'

const RULES: [string, RegExp][] = [['animscripts/grenade_return_throw.gsc', /\bthrowgrenade\s*\(/i], ['animscripts/grenade_return_kick.gsc', /\bthrowgrenade\s*\(/i]]
export const MEND = 'zzzz_fe_onarim.pk3'
const bare = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*/g, '')
/** scripts that were broken by somebody else's file and now work again */
export function mend(game: string, mod = 'Main'): string[] {
  const done: string[] = []
  for (const dir of new Set(['Main', mod])) {
    const D = path.join(game, dir), out = path.join(D, MEND); let bad: string[] = []
    try {
      for (const p of fs.readdirSync(D).filter(n => /\.pk3$/i.test(n) && n.toLowerCase() !== MEND)) { let v: Vfs; try { v = Vfs.of(path.join(D, p)) } catch { continue } try { for (const [n, ok] of RULES) { const t = v.text(n); if (t !== null && !ok.test(bare(t))) bad.push(n) } } finally { v.close() } }
      bad = [...new Set(bad)]; if (!bad.length) { fs.rmSync(out, { force: true }); continue }
      const files: { name: string; data: Uint8Array }[] = []
      for (const [n, ok] of RULES) if (bad.includes(n)) for (const p of fs.readdirSync(path.join(game, 'Main')).filter(q => /^pak[0-9a-z]\.pk3$/i.test(q)).sort().reverse()) { const v = Vfs.of(path.join(game, 'Main', p)); try { const t = v.text(n); if (t !== null && ok.test(bare(t))) { files.push({ name: n, data: v.read(n)! }); break } } finally { v.close() } }
      if (!files.length) continue
      const z = zip(files); if (!fs.existsSync(out) || !fs.readFileSync(out).equals(z)) fs.writeFileSync(out, z)
      done.push(...files.map(f => f.name))
    } catch { /* a folder that cannot be written: the game starts as it did before */ }
  }
  return done
}
