/** Things that stand in a house or hang on it go up and down with its floor when it is put on legs. */
import { liftOf } from './legs.ts'
import type { Obj, Vec } from './schema.ts'
import { houseRects } from './world.ts'
const SELF = new Set(['house', 'building', 'part', 'cut', 'road', 'wall', 'river', 'edge', 'mount', 'trench', 'bridge', 'plants', 'zone', 'battle', 'siege', 'alarm', 'coverzone'])
export function carryLift(was: Obj[], now: Obj[]): Obj[] {
  if (was === now) return now; const old = new Map(was.map(o => [o.id, o])), up: { o: Obj; by: number; from: number }[] = []
  for (const o of now) if (o.t === 'house') { const q = old.get(o.id); if (!q || q === o || q.d.legs === o.d.legs && q.d.legh === o.d.legh && q.d.bod === o.d.bod && q.d.sink === o.d.sink && q.d.style === o.d.style) continue; const by = liftOf(o) - liftOf(q); if (by) up.push({ o, by, from: liftOf(q) }) }
  if (!up.length) return now
  return now.map(o => {
    if (SELF.has(o.t) || old.get(o.id) !== o) return o
    for (const u of up) {
      const h = u.o; let mine = o.d.host === h.id
      if (!mine && !o.d.host) { const f = -h.yaw * Math.PI / 180, dx = o.p[0] - h.p[0], dy = o.p[1] - h.p[1], x = dx * Math.cos(f) - dy * Math.sin(f), y = dx * Math.sin(f) + dy * Math.cos(f); mine = o.p[2] - h.p[2] > u.from - 16 && houseRects(h).some(r => x > r[0] && x < r[2] && y > r[1] && y < r[3]) }
      if (mine) return { ...o, p: [o.p[0], o.p[1], Math.round((o.p[2] + u.by) * 100) / 100] as Vec }
    }
    return o
  })
}
