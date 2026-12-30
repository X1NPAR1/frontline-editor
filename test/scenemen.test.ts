import test from 'node:test'
import assert from 'node:assert/strict'
import { newObj, newProject } from '../src/core/defaults.ts'
import { tagsOf } from '../src/core/schema.ts'
import type { Start } from '../src/core/scenes.ts'
import { expand } from '../src/core/extra.ts'
import { HANGS, LIES, SCN, roleAi, stageOf } from '../src/core/scenes.ts'

test('a living scene is played by the man who was chosen, also by one of the other side', () => {
  const p = newProject('x'), us = 'ally_airborne_garand'
  for (const scn of ['attention', 'stroll', 'mortar']) { p.objs.push(newObj(p, 'live', [0, 0, 0], 0, { scn, ai: us })) }
  const men = expand(p).objs.filter(o => o.t === 'soldier'); assert.equal(men.length, 4); for (const m of men) assert.equal(m.d.ai, us)
  for (const S of SCN) for (const r of S.roles) { assert.equal(roleAi(S, r.ai, ''), r.ai); assert.equal(roleAi(S, r.ai, r.ai), r.ai) }
})
test('the men of a scene carry its tags, its health and its name', () => { const p = newProject('x'); p.objs.push(newObj(p, 'live', [0, 0, 0], 0, { scn: 'chess', group: 'kamp, gece', hp: 40, uname: 'Hans' })); const m = expand(p).objs.filter(o => o.t === 'soldier'); assert.equal(m.length, 2); for (const o of m) { assert.ok(tagsOf(o.d).includes('kamp') && tagsOf(o.d).includes('gece') && tagsOf(o.d).includes(p.objs.at(-1)!.id)); assert.equal(o.d.hp, 40); assert.equal(o.d.uname, 'Hans') } })
test('one man stands on the chosen place and looks along the arrow, several stand around it', () => {
  const at = (w: { p: number[]; yaw: number }, s: Start) => { const f = w.yaw * Math.PI / 180; return [w.p[0] + s.p[0] * Math.cos(f) - s.p[1] * Math.sin(f), w.p[1] + s.p[0] * Math.sin(f) + s.p[1] * Math.cos(f), w.p[2] + s.p[2]] }
  const a: Start = { p: [83, 28, 0], yaw: 180 }, b: Start = { p: [-60, -20, -480], yaw: -113 }, near = (x: number[], y: number[]) => x.forEach((v, i) => assert.ok(Math.abs(v - y[i]) < .01, x + ' / ' + y))
  near(at(stageOf(['a'], [a]), a), [0, 0, 0]); assert.equal(stageOf(['a'], [a]).yaw + a.yaw, 0); near(at(stageOf(['a'], [b], true), b), [0, 0, HANGS])
  const w = stageOf(['a', 'b'], [a, b]), A = at(w, a), B = at(w, b); near([A[0] + B[0], A[1] + B[1]], [0, 0]); assert.deepEqual(stageOf(['a'], [a], false, true).p, [0, 0, 0]); assert.deepEqual(stageOf([LIES], [a]).p, [0, 0, 0])
})
