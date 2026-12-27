import test from 'node:test'
import assert from 'node:assert/strict'
import { Bsp } from '../src/core/bsp.ts'
import { floorOf, solidsOf, writeBsp } from '../src/core/base.ts'
import { athome, brushesIn, cutBox, cutsOf, facesIn, findPiece, lookOf, patchesIn, solidsAt } from '../src/core/cut.ts'
import { layOf } from '../src/core/fill.ts'
import type { Obj } from '../src/core/schema.ts'

type B6 = [number, number, number, number, number, number]
/** a tiny map of boxes in the format of the game: every box is a solid with six drawn sides; `terrain` ones collide by their triangles */
function world(boxes: { b: B6; sh: string; terrain?: boolean }[], detail = false): Bsp {
  const shs = [...new Set(boxes.map(x => x.sh))], L: number[][] = Array.from({ length: 33 }, () => []), buf = new ArrayBuffer(8), dv = new DataView(buf), u8 = (n: number) => Array.from(new Uint8Array(buf, 0, n)), F = (v: number) => { dv.setFloat32(0, v, true); return u8(4) }, I = (v: number) => { dv.setInt32(0, v, true); return u8(4) }, H = (v: number) => { dv.setUint16(0, v, true); return u8(2) }
  for (const s of shs) { const n = 'textures/' + s; L[0].push(...Array.from({ length: 64 }, (_, i) => n.charCodeAt(i) || 0), ...I(0x40a0), ...I(detail ? 0x8000001 : 1)) }
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; let nb = 0, ns = 0, vn = 0, ix = 0, pn = 0
  for (const { b, sh, terrain } of boxes) {
    const m = shs.indexOf(sh); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], b[k]); hi[k] = Math.max(hi[k], b[k + 3]) }
    const c = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]]), quads = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]
    if (terrain) { L[24].push(...H(m), ...H(1), ...H(8), ...H(6), ...I(L[25].length / 12), ...I(L[26].length / 2)); for (const p of c) L[25].push(...p.flatMap(F)); L[26].push(...[4, 6, 7, 4, 7, 5].flatMap(H)); L[23].push(...I(pn++)) }
    else { L[4].push(...H(6), ...H(m)); for (const v of [b[0], b[3], b[1], b[4], b[2], b[5]]) L[3].push(...F(v), ...I(m)); nb++ }
    L[6].push(...H(m), ...H(65535), ...I(vn), ...H(24), ...H(36), ...I(ix)); ns++
    quads.forEach((q, k) => { for (const i of q) L[7].push(...c[i].flatMap(F), ...F(0), ...F(0), ...F(0), ...F(0), ...F(0), ...F(0), ...F(1), 255, 255, 255, 255); L[8].push(...[0, 1, 2, 0, 2, 3].flatMap(j => H(k * 4 + j))) }); vn += 24; ix += 36
  }
  L[27].push(...lo.flatMap(F), ...hi.flatMap(F), ...[0, ns, 0, pn, 0, nb].flatMap(I)); L[28].push(...I(8), ...I(1), 1, 2, 4, 8, 16, 32, 64, 128); L[29].push(...Buffer.from('{\n"classname" "worldspawn"\n}\n\0'))
  let at = 8 + 33 * 8; const out = Buffer.alloc(at + L.reduce((s, l) => s + l.length + 4, 0)); out.write('IBSP', 0, 'latin1'); out.writeInt32LE(59, 4); L.forEach((l, i) => { at = (at + 3) & ~3; out.writeInt32LE(l.length, 8 + i * 8); out.writeInt32LE(at, 12 + i * 8); out.set(l, at); at += l.length }); return new Bsp(new Uint8Array(out))
}
const GRASS = 'normandy/ground/grass@a', BRICK = 'normandy/walls/brick@b', ROOF = 'normandy/roofs/wood@c'
/** two houses joined by a garden wall */
const village = () => world([{ b: [-2000, -2000, -16, 2000, 2000, 0], sh: GRASS }, ...[0, 900].flatMap(x => [{ b: [x, 0, 0, x + 16, 256, 160] as B6, sh: BRICK }, { b: [x + 240, 0, 0, x + 256, 256, 160] as B6, sh: BRICK }, { b: [x + 16, 0, 0, x + 240, 16, 160] as B6, sh: BRICK }, { b: [x + 16, 240, 0, x + 240, 256, 160] as B6, sh: BRICK }]), { b: [0, 0, 160, 256, 256, 176], sh: ROOF, terrain: true }, { b: [900, 0, 160, 1156, 256, 176], sh: ROOF }, { b: [260, 100, 0, 896, 116, 60], sh: BRICK }])
const obj = (b: B6, o: Partial<Obj> = {}, d = {}): Obj => { const c: [number, number, number] = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[2]]; return { id: 'c1', t: 'cut', name: '', p: [...c], yaw: 0, d: { c, sw: b[3] - b[0], sl: b[4] - b[1], sh: b[5] - b[2], ...d }, ...o } as Obj }
const drawn = (b: Bsp, m: number) => { let n = 0; for (let s = b.models[m].fs; s < b.models[m].fs + b.models[m].ns; s++) n += b.tris(s).length; return n }

test('a click finds one wall, or the whole house without the garden wall and the neighbour', () => {
  const b = village(); assert.deepEqual(findPiece(b, [0, 100, 50], false), [0, 0, 0, 16, 256, 160]); assert.deepEqual(findPiece(b, [0, 100, 50], true), [0, 0, 0, 256, 256, 176]); assert.deepEqual(findPiece(b, [900, 100, 50], true), [900, 0, 0, 1156, 256, 176])
  assert.equal(findPiece(b, [-1000, -1000, 0], true), null); assert.deepEqual(findPiece(b, [600, 100, 30], true), [260, 100, 0, 896, 116, 60])
})
test('a piece that is only chosen changes nothing; deleted, moved and copied ones do', () => {
  const o = obj([0, 0, 0, 256, 256, 176]); assert.ok(athome(o)); assert.deepEqual(cutsOf([o]), { out: [], put: [] })
  const gone = { ...o, d: { ...o.d, gone: true } }, moved = { ...o, id: 'c2', p: [600, 600, 0] as any, yaw: 90 }
  assert.equal(cutsOf([gone]).out.length, 1); assert.equal(cutsOf([gone]).put.length, 0); assert.equal(cutsOf([moved]).out.length, 1); assert.equal(cutsOf([moved]).put.length, 1)
  assert.equal(cutsOf([o, moved]).out.length, 0, 'the original is still chosen in its place, so the other one is a copy'); assert.equal(cutsOf([o, moved]).put.length, 1)
  assert.equal(cutsOf([o], () => true).put.length, 1, 'an event moves it: it has to be a part of its own'); assert.equal(cutsOf([{ ...moved, hidden: true }]).put.length, 0)
})
test('a moved house leaves the map file whole: its place is empty, all of it stands in the new part', () => {
  const b = village(), o = obj([0, 0, 0, 256, 256, 176], { p: [600, 700, 40], yaw: 90 }, { swap: { [ROOF]: BRICK, [BRICK]: 'normandy/walls/new' } }), box = cutBox(o.d), n = drawn(b, 0), w = new Bsp(writeBsp(b, b.ents, null, cutsOf([o])))
  assert.equal(facesIn(b, box).reduce((s, q) => s + q.k.length, 0), 60); assert.equal(w.models.length, 2); assert.equal(drawn(w, 0), n - 60); assert.equal(drawn(w, 1), 60)
  assert.equal(brushesIn(w, box).length, 4, 'the solids keep their place in the list'); const dead = w.shaders.lastIndexOf('common/nodraw'); assert.equal(w.v.getInt32(w.lump[0].off + dead * 72 + 68, true), 0)
  for (const i of brushesIn(b, box)) assert.equal(w.v.getUint16(w.lump[4].off + i * 4 + 2, true), dead, 'but nothing collides with them'); for (const i of patchesIn(b, box)) assert.equal(w.v.getUint16(w.lump[24].off + i * 16, true), dead)
  const M = w.models[1]; assert.equal(M.nb, 4); assert.deepEqual([...M.mins, ...M.maxs].map(Math.round), [-129, -129, -1, 129, 129, 177]); assert.deepEqual(w.sideBox(M.fb), [-128, -128, 0, -112, 128, 160])
  const names = new Set(Array.from({ length: M.ns }, (_, i) => w.shaders[w.soups[M.fs + i].sh])); assert.deepEqual([...names].sort(), [BRICK, 'normandy/walls/new'])
  assert.equal(w.v.getInt32(w.lump[27].off + 48 + 36, true), 1); const e = w.v.getInt32(w.lump[23].off + w.v.getInt32(w.lump[27].off + 48 + 32, true) * 4, true); assert.equal(w.v.getFloat32(w.lump[25].off + w.v.getInt32(w.lump[24].off + e * 16 + 8, true) * 12, true), -128)
  assert.ok(new Uint8Array(w.v.buffer, w.v.byteOffset + w.lump[28].off + 8, 8).every(x => x === 255), 'a wall that hid things is gone: everything may be seen')
  assert.equal(floorOf(b, cutsOf([o]).out).at(8, 100, 400), 0); assert.equal(solidsOf(b).length - solidsOf(b, cutsOf([o]).out).length, 4)
  const P = solidsAt(b, o)[0]; assert.ok(P.every(([v, d]) => v[0] * 600 + v[1] * (700 - 120) + v[2] * 100 - d < .01), 'turned by a quarter the left wall is the front one'); assert.equal(lookOf(b, box)[0].sh, BRICK)
})
test('copies share nothing with each other and the ground stays unless it is asked for', () => {
  const b = village(), a = obj([0, 0, 0, 256, 256, 176]), c = { ...a, id: 'c2', p: [0, 900, 0] as any }, d = { ...a, id: 'c3', p: [0, -900, 0] as any }, w = new Bsp(writeBsp(b, b.ents, null, cutsOf([a, c, d]))); assert.equal(w.models.length, 3); assert.equal(drawn(w, 0), drawn(b, 0)); assert.equal(drawn(w, 1), 60); assert.equal(drawn(w, 2), 60)
  const all = obj([-2000, -2000, -16, 2000, 2000, 400]); assert.ok(!lookOf(b, cutBox(all.d)).some(q => q.sh === GRASS)); assert.ok(lookOf(b, cutBox(all.d), true).some(q => q.sh === GRASS)); assert.equal(brushesIn(b, cutBox(all.d), true).length, brushesIn(b, cutBox(all.d)).length + 1)
})
test('ground is laid where a house stood over a hole, and nowhere else', () => {
  const G = (b: B6) => ({ b, sh: GRASS }), W = world([G([-800, -800, -16, 0, 800, 0]), G([256, -800, -16, 1000, 800, 0]), G([0, -800, -16, 256, 0, 0]), G([0, 256, -16, 256, 800, 0]), { b: [0, 0, -8, 256, 256, 160], sh: BRICK }, { b: [500, 0, 0, 700, 200, 160], sh: BRICK }]), hole = obj([0, 0, -8, 256, 256, 160], {}, { gone: true }), whole = obj([500, 0, 0, 700, 200, 160], {}, { gone: true })
  assert.equal(floorOf(W, []).at(128, 128), 160); const C = cutsOf([hole]).out, z = floorOf(W, C).at(128, 128)!; assert.ok(z > -2 && z < 1, String(z)); assert.equal(layOf(W, cutsOf([whole]).out)[0], null)
  const none = cutsOf([{ ...hole, d: { ...hole.d, fill: false } }]).out; assert.equal(layOf(W, none)[0], null)
  const out = new Bsp(writeBsp(W, W.ents, null, cutsOf([hole]))), M = out.models.at(-1)!; assert.equal(out.models.length, 2); assert.ok(M.ns > 0); assert.ok(out.ents.some(e => e.model === '*1' && e.classname === 'script_brushmodel'))
  for (let s = M.fs; s < M.fs + M.ns; s++) for (const t of out.tris(s)) { assert.ok(t.p.every(q => q[0] >= -40 && q[0] <= 300 && q[2] < 1)); assert.ok(Math.abs(t.n[2]) > .99) }
})
