import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from '../src/core/compile.ts'
import type { Assets } from '../src/core/compile.ts'
import { READYMAPS } from '../src/core/readymaps.ts'
// every second texture is a picture without a shader, as in the game
const A: Assets = { model: () => ({ mins: [-20, -20, 0], maxs: [20, 20, 40], coll: true }), alias: (n: string) => [n + ',,x.wav'], building: () => null, size: () => [256, 256], hasAnim: () => true, hull: () => [-30, -30, 30, 30], character: () => 'x', body: (sh: string) => sh.includes('@') ? null : '{\n}', twin: (sh: string) => sh.includes('@') ? `textures/${sh}.dds` : null } as any
for (const m of READYMAPS.filter(q => /kanal|kasaba|meydan|sehir|liman/.test(q.id))) test(`${m.id}: every copy of a texture the map asks for comes along, and no two share a name`, () => {
  const b = build(m.make(false).p, A), asked = new Set(b.map.match(/fe\/\S+_g\d+\b|fe\/far_\S+/g) ?? []); assert.ok(asked.size > 0)
  for (const n of asked) assert.ok(n in b.again || n in b.twins, n); for (const n of Object.keys(b.twins)) assert.ok(!(n in b.again), n)
})
