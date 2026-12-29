import test from 'node:test'
import assert from 'node:assert/strict'
import { badNodes, dropFromText } from '../src/core/repair.ts'

const node = (cls: string, o: string, name = '') => `{\n"classname" "${cls}"\n"origin" "${o}"\n${name ? `"targetname" "${name}"\n` : ''}}`
test('the places a mission looks up by name stay, whatever the game says about their paths', () => {
  const t = [node('node_scripted', '100 0 500', 'jump'), node('node_scripted', '200 0 0'), node('node_pathnode', '300 0 0', 'exit_node'), node('node_pathnode', '400 0 0', 'auto12'), node('node_pathnode', '500 0 0'), node('node_pathnode', '600 0 0', 'fe_w1')].join('\n')
  const log = [100, 200, 300, 400, 500, 600].map(x => `WARNING: Pathnode (Path) at (${x} 0 ${x === 100 ? 500 : 0}) has no connections`).join('\n'), r = dropFromText(t, badNodes(log))
  assert.equal(r.n, 3); for (const s of ['"jump"', '200 0 0', 'exit_node']) assert.ok(r.text.includes(s), s)
})
test('of two points on one spot the one with a name stays', () => {
  const r = dropFromText([node('node_pathnode', '0 0 0'), node('node_pathnode', '0 0 1', 'exit_node')].join('\n'), badNodes('Duplicate linking nodes at 0 0 0'))
  assert.equal(r.n, 1); assert.ok(r.text.includes('exit_node'))
})
test('points that crowd one spot are thinned out by themselves', () => {
  const b = badNodes('WARNING: node at (2480 2138 518) overlaps more than 2 other nodes\nWARNING: node at (2460 2140 489) overlaps more than 2 other nodes')
  assert.equal(b.length, 2); assert.equal(dropFromText([node('node_pathnode', '2480 2138 610'), node('node_pathnode', '2460 2140 543'), node('node_pathnode', '2300 2140 543')].join('\n'), b).n, 2)
})
