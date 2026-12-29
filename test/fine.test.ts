import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { FINES, fineCode, tuneCall, tuneSay } from '../src/core/fine.ts'
import { KINDS, defaults } from '../src/core/schema.ts'
import { easyFields } from '../src/core/easy.ts'
import { ACTS } from '../src/core/blocks.ts'
test('nothing chosen, nothing written', () => { assert.deepEqual(fineCode(defaults(KINDS.soldier.fields)), []); assert.deepEqual(fineCode(defaults(KINDS.relief.fields)), []) })
test('values reach the script in its own words', () => {
  const l = fineCode({ ai: 'axis_x', f_rate: 80, f_bias: '-5000', f_supp: 0, f_die: 'spin', f_comp: '0', f_fav: 'gone' }, i => i === 'here').join('\n')
  assert.match(l, /tv\[\d\] = 0\.8;/); assert.match(l, /\(0 - 5000\)/); assert.match(l, /"supp";\n\tu\.tv\[\d\] = 0;/); assert.match(l, /"spin"/); assert.doesNotMatch(l, /comp|fav/)
})
test('on the minimap: only for friends, his own answer', () => { assert.match(fineCode({ ai: 'ally_x', f_comp: '1' }).join('\n'), /"comp";\n\tu\.tv\[0\] = 1;/); assert.match(fineCode({ ai: 'ally_x', f_comp: '0' }).join('\n'), /= 0;/); assert.deepEqual(fineCode({ ai: 'axis_x', f_comp: '1' }), []); assert.ok(easyFields('soldier', { ai: 'ally_x' }).fs.some(f => f.k === 'f_comp')); assert.ok(!easyFields('soldier', { ai: 'axis_x' }).fs.some(f => f.k === 'f_comp')) })
test('difficulty', () => { assert.deepEqual(fineCode({ hp: 100, acc: 20, count: 4, s_hp: [50, null, null, 300], s_acc: [null, null, null, 60], s_n: [2, 3, null, null] }), ['\tu.hp = maps\\_fe::by_skill (50, 100, 100, 300);', '\tu.acc = maps\\_fe::by_skill (0.2, 0.2, 0.2, 0.6);', '\tu.most = maps\\_fe::by_skill (2, 3, 4, 4);']); assert.deepEqual(fineCode({ s_hp: [null, null, null, null] }), []) })
test('the action', () => { assert.equal(tuneCall({ what: 'f_walk', f_walk: 9999 }, '"o1"'), 'maps\\_fe::a_tune ("o1", "walk", 9999)'); assert.equal(tuneCall({ what: 'f_supp', f_supp: null }, '"o1"'), 'maps\\_fe::a_tune ("o1", "supp", undefined)'); for (const q of FINES) { assert.ok(tuneSay({ what: q.k }).every(x => x.includes(`{${q.k}}`))); assert.equal(ACTS.tune.f.filter(f => f.k === q.k).length, 1) } })
test('the runtime knows every one', () => { const s = fs.readFileSync(new URL('../game/_fe.gsc', import.meta.url), 'latin1'); for (const q of FINES) assert.ok(s.includes(`"${q.key}"`), q.key) })
