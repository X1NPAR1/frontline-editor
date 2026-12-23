/** Development tool: compiles every catalogue building alone at three angles and records the pieces q3map cannot digest.
 *  node tools/buildings.ts <game folder> [id ...] */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import type { BuildingDef } from '../src/core/assets.ts'
import { box, mapText, Xf, Brush } from '../src/core/mapfile.ts'
import type { Prim } from '../src/core/mapfile.ts'
import { hideFace, run } from '../src/core/pipeline.ts'
const [game, ...only] = process.argv.slice(2), file = path.join(import.meta.dirname, '../catalog/buildings.json'), defs: BuildingDef[] = JSON.parse(fs.readFileSync(file, 'utf8')), A = new Game(game, defs), bin = path.join(game, 'Tools/bin')
const room = () => { const r = 3000, c = 'common/caulk'; const b = [box(-r, -r, -1216, r, r, -1200, c), box(-r, -r, 1800, r, r, 1816, c), box(-r - 16, -r, -1200, -r, r, 1800, c), box(r, -r, -1200, r + 16, r, 1800, c), box(-r, -r - 16, -1200, r, -r, 1800, c), box(-r, r, -1200, r, r + 16, 1800, c)]; b.forEach(q => q.detail = false); return b }
async function test(id: string, prims: Prim[], yaw: number): Promise<{ ok: boolean; why: string; ents: any }> {
  const x = new Xf(yaw, [13.3, 7.7, 3.2]), moved = prims.map(p => p.moved(x)), ents = [{ k: { classname: 'worldspawn' }, prims: [...room(), ...moved] as Prim[] }, { k: { classname: 'info_player_start', origin: '0 0 1000' }, prims: [] }], f = path.join(game, 'Main/maps', `fe_b_${id}`)
  fs.writeFileSync(f + '.map', mapText(ents), 'latin1'); const ac = new AbortController(), t = setTimeout(() => ac.abort(), 9000), r = await run(path.join(bin, 'q3map.exe'), ['-samplesize', '32', f + '.map'], bin, () => { }, ac.signal); clearTimeout(t)
  const ok = r.code === 0 && fs.existsSync(f + '.bsp'); for (const e of ['.map', '.bsp', '.prt', '.poly', '.lin']) fs.rmSync(f + e, { force: true }); return { ok, why: ok ? '' : r.out.match(/ref pos = \(([^)]*)/)?.[1] ?? (ac.signal.aborted ? 'hang' : r.out.slice(-160)), ents: moved }
}
async function one(d: BuildingDef) {
  d.fix = []; const p = A.piece(d.id)!, all = p.prims.slice(), fix: [number, number][] = []; let dead = new Set<Prim>()
  for (const yaw of [0, 90, 33]) for (let k = 0; k < 60; k++) {
    const live = all.filter(q => !dead.has(q)), r = await test(d.id, live, yaw); if (r.ok) break
    if (/^[-\d. ]+$/.test(r.why)) { const w = hideFace({ ents: [{ k: {}, prims: r.ents.slice() }] }, r.why.split(' ').map(Number) as any); if (w) { const o = live[r.ents.indexOf(w.q)], i = all.indexOf(o); fix.push([i, w.f]); if (w.f < 0) dead.add(o); else (o as Brush).faces[w.f].sh = 'common/caulk'; continue } }
    // find the piece by halving
    let s = live; while (s.length > 1) { const h = s.slice(0, s.length >> 1), a = await test(d.id, h, yaw); if (!a.ok) { s = h; continue } const b = s.slice(s.length >> 1), c = await test(d.id, b, yaw); if (!c.ok) s = b; else break }
    if (s.length > 40) { console.log(d.id, yaw, 'not solved', r.why, s.length); d.tags = [...new Set([...d.tags, 'broken'])]; return }
    for (const q of s) { dead.add(q); fix.push([all.indexOf(q), -1]) }
  }
  d.fix = fix; console.log(d.id, 'ok', all.length, 'pieces,', fix.length, 'repaired', JSON.stringify(fix).slice(0, 120))
}
const todo = defs.filter(d => !only.length || only.includes(d.id)); let i = 0; const lane = async () => { while (i < todo.length) await one(todo[i++]) }; await Promise.all([1, 2, 3, 4, 5].map(lane)); if (process.env.SAVE !== '0') fs.writeFileSync(file, '[\n' + defs.map(d => JSON.stringify(d)).join(',\n') + '\n]\n')
