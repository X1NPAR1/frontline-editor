import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { ACTS } from '../src/core/blocks.ts'
import { PRESS } from '../src/core/schema.ts'
import { Brush } from '../src/core/mapfile.ts'
import { PANES, dress } from '../src/core/windows.ts'
const gsc = fs.readFileSync(new URL('../game/_fe.gsc', import.meta.url), 'latin1')
test('the way to a place can be chosen, in the order itself and in a new job', () => { const F = (t: string) => ACTS[t].f.find(f => f.k === 'press')!; assert.equal(F('garrison').def, 'push'); assert.equal(F('garrison').opts!.length, PRESS.length); assert.ok(F('newjob').show!({ how: 'post' })); assert.ok(!F('newjob').show!({ how: 'follow' })) })
test('the game knows every way but the usual one', () => { for (const [k] of PRESS) if (k !== 'push') assert.ok(gsc.includes(`== "${k}"`), k) })
test('nobody sees through the picture of a window', () => { for (const q of PANES) { const l = dress({ key: 'x', p: [0, 0, 0], yaw: 0, w: 48, h: 72, hole: 12 }, { pane: q.id }) as Brush[]; assert.ok(l.some(b => b.faces.every((f: { sh: string }) => !/\/glass@/.test(f.sh))), q.id) } })
