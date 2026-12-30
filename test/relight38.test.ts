import test from 'node:test'
import assert from 'node:assert/strict'
import { lightOf, relitEnts, relitOf } from '../src/core/lightset.ts'
import { mixLight } from '../src/core/relight.ts'
import { lumDds, lumModel, lumSkin } from '../src/core/tint.ts'
const W = { classname: 'worldspawn', sunlight: '2', sundirection: '-24 230 0', suncolor: '1 .73 .42', ambient: '.06', _color: '1 .5 .4', sundiffusecolor: '.75 .84 1' }, E = [W, { classname: 'light', light: '400', origin: '0 0 0' }, { classname: 'misc_model', origin: '5 5 5' }] as any[]
test('a map nobody touched keeps its light', () => { assert.equal(relitOf(undefined), null); assert.equal(relitOf({ sun: 1, amb: 1, lamps: 1, bright: 1, suncolor: 'x', junk: 4 }), null); assert.equal(relitEnts(E as any, null), E); const o = new Uint8Array([0, 5, 200, 255]), a = new Uint8Array([3, 9, 80, 1]); assert.deepEqual(mixLight(o, a, a.slice()), o) })
test('the sun, the shadows and the lamps change one by one', () => {
  const r = relitEnts(E as any, relitOf({ sun: .5, sunyaw: 90, lamps: 2, suncolor: '#ff0000' })); assert.equal(r[0].sunlight, '1'); assert.equal(r[0].sundirection, '-24 90 0'); assert.equal(r[0].suncolor, '1 0 0'); assert.equal(r[0].ambient, '.06'); assert.equal(r[1].light, '800'); assert.equal(E[1].light, '400')
  const b = relitEnts(E as any, relitOf({ bright: 2, sunpitch: 60 })); assert.equal(b[0].sunlight, '4'); assert.equal(b[0].ambient, '0.12'); assert.equal(b[0].sundirection, '-60 230 0'); assert.equal(b[1].light, '800')
})
test('the settings begin with what the map has', () => { const l = lightOf(W as any); assert.deepEqual([l.sunyaw, l.sunpitch, l.suncolor], [230, 24, '#ffba6b']); assert.equal(lightOf({ sundirection: '336 13 0', suncolor: '100 105 105' }).sunpitch, 24); assert.equal(lightOf({ suncolor: '100 105 105' }).suncolor, '#646969') })
test('darker goes in proportion, brighter is added, nothing runs over', () => { const m = mixLight(new Uint8Array([100, 100, 250, 0]), new Uint8Array([99, 10, 10, 0]), new Uint8Array([49, 60, 60, 20])); assert.deepEqual([...m], [50, 150, 255, 20]) })
test('deep shadows of the tool become the shadows of the map', () => { const a = new Uint8Array(6000), o = new Uint8Array(6000), b = new Uint8Array(6000).fill(8); for (let i = 0; i < 6000; i++) { const s = i < 3000; a[i] = s ? 8 : 100; o[i] = s ? 30 : 120 } const m = mixLight(o, a, b); assert.equal(m[0], 30); assert.ok(m[5999] >= 28 && m[5999] <= 33, String(m[5999])) })
test('a picture in another light keeps its holes and its order', () => {
  const d = Buffer.alloc(128 + 16); d.write('DDS '); d.write('DXT1', 84); d.writeUInt16LE(0xffff, 128); d.writeUInt16LE(0xf800, 130); d.writeUInt32LE(0xe4e4e4e4, 132); d.writeUInt16LE(0x0010, 136); d.writeUInt16LE(0xffff, 138); d.writeUInt32LE(0xffffffff, 140)
  const h = Buffer.from(lumDds(d, [.5, .5, .5])!); assert.ok(h.readUInt16LE(128) > h.readUInt16LE(130)); assert.ok(h.readUInt16LE(136) <= h.readUInt16LE(138)); assert.equal(h.readUInt32LE(140), 0xffffffff); assert.equal(h.readUInt16LE(128) >> 11, 16)
  const z = Buffer.from(lumDds(d, [0, 0, 0])!); assert.equal(z.readUInt32LE(132), 0); assert.equal(z.readUInt32LE(140), 0xffffffff)
  assert.equal(lumSkin('metal@car.dds', [1, .5, 2]), 'metal@fe_l5028a0_car.dds'); assert.equal(lumModel('xmodel/car', [1, .5, 2]), 'xmodel/fe_l5028a0_car')
})
