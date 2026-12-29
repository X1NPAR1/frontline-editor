import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { MEND, mend } from '../src/core/mend.ts'
import { Vfs, zip } from '../src/core/vfs.ts'

const N = 'animscripts/grenade_return_throw.gsc', pk = (t: string) => zip([{ name: N, data: Buffer.from(t) }])
test('a broken soldier script of an old change is put right, the file itself stays', () => {
  const g = fs.mkdtempSync(path.join(os.tmpdir(), 'mend')), M = path.join(g, 'Main'); fs.mkdirSync(M)
  try {
    fs.writeFileSync(path.join(M, 'pak5.pk3'), pk('main()\n{\n self throwGrenade();\n}\n')); assert.deepEqual(mend(g), []); assert.equal(fs.existsSync(path.join(M, MEND)), false)
    const old = pk('main()\n{\n // self throwGrenade();\n}\n'); fs.writeFileSync(path.join(M, 'pakz.pk3'), old)
    for (let i = 0; i < 2; i++) { assert.deepEqual(mend(g), [N]); const v = new Vfs(g); assert.match(v.text(N)!, /^\s*self throwGrenade/m); v.close() }
    assert.ok(fs.readFileSync(path.join(M, 'pakz.pk3')).equals(old))
    // the old change is gone: nothing is left behind
    fs.rmSync(path.join(M, 'pakz.pk3')); assert.deepEqual(mend(g), []); assert.equal(fs.existsSync(path.join(M, MEND)), false)
    // a folder of a mod of its own
    fs.mkdirSync(path.join(g, 'benim')); fs.writeFileSync(path.join(g, 'benim', 'x.pk3'), old); assert.deepEqual(mend(g, 'benim'), [N]); assert.ok(fs.existsSync(path.join(g, 'benim', MEND)))
  } finally { fs.rmSync(g, { recursive: true, force: true }) }
})
