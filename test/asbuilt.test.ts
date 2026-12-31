import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { isReady, makeReady, readyKey, stampDir } from '../src/core/asbuilt.ts'

const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'fe_built_'))
test('a map that did not change plays again, one that changed is built', () => {
  const d = dir(), f = path.join(d, 'a.bsp'); fs.writeFileSync(f, 'x'); const p = { map: 'a', objs: [{ id: 'o1', x: 1 }], covers: ['p'] }, k = readyKey(p, ['', '1']), r = makeReady(k, 'fast', [f])
  assert.ok(isReady(r, readyKey(structuredClone(p), ['', '1']), 'fast'))
  assert.ok(isReady(r, readyKey({ ...p, covers: ['another'] }, ['', '1']), 'fast'), 'the cover picture is not part of the map')
  assert.ok(!isReady(r, readyKey({ ...p, objs: [{ id: 'o1', x: 2 }] }, ['', '1']), 'fast'))
  assert.ok(!isReady(r, readyKey(p, ['o1', '1']), 'fast'), 'another place to start'); assert.ok(!isReady(r, readyKey(p, ['', '2']), 'fast'), 'another program')
  assert.ok(!isReady(undefined, k, 'fast')); fs.rmSync(d, { recursive: true })
})
test('final quality serves a quick play, a draft never serves final quality', () => { assert.ok(isReady(makeReady('k', 'full', []), 'k', 'fast')); assert.ok(isReady(makeReady('k', 'full', []), 'k', 'full')); assert.ok(!isReady(makeReady('k', 'fast', []), 'k', 'full')) })
test('a file of the map that is gone or was written over means a build', () => {
  const d = dir(), f = path.join(d, 'a.bsp'); fs.writeFileSync(f, 'x'); const r = makeReady('k', 'fast', [f]); fs.writeFileSync(f, 'xy'); assert.ok(!isReady(r, 'k', 'fast')); fs.rmSync(f); assert.ok(!isReady(r, 'k', 'fast'))
  assert.ok(!isReady(makeReady('k', 'fast', [f]), 'k', 'fast'), 'a file that was never there'); fs.rmSync(d, { recursive: true })
})
test('an exchanged sound counts as a change', () => { const d = dir(); fs.mkdirSync(path.join(d, 'in')); const f = path.join(d, 'in', 's.wav'); fs.writeFileSync(f, '1'); const a = stampDir(d); assert.equal(stampDir(d), a); fs.writeFileSync(f, '12'); assert.notEqual(stampDir(d), a); fs.rmSync(d, { recursive: true }) })
