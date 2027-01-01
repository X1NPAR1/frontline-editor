/** The stone base under a house that stands at the edge of a pit: without it one would look under the floor. */
import { bareSides } from './earth.ts'
import { kit } from './house.ts'
import { box, Xf } from './mapfile.ts'
import type { Brush, Sides } from './mapfile.ts'
import type { Obj } from './schema.ts'
import type { Footprint, Ground } from './world.ts'

export function footings(objs: Obj[], g: Ground, foot?: Footprint): Brush[] {
  return bareSides(objs, g, foot).map(({ q, b, z, low }) => { const sh = kit(q.o.t === 'house' ? q.o.d.style : 'stone').base, m = { side: sh, top: sh, bottom: 'common/caulk' } as Sides, r = box(b[0], b[1], Math.round(low - z) - 16, b[2], b[3], 2, m).moved(new Xf(q.o.yaw, [q.o.p[0], q.o.p[1], z])); r.detail = true; return r })
}
