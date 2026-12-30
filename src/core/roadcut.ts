/** Roads that do not follow the ground: one that goes level through a hill, and one that lies lower than the land beside it. */
type XY = [number, number]
type Way = Record<string, any>
export const cutsHill = (o: { t: string; d: Way }) => o.t === 'road' && (o.d.through === 'cut' || !o.d.held && (o.d.sunk ?? 0) > 0)
/** a road whose sides are held by wickerwork, planks or stone: it is dug like a trench */
export const heldRoad = (o: { t: string; d: Way }) => o.t === 'road' && !!o.d.held
/** half of what lies flat, and how much the sides rise per unit */
export const sideRise = (d: Way) => Math.tan(Math.max(15, Math.min(75, d.cutside ?? 45)) * Math.PI / 180)
/** heights of the road at its points. `at`: the land before the road, `open`: does the road come up to the land at its first and its last point */
export function cutHeights(P: XY[], d: Way, at: (x: number, y: number) => number, open: [boolean, boolean] = [true, true]): number[] {
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = S[S.length - 1] || 1, sunk = d.held ? 0 : Math.max(0, d.sunk ?? 0)
  const Z = P.map(q => at(...q)), R = Math.max(1, Math.round(P.length / 24))
  const base = d.through === 'cut' ? S.map(s => Z[0] + (Z[Z.length - 1] - Z[0]) * s / len) : Z.map((_, i) => { let s = 0, c = 0; for (let k = -R; k <= R; k++) if (Z[i + k] !== undefined) { s += Z[i + k]; c++ } return s / c })
  // down to its depth over a slope one can walk and drive on
  const run = Math.min(len / 2, Math.max(1, sunk * 3)), ease = (t: number) => { const q = Math.max(0, Math.min(1, t)); return q * q * (3 - 2 * q) }
  return base.map((z, i) => z - sunk * (open[0] ? ease(S[i] / run) : 1) * (open[1] ? ease((len - S[i]) / run) : 1))
}
/** height of the ground beside such a road. `z`: height of the road there, `e`: how far from its level part, `fill`: a hollow is filled up as well */
export function cutBeside(raw: number, z: number, e: number, rise: number, fill: boolean): number {
  if (e <= 0) return fill || raw > z ? z : raw
  const k = e * rise, hi = z + k, lo = z - k, r = 14 // the edge at the top is rounded off a little
  if (raw > z) { const q = Math.max(0, r - Math.abs(raw - hi)) / r; return Math.max(z, Math.min(raw, hi) - q * q * r / 4) }
  return fill ? Math.max(raw, lo) : raw
}
/** a dug bank is never quite even: a small, slow in and out along it, 0 at its foot */
export const uneven = (x: number, y: number, e: number) => Math.min(1, Math.max(0, e) / 90) * (Math.sin(x * .0131 + y * .0047) + Math.sin(y * .0113 - x * .0061 + 1.7) + .7 * Math.sin((x + y) * .027)) * 9
/** the steepest part of the road, as rise per unit */
export function steepest(P: XY[], Z: number[]): number { let m = 0; for (let i = 0; i + 1 < P.length; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (l > 8) m = Math.max(m, Math.abs(Z[i + 1] - Z[i]) / l) } return m }
