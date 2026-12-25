import test from 'node:test'
import assert from 'node:assert/strict'
import { entities, readEnts, writeEnts } from '../src/core/entlump.ts'
import { box } from '../src/core/mapfile.ts'
import type { Ent } from '../src/core/mapfile.ts'
import { buildKeys, swapEnts } from '../src/core/swap.ts'
const b = () => box(0, 0, 0, 64, 64, 64, 'common/caulk'), pt = (classname: string, k = {}): Ent => ({ k: { classname, origin: '1 2 3', ...k }, prims: [] })
const map = (): Ent[] => [{ k: { classname: 'worldspawn' }, prims: [b()] }, { k: { classname: 'script_brushmodel', targetname: 'kapi' }, prims: [b()] }, pt('misc_model', { model: 'xmodel/crate' }), pt('light'), pt('node_pathnode'), pt('node_pathnode', { origin: '9 9 9' }), pt('actor_axis')]
/** what the tools make of it: the light is gone, the model is lit, one path point was dropped */
const built = () => { const h = Buffer.alloc(8 + 33 * 8); h.writeInt32LE(h.length, 8 + 29 * 8 + 4); return writeEnts(h, ['{\n"classname" "worldspawn"\n}', '{\n"classname" "script_brushmodel"\n"targetname" "kapi"\n"model" "*1"\n"origin" "5 5 5"\n}', '{\n"classname" "misc_model"\n"model" "xmodel/crate"\n"lightingPrecalc" "1"\n}', '{\n"classname" "node_pathnode"\n"origin" "1 2 3"\n}', '{\n"classname" "actor_axis"\n}'].join('\n') + '\n') }
test('soldiers, names and triggers change without a new build, walls and models do not', () => {
  const k = buildKeys(map(), ''), m = (f: (e: Ent[]) => void) => { const e = map(); f(e); return buildKeys(e, '') }
  assert.deepEqual(m(e => e.push(pt('actor_axis'))), k); assert.deepEqual(m(e => { e[1].k.targetname = 'x' }), k); assert.notEqual(m(e => { e[2].k.origin = '0 0 0' }).geo, k.geo); assert.notEqual(m(e => { e[0].prims.push(b()) }).geo, k.geo); assert.notEqual(m(e => { e.push({ k: { classname: 'trigger_multiple' }, prims: [b()] }) }).geo, k.geo)
  const n = m(e => e.push(pt('node_pathnode', { origin: '7 7 7' }))); assert.equal(n.geo, k.geo); assert.notEqual(n.nodes, k.nodes)
})
test('the finished map keeps its light and models and gets the new points', () => {
  const e = map(); e[1].k.targetname = 'yeni'; e.push(pt('actor_allies')); const t = readEnts(swapEnts(built(), e, false)!), L = entities(t); assert.equal(L.length, 6); assert.match(t, /lightingPrecalc/); assert.match(t, /yeni/); assert.doesNotMatch(t, /kapi/); assert.match(t, /"model" "\*1"/); assert.match(t, /"origin" "5 5 5"/); assert.equal(L.filter(q => /node_/.test(q)).length, 1)
  assert.equal(entities(readEnts(swapEnts(built(), e, true)!)).filter(q => /node_/.test(q)).length, 2); e.splice(1, 1); assert.equal(swapEnts(built(), e, false), null)
})
