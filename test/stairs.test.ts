import assert from 'node:assert/strict'
import { test } from 'node:test'
import { newObj, newProject } from '../src/core/defaults.ts'
import { FLOOR_H, WALL_T, buildHouse } from '../src/core/house.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'

const make = (d: any) => buildHouse(newObj(newProject(), 'house', [0, 0, 0], 0, d), false)
/** Walks along both sides of every inner wall: the only way through is its own doorway. Also: nothing stands in the stairs. */
function look(d: any) {
  const h = make(d), B = h.prims.map(b => { const v = b.verts(); return { clip: b.faces[0].sh === 'common/clip', lo: [0, 1, 2].map(k => Math.min(...v.map(q => q[k]))), hi: [0, 1, 2].map(k => Math.max(...v.map(q => q[k]))) } }), solid = B.filter(b => !b.clip), bad: string[] = []
  const inside = (x: number, y: number, z: number) => solid.some(b => x > b.lo[0] && x < b.hi[0] && y > b.lo[1] && y < b.hi[1] && z > b.lo[2] && z < b.hi[2]), doors = [...h.gaps, ...h.doors].filter(g => g.key.startsWith('i-'))
  for (const g of doors) { const x = (g.size[0][0] + g.size[1][0]) / 2, z = g.size[0][2]; for (let y = -d.l / 2 + WALL_T + 3; y < d.l / 2 - WALL_T; y += 6) if ((y < g.size[0][1] - 1 || y > g.size[1][1] + 1) && !inside(x, y, z + 60)) bad.push(`${g.key} open at y ${y}`) }
  const ramps = B.filter(b => b.clip && b.hi[2] - b.lo[2] > 100 && b.hi[0] - b.lo[0] > 100)
  for (const r of ramps) for (const g of doors) { const x = (g.size[0][0] + g.size[1][0]) / 2; if (Math.floor((g.size[0][2] + 2) / FLOOR_H) !== Math.floor((r.lo[2] + 2) / FLOOR_H)) continue; if (x > r.lo[0] + 11 - 35.9 - 4 && x < r.hi[0] + 35.9 + 4) bad.push(`${g.key} wall ${x.toFixed(0)} too near the stairs ${r.lo[0].toFixed(0)}..${r.hi[0].toFixed(0)}`) }
  return { bad, doors: new Set(doors.map(g => g.key)).size, ramps: ramps.length }
}
test('no inner wall leaves a hole beside the stairs in any ready house', () => {
  let n = 0; for (const p of PRESET_HOUSES) { if (!p.d.stairs || p.d.fl < 2 || p.d.damage || p.d.plan) continue; const r = look(p.d), low = p.d.bod === 'stairs' ? 1 : 0; assert.deepEqual(r.bad, [], p.id); assert.equal(r.ramps, p.d.fl - 1 + low, p.id); assert.equal(r.doors, look({ ...p.d, stairs: false }).doors, p.id + ' keeps its walls'); if (r.doors) n++ } assert.ok(n > 30, 'houses with inner walls ' + n)
})
test('the same holds for houses of any width and any number of rooms', () => {
  const lost: string[] = []; for (let w = 256; w <= 1200; w += 16) for (const rooms of [1, 2, 3, 4]) { const r = look({ style: 'brick', w, l: 320, fl: 2, roof: 'none', use: 'empty', rooms, stairs: true, seed: 3 }); assert.deepEqual(r.bad, [], `${w} ${rooms}`); const free = look({ style: 'brick', w, l: 320, fl: 2, roof: 'none', use: 'empty', rooms, stairs: false, seed: 3 }); if (r.doors !== free.doors) lost.push(`${w}/${rooms}: ${free.doors / 2} -> ${r.doors / 2}`) }
  assert.ok(lost.every(q => +q.split('/')[0] < 720), lost.join(', ')) // only narrow houses give up a wall
})
