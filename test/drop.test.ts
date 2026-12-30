/** jumping down: the landing lies on the ground, however high the ledge is; and men at a post wake up */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import { newObj, newProject } from '../src/core/defaults.ts'
import { CLIMBS } from '../src/core/extra.ts'
import { Ground, climbDrop } from '../src/core/world.ts'
const drop = (z: number, how: string, hill = 0) => { const p = newProject('d'); if (hill) p.terrain.h = p.terrain.h.map((_, i) => i % p.terrain.n < p.terrain.n / 2 ? hill : 0); const o = newObj(p, 'climb', [hill ? -8 : 0, 0, z], 0, { how }), g = new Ground(p, () => null), c = CLIMBS[how]; return Math.round(climbDrop(o, g, c.fwd, c.dz)) }
test('the landing is the ground, not the way the jump of the game goes', () => { for (const z of [44, 96, 128, 190]) for (const how of ['jump_down_56', 'jump_down_96']) assert.equal(drop(z, how), -z) })
test('with nothing lower in front of him the old length stays', () => { assert.equal(drop(0, 'jump_down_96'), -96); assert.equal(drop(700, 'jump_down_56'), -56) })
test('looking for the ground leaves the floor that is searched as it was', () => { const p = newProject('d'), g = new Ground(p, () => null), was = g.ref; climbDrop(newObj(p, 'climb', [0, 0, 90], 0, { how: 'jump_down_96' }), g, 56, -96); assert.equal(g.ref, was) })
const gsc = fs.readFileSync(new URL('../game/_fe.gsc', import.meta.url), 'latin1').replace(/\r/g, ''), body = (n: string) => { const m = gsc.match(new RegExp(`^${n} \\([^)]*\\)\\n\\{[\\s\\S]*?^\\}`, 'm')); return m ? m[0] : gsc.match(new RegExp(`^${n}\\(\\)\\n\\{[\\s\\S]*?^\\}`, 'm'))![0] }
test('a new order ends the step aside, or he would stand upright for ever', () => { assert.match(body('newtask'), /post_level/); assert.match(body('post_hold'), /thread post_awake/); assert.match(body('post_awake'), /endon \("fe_newtask"\)/) })
