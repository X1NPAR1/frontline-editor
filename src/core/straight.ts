/** Lines that go dead straight: every piece lies along one of two directions that stand square to each other. */
type XY = [number, number]
const R1 = (v: number) => Math.round(v * 10) / 10
/** the direction a drawing goes by, in radians from 0 to a quarter turn: that of its last piece, else that of the map */
export function frameOf(P: XY[]): number {
  const a = P.at(-2), b = P.at(-1); if (!a || !b || Math.hypot(b[0] - a[0], b[1] - a[1]) < 1) return 0
  const q = Math.PI / 2, f = ((Math.atan2(b[1] - a[1], b[0] - a[0]) % q) + q) % q; return f < .01 || q - f < .01 ? 0 : f
}
/** the next point of a drawing, moved onto the nearer of the two directions */
export function squared(P: XY[], q: XY): XY {
  const e = P.at(-1); if (!e) return q; const f = frameOf(P), c = Math.cos(f), s = Math.sin(f), dx = q[0] - e[0], dy = q[1] - e[1], u = dx * c + dy * s, v = dy * c - dx * s
  return Math.abs(u) >= Math.abs(v) ? [R1(e[0] + u * c), R1(e[1] + u * s)] : [R1(e[0] - v * s), R1(e[1] + v * c)]
}
/** The drawing comes back to its start: its last corner slides along its own piece until the closing piece is straight as well. */
export function closeSquare(P: XY[]): XY[] {
  if (P.length < 3) return P; const a = P.at(-2)!, b = P.at(-1)!, o = P[0], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) return P
  const c = (b[0] - a[0]) / l, s = (b[1] - a[1]) / l, t = (o[0] - a[0]) * c + (o[1] - a[1]) * s; return Math.abs(t) < 1 ? P : [...P.slice(0, -1), [R1(a[0] + t * c), R1(a[1] + t * s)]]
}
/** A corner that is pulled holds on to the straight lines through its neighbours. `reach`: from how far */
export function besides(q: XY, near: (XY | undefined)[], reach: number): XY {
  const o: XY = [...q]; for (const k of [0, 1]) { let best = reach; for (const n of near) if (n && Math.abs(n[k] - q[k]) < best) { best = Math.abs(n[k] - q[k]); o[k] = n[k] } } return o
}
