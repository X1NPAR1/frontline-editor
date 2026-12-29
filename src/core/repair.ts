/** Takes path nodes the game complained about out of a finished .bsp, so nobody has to look for them by hand. */
import fs from 'node:fs'
const NUM = '(-?\\d+(?:\\.\\d+)?)', AT = new RegExp(`Pathnode \\(([\\w ]+)\\) at \\(${NUM} ${NUM} ${NUM}\\) (is in solid|has no connections)`, 'g'), DUP = new RegExp(`Duplicate linking nodes at ${NUM} ${NUM} ${NUM}`, 'g')
/** three points on one spot: the game does not start such a map */
const CROWD = new RegExp(`node at \\(${NUM} ${NUM} ${NUM}\\) overlaps more than`, 'g')
export interface Bad { x: number; y: number; z: number; dup: boolean }
export function badNodes(log: string, solid = true): Bad[] {
  const o: Bad[] = [], s = new Set<string>(), add = (b: Bad) => { const k = `${Math.round(b.x)} ${Math.round(b.y)} ${Math.round(b.z / 8)} ${b.dup}`; if (!s.has(k)) { s.add(k); o.push(b) } }
  for (const m of log.matchAll(AT)) if (solid || m[5] !== 'is in solid') add({ x: +m[2], y: +m[3], z: +m[4], dup: false }); for (const m of log.matchAll(CROWD)) add({ x: +m[1], y: +m[2], z: +m[3], dup: false }); for (const m of log.matchAll(DUP)) add({ x: +m[1], y: +m[2], z: +m[3], dup: true }); return o
}
/** returns how many nodes were taken out */
export function dropFromText(t: string, bad: Bad[]): { text: string; n: number } {
  const E = t.match(/\{[^{}]*\}/g) ?? [], key = (e: string, k: string) => e.match(new RegExp(`"${k}"\\s+"([^"]*)"`, 'i'))?.[1], kill = new Set<number>(), node = E.map(e => /"classname"\s+"node_/i.test(e) ? key(e, 'origin')?.split(/\s+/).map(Number) : undefined)
  // the place of a scene never has a way to it, and the script of a mission looks up its own points by name: without them it stops
  const held = E.map((e, i) => { if (!node[i]) return false; const n = key(e, 'targetname'); return /"classname"\s+"node_scripted/i.test(e) || !!n && !/^(auto\d+$|fe_)/i.test(n) && !/node_negotiation/i.test(e) })
  for (const b of bad) { const l = node.flatMap((o, i) => o && !kill.has(i) && Math.abs(o[0] - b.x) < 2 && Math.abs(o[1] - b.y) < 2 && o[2] - b.z > -40 && o[2] - b.z < 200 ? [[i, Math.abs(o[2] - b.z)]] : []).sort((x, y) => x[1] - y[1]); const same = l.slice(1).filter(q => Math.abs(node[q[0]]![2] - node[l[0][0]]![2]) < 48); /* with two of one height the one a storey higher stays; without them it is the higher one that has fallen */ const go = (b.dup ? same.length ? same : l.slice(1, 2) : l.slice(0, 1)), free = go.filter(q => !held[q[0]]); if (b.dup && free.length < go.length) l.filter(q => !held[q[0]] && !free.includes(q)).slice(0, go.length - free.length).forEach(q => free.push(q)); free.forEach(q => kill.add(q[0])) }
  // a jump needs both of its ends
  for (const i of [...kill]) { if (!/node_negotiation/i.test(E[i])) continue; const a = key(E[i], 'target'), b = key(E[i], 'targetname'); E.forEach((e, j) => { if (/node_negotiation/i.test(e) && (a && key(e, 'targetname') === a || b && key(e, 'target') === b)) kill.add(j) }) }
  return { text: E.filter((_, i) => !kill.has(i)).join('\n') + '\n', n: kill.size }
}
export function dropNodes(file: string, bad: Bad[]): number {
  if (!bad.length) return 0; const b = fs.readFileSync(file), len = b.readInt32LE(8 + 29 * 8), off = b.readInt32LE(12 + 29 * 8), r = dropFromText(b.subarray(off, off + len).toString('latin1').replace(/\0+$/, ''), bad); if (!r.n) return 0
  const t = Buffer.concat([Buffer.from(r.text, 'latin1'), Buffer.from([0])])
  // the new text is never longer than the old one, so it fits in place
  if (t.length > len) throw new Error('entity text grew'); t.copy(b, off); b.fill(0, off + t.length, off + len); b.writeInt32LE(t.length, 8 + 29 * 8); fs.writeFileSync(file, b); return r.n
}
