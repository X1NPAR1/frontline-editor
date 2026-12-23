/** Development tool: finds the buildings of every original map and writes them to the catalogue (only names and boxes, no game data).
 *  node tools/findbuildings.ts <game> [map ...]      WRITE=1 saves */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import type { BuildingDef } from '../src/core/assets.ts'
import { BASEMAPS, floorOf } from '../src/core/base.ts'
const [game, ...only] = process.argv.slice(2), file = path.join(import.meta.dirname, '../catalog/buildings.json'), old: BuildingDef[] = JSON.parse(fs.readFileSync(file, 'utf8')), A = new Game(game, old), out: BuildingDef[] = []
const NOT = /^(sky\/|common\/)|\/(ground|road|roads)\/|water|treeline|facade|foliage|hedge|@.*(grass|dirt|mud|snow_ground|sidewalk|cobbl)/i, sig = new Map<string, string>()
for (const B of BASEMAPS) {
  if (B.m === 'credits' || only.length && !only.includes(B.m)) continue
  const b = A.bsp(B.m), M = b.models[0], bx: number[][] = [], hist: string[] = []
  for (let i = M.fb; i < M.fb + M.nb; i++) { const s = b.sideBox(i), w = s[3] - s[0], l = s[4] - s[1], h = s[5] - s[2]; const f = b.faces(i), t = f.map(q => q.sh).filter(q => !NOT.test(q)); if (!t.length || w > 1500 || l > 1500 || h > 1300) continue; if (Math.max(w, l) > 520 && Math.min(w, l) < 40 && h < 90) continue; bx.push(s); hist.push(t[0]) }
  const group = (ids: number[], gap: number) => { const C2 = new Map<number, number[]>(), par = new Map(ids.map(i => [i, i])), find = (i: number): number => { while (par.get(i) !== i) { par.set(i, par.get(par.get(i)!)!); i = par.get(i)! } return i }, G = new Map<string, number[]>(), S = 256; for (const i of ids) { const s = bx[i]; for (let x = Math.floor(s[0] / S); x <= Math.floor(s[3] / S); x++) for (let y = Math.floor(s[1] / S); y <= Math.floor(s[4] / S); y++) { const k = x + ',' + y, l = G.get(k); if (l) { for (const j of l) { const q = bx[j]; if ([0, 1, 2].every(a => s[a] <= q[a + 3] + gap && q[a] <= s[a + 3] + gap)) { const a = find(i), c = find(j); if (a !== c) par.set(a, c) } } l.push(i) } else G.set(k, [i]) } } for (const i of ids) { const r = find(i), l = C2.get(r); l ? l.push(i) : C2.set(r, [i]) } return [...C2.values()] }
  const size = (c: number[]) => Math.max(...[0, 1].map(a => Math.max(...c.map(i => bx[i][a + 3])) - Math.min(...c.map(i => bx[i][a]))))
  /** rows of a town hang together by garden walls, sidewalks and shared corners: take those out step by step */
  const split = (c: number[], lv = 0): number[][] => { if (size(c) <= 1500 || lv > 4 || c.length < 10) return [c]; const lo = Math.min(...c.map(i => bx[i][2])); const keep = c.filter(i => { const s = bx[i], w = Math.max(s[3] - s[0], s[4] - s[1]), t = Math.min(s[3] - s[0], s[4] - s[1]), h = s[5] - s[2]; void lo; return lv === 0 ? !(h < 24 && w > 300) && !(w > 260 && t < 40 && h < 100) : lv === 1 ? !(h < 110 && t < 40 && w > 60) && !(h < 14) : lv === 2 ? h > 60 : true }); return group(keep, lv < 3 ? 1 : lv === 3 ? -.5 : -3).filter(x => x.length >= 6).flatMap(x => split(x, lv + 1)).map(x => { if (lv) return x; const q = [0, 1, 2].map(a => Math.min(...x.map(i => bx[i][a]))).concat([3, 4, 5].map(a => Math.max(...x.map(i => bx[i][a])))); return c.filter(i => { const s = bx[i]; return [0, 1].every(a => (s[a] + s[a + 3]) / 2 > q[a] - 6 && (s[a] + s[a + 3]) / 2 < q[a + 3] + 6 && s[a] > q[a] - 40 && s[a + 3] < q[a + 3] + 40) }) }) }
  const par = bx.map((_, i) => i), find = (i: number): number => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i] } return i }, G = new Map<string, number[]>(), S = 256
  bx.forEach((s, i) => { for (let x = Math.floor(s[0] / S); x <= Math.floor(s[3] / S); x++) for (let y = Math.floor(s[1] / S); y <= Math.floor(s[4] / S); y++) { const k = x + ',' + y, l = G.get(k); if (l) { for (const j of l) { const q = bx[j]; if (s[0] <= q[3] + 1 && q[0] <= s[3] + 1 && s[1] <= q[4] + 1 && q[1] <= s[4] + 1 && s[2] <= q[5] + 1 && q[2] <= s[5] + 1) { const a = find(i), c = find(j); if (a !== c) par[a] = c } } l.push(i) } else G.set(k, [i]) } })
  const C = new Map<number, number[]>(); bx.forEach((_, i) => { const r = find(i), l = C.get(r); l ? l.push(i) : C.set(r, [i]) })
  const fl = floorOf(b), nodes = b.ents.filter(e => /^node_/.test(e.classname) && e.origin).map(e => e.origin.split(' ').map(Number)); let n = 0, big = 0
  for (const c of [...C.values()].flatMap(c => split(c))) {
    if (c.length < 10) continue; const q = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const i of c) for (let k = 0; k < 3; k++) { q[k] = Math.min(q[k], bx[i][k]); q[k + 3] = Math.max(q[k + 3], bx[i][k + 3]) }
    const w = q[3] - q[0], l = q[4] - q[1]; if (Math.min(w, l) < 130 || Math.max(w, l) < 170) continue; if (Math.max(w, l) > 2300) { big++; continue }
    const per: number[] = []; for (let k = 0; k <= 6; k++) for (const [x, y] of [[q[0] - 14, q[1] + l * k / 6], [q[3] + 14, q[1] + l * k / 6], [q[0] + w * k / 6, q[1] - 14], [q[0] + w * k / 6, q[4] + 14]]) { const z = fl.at(x, y, q[2] + 160); if (z !== null && z > q[2] - 200) per.push(z) }
    per.sort((x, y) => x - y); const g = per.length > 4 ? per[per.length >> 1] : q[2]; const h = q[5] - g; if (h < 108) continue
    // how much of the plan is covered by something above head height
    let cov = 0, all = 0; for (let x = q[0] + 24; x < q[3]; x += 32) for (let y = q[1] + 24; y < q[4]; y += 32) { all++; if (c.some(i => { const s = bx[i]; return s[5] > g + 95 && x > s[0] && x < s[3] && y > s[1] && y < s[4] })) cov++ } if (cov / all < .42) continue
    const inside = nodes.filter(o => o[0] > q[0] + 20 && o[0] < q[3] - 20 && o[1] > q[1] + 20 && o[1] < q[4] - 20 && o[2] > g - 40 && c.some(i => { const s = bx[i]; return s[2] > o[2] + 30 && o[0] > s[0] && o[0] < s[3] && o[1] > s[1] && o[1] < s[4] })).length
    const box = [q[0] - 10, q[1] - 10, Math.min(q[2], g - 90), q[3] + 10, q[4] + 10, q[5] + 40].map(Math.round), sg = `${Math.round(Math.max(w, l) / 24)},${Math.round(Math.min(w, l) / 24)},${Math.round(h / 24)},${Math.round(c.length / 12)}`
    const cx = (q[0] + q[3]) / 2, cy = (q[1] + q[4]) / 2; if (old.some(d => !d.tags.includes('auto') && d.map === B.m && cx > d.box[0] && cx < d.box[3] && cy > d.box[1] && cy < d.box[4])) continue; if (sig.has(sg)) continue; sig.set(sg, B.m); n++
    const fls = Math.max(1, Math.round((h - 60) / 136)), a = w * l, kind: [string, string] = a < 60000 ? ['Kulübe', 'Shed'] : a > 700000 ? ['Büyük yapı', 'Large building'] : fls > 2 ? ['Çok katlı bina', 'Tall building'] : fls > 1 ? ['İki katlı ev', 'Two-storey house'] : ['Tek katlı ev', 'One-storey house']
    out.push({ id: `${B.m}_${n}`, map: B.m, box: box as any, ground: Math.round(g), name: [`${kind[0]} ${n}`, `${kind[1]} ${n}`], tags: ['auto', B.side], enter: inside > 1, fix: [] })
  }
  console.log(B.m, 'brushes', bx.length, 'groups', C.size, 'buildings', n, 'too large', big)
}
console.log(out.length); if (process.env.WRITE) fs.writeFileSync(file, '[\n' + [...old.filter(d => !d.tags.includes('auto')), ...out].map(d => JSON.stringify(d)).join(',\n') + '\n]\n')
