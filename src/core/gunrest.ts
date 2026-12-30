/** A machine gun on its bipod rests on something: sandbags, a wall, the sill of a window. Height, place and mount follow from that. */
import { linePts } from './world.ts'
import { distToLine } from './world.ts'
import { LINES } from './schema.ts'
import type { Obj } from './schema.ts'
type XY = [number, number]
export type Mount = 'stand' | 'duck' | 'prone'
/** how the gunner stands, by the height of the feet of the gun above his floor. In the original missions 19 to 43 is for a standing man */
export const mountFor = (up: number): Mount => up >= 26 ? 'stand' : up >= 12 ? 'duck' : 'prone'
/** higher than this nobody reaches the gun */
export const REACH = 60
/** a wall a gun can lie on, how far a place is from it, the nearest point on its middle and the direction across it */
export function wallRest(o: Obj, x: number, y: number, yaw: number): { d: number; p: XY; yaw: number } | null {
  const L = LINES[o.d.line]; if (o.t !== 'wall' || o.hidden || o.d.fill || !L || L.net || !(L.group === 'wall' || o.d.line === 'sandbag' || o.d.line === 'barricade')) return null
  const P = linePts(o).map(q => [q[0], q[1]] as XY); if (o.d.closed && P.length > 2) P.push(P[0]); if (P.length < 2) return null
  const [d, i, t] = distToLine(x, y, P), a = P[i], b = P[i + 1], along = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, across = [along + 90, along - 90], off = (v: number) => Math.abs(((v - yaw + 540) % 360 + 360) % 360 - 180)
  return { d, p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], yaw: (Math.round(off(across[0]) <= off(across[1]) ? across[0] : across[1]) % 360 + 360) % 360 }
}
