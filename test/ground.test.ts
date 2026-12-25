import assert from 'node:assert/strict'
import { test } from 'node:test'
import { newObj, newProject } from '../src/core/defaults.ts'
import { buildHouse } from '../src/core/house.ts'
import { Ground, houseRects } from '../src/core/world.ts'
import { PRESET_HOUSES } from '../src/core/presets.ts'

const slope = () => { const p = newProject(), T = p.terrain; for (let j = 0; j < T.n; j++) for (let i = 0; i < T.n; i++) T.h[j * T.n + i] = i * T.cell * .22 + j * T.cell * .1; return p }
test('on a slope no grass comes through the floor, not in the extension and not beside a second house', () => {
  for (const yaw of [0, 30, 90]) for (const id of ['us_farm', 'de_farm', 'us_manor', 'ru_pavlov']) {
    const d = PRESET_HOUSES.find(h => h.id === id)!.d, p = slope(), a = newObj(p, 'house', [0, 0, 0], yaw, d), b = newObj(p, 'house', [0, d.l + 420, 0], yaw, { w: 416, l: 320 }), f = yaw * Math.PI / 180; b.p = [-Math.sin(f) * (d.l + 420), Math.cos(f) * (d.l + 420), 0]; p.objs.push(a, b); const g = new Ground(p)
    for (const o of [a, b]) { const z = g.at(o.p[0], o.p[1]), c = Math.cos(f), s = Math.sin(f); for (const [x0, y0, x1, y1] of houseRects(o)) for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) { const u = x0 + (x1 - x0) * i / 12, v = y0 + (y1 - y0) * j / 12, h = g.at(o.p[0] + u * c - v * s, o.p[1] + u * s + v * c); assert.ok(h < z + 5, `${id} ${yaw} ${o === a ? 'first' : 'second'}: ground ${(h - z).toFixed(1)} over the base at ${u.toFixed(0)} ${v.toFixed(0)}`); assert.ok(h > z - 34, `${id} ${yaw}: hangs in the air`) } }
  }
})
test('door leaves close the whole doorway', () => {
  const o = newObj(newProject(), 'house', [0, 0, 0], 0, { w: 640, l: 448, fl: 2, rooms: 2, stairs: true, dset: { 'i-0-0': { kind: 'open' }, 'i-1-1': { kind: 'open' } } }), h = buildHouse(o, false), B = h.prims.map(b => { const v = b.verts(); return [0, 1, 2].flatMap(k => [Math.min(...v.map(q => q[k])), Math.max(...v.map(q => q[k]))]) }); assert.ok(h.doors.length >= 3)
  for (const d of h.doors) { const v = d.prims[0].verts(), E = [0, 1, 2].map(k => [Math.min(...v.map(q => q[k])), Math.max(...v.map(q => q[k]))]), wide = E[0][1] - E[0][0] > E[1][1] - E[1][0] ? 0 : 1, mid = E.map(e => (e[0] + e[1]) / 2)
    for (const [k, i] of [[wide, 0], [wide, 1], [2, 1]]) { const p = [...mid]; p[k] = E[k][i]; assert.ok(B.some(b => [0, 1, 2].every(q => p[q] >= b[q * 2] - .001 && p[q] <= b[q * 2 + 1] + .001)), `${d.key}: gap at side ${k}/${i}`) } }
})
