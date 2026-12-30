import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { isOwn, offers, openSrc, ownFiles, ownName, packModel } from '../src/core/ownmodel.ts'
import { modelCat } from '../src/core/assets.ts'
import { parseXModel } from '../src/core/xmodel.ts'
import { Vfs, zip } from '../src/core/vfs.ts'
const F = (...v: number[]) => { const b = Buffer.alloc(v.length * 4); v.forEach((x, i) => b.writeFloatLE(x, i * 4)); return b }, S = (s: string) => Buffer.from(s + '\0', 'latin1'), H = (n: number) => { const b = Buffer.alloc(2); b.writeUInt16LE(n); return b }, I = (n: number) => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b }
/** the smallest file of a model: two levels of detail, one block that stops people */
const xm = (lods: [string, string[]][], v = 14) => Buffer.concat([H(v), F(-8, -8, 0, 8, 8, 16), ...[0, 1, 2].flatMap(i => [F(100), S(lods[i]?.[0] ?? '')]), I(0), I(1), I(2), Buffer.alloc(2 * 48 + 36, 7), ...lods.flatMap(l => [H(l[1].length), ...l[1].map(S)])])
const tmp = fs.mkdtempSync(path.join(process.env.TMP ?? os.tmpdir(), 'own')), put = (n: string, f: Record<string, Buffer | string>) => { const p = path.join(tmp, n); fs.writeFileSync(p, zip(Object.entries(f).map(([name, d]) => ({ name, data: Buffer.from(d as any) })))); return p }
const game = Vfs.of(put('game.pk3', { 'xmodel/crate': xm([['crate0', ['wood@crate.dds']]]), 'xmodelsurfs/crate0': 'mesh', 'skins/wood@crate.dds': 'old', 'skins/metal@pipe.dds': 'pipe' }))
const mine = put('mine.pk3', { 'xmodel/crate': xm([['crate0', ['wood@crate.dds', 'metal@pipe.dds']], ['crate1', ['wood@crate.dds']]]), 'xmodelsurfs/crate0': 'new mesh', 'xmodelsurfs/crate1': 'far mesh', 'xmodelparts/crate0': 'bones', 'skins/wood@crate.dds': 'new', 'skins/metal@pipe.dds': 'pipe',
  'xmodel/Bush': xm([['bush0', ['foliage_masked@bush.tga']]]), 'xmodelsurfs/bush0': 'b', 'skins/leaf.tga': 'leaf', 'scripts/mine.shader': '// x\nskins/foliage_masked@bush.tga\n{\n\tcull none\n\t{\n\t\tmap skins/leaf.tga\n\t\talphaFunc GE128\n\t}\n}\n', 'xmodel/cod2': xm([['a', []]], 20), 'xmodel/hollow': xm([['none', ['x.dds']]]) })
test('what a package offers: usable, already there, of another game, without a mesh', () => {
  const s = openSrc(mine), L = Object.fromEntries(offers(s, game).map(o => [o.n, o])); s.close(); assert.equal(L.crate.stock, false); assert.equal(L.crate.coll, true); assert.deepEqual(L.crate.lost, []); assert.deepEqual(L.bush.lost, []); assert.equal(L.cod2.bad, 'game'); assert.equal(L.hollow.bad, 'mesh'); assert.deepEqual(L.hollow.lost, ['x.dds'])
  const g = openSrc(path.join(tmp, 'game.pk3')); assert.equal(offers(g, game)[0].stock, true); g.close()
})
test('a model with the name of a stock one gets names of its own, what is the same stays', () => {
  const s = openSrc(mine), q = packModel(s, game, 'crate')!, again = packModel(s, game, 'crate')!; s.close(); assert.ok(isOwn(q.name)); assert.equal(ownName(q.name), 'crate'); assert.equal(q.name, again.name); assert.equal(modelCat(q.name), 'own')
  const v = Vfs.of(put(q.name + '.pk3', {})); v.close(); const f = path.join(tmp, q.name + '.pk3'); fs.writeFileSync(f, q.data); const z = Vfs.of(f), id = q.name.slice(4, 10), h = parseXModel(z.read('xmodel/' + q.name)!)
  assert.deepEqual(h.lods.map(l => l.name), [id + '_crate0', id + '_crate1']); assert.deepEqual(h.lods[0].skins, [`wood@${id}_crate.dds`, 'metal@pipe.dds']); assert.equal(h.collTris, 2); assert.equal(z.text(`xmodelsurfs/${id}_crate0`), 'new mesh'); assert.equal(z.text(`xmodelparts/${id}_crate0`), 'bones'); assert.equal(z.text(`skins/wood@${id}_crate.dds`), 'new'); assert.equal(z.has('skins/metal@pipe.dds'), false)
  game.add(f); assert.equal(ownFiles(`"xmodel/${q.name}" and "xmodel/${q.name}"`, game).length, 5); assert.equal(ownFiles('xmodel/crate', game).length, 0); z.close()
})
test('leaves keep the material that makes them see-through', () => {
  const s = openSrc(mine), q = packModel(s, game, 'bush')!; s.close(); const f = path.join(tmp, 'b.pk3'); fs.writeFileSync(f, q.data); const z = Vfs.of(f), id = q.name.slice(4, 10), t = z.text(`scripts/${q.name}.shader`)!; assert.ok(t.startsWith(`skins/foliage_masked@${id}_bush.tga`)); assert.ok(t.includes(`map skins/${id}_leaf.tga`)); assert.equal(z.text(`skins/${id}_leaf.tga`), 'leaf'); assert.equal(parseXModel(z.read('xmodel/' + q.name)!).lods[0].skins[0], `foliage_masked@${id}_bush.tga`); z.close()
})
test('a folder with loose files, also when its xmodel folder is chosen', () => {
  const d = path.join(tmp, 'Loose'); for (const [n, b] of Object.entries({ 'xmodel/pot': xm([['pot0', []]]), 'xmodelsurfs/pot0': 'm' })) { fs.mkdirSync(path.dirname(path.join(d, n)), { recursive: true }); fs.writeFileSync(path.join(d, n), b as any) }
  for (const at of [d, path.join(d, 'xmodel')]) { const s = openSrc(at); assert.deepEqual(offers(s, game).map(o => o.n), ['pot']); s.close() }
})
test.after(() => { game.close(); fs.rmSync(tmp, { recursive: true, force: true }) })
