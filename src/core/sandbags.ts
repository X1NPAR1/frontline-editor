/** Which sandbags lie where along a drawn line: long and short pieces on the straight, the corner piece at a corner, the bowed one in a bend, the end pieces where the line stops. */
type XY = [number, number]
export interface Bag { model: string; x: number; y: number; yaw: number }
const LONG = 178, SHORT = 78, END = 50, ARM = 44, DEG = 180 / Math.PI
/** the bowed piece: from end to end, how far it bows, and how far its ends lie from its own middle */
const CHORD = 146, BOW = 47, BACK = 22
const dist = (a: XY, b: XY) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** a piece from a to b */
const from = (model: string, a: XY, b: XY): Bag => ({ model, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, yaw: Math.atan2(b[1] - a[1], b[0] - a[0]) * DEG - 90 })
/** long and short pieces that cover this length with the least lying double */
export function fill(l: number): { long: number; short: number } {
  let best = { long: 1, short: 0 }, low = 1e9
  for (let short = 0; short < 3; short++) { const long = Math.max(0, Math.ceil((l - short * SHORT) / LONG - .02)); if (!long && !short) continue; const over = long * LONG + short * SHORT - l + short * 4; if (over < low) { low = over; best = { long, short } } }
  return best
}
function straight(a: XY, b: XY, open: [boolean, boolean]): Bag[] {
  const l = dist(a, b), at = (s: number): XY => [a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]; if (l < 1) return []
  const mid = (m: string, s: number, w: number) => from(m, at(s - w / 2), at(s + w / 2)); if (l <= 60) return [mid('sandbags_end01', l / 2, END)]; if (l <= 112) return [mid('sandbags_short', l / 2, SHORT)]; if (l <= 204) return [mid('sandbags_long', l / 2, LONG)]
  const out: Bag[] = [], s0 = open[0] ? END : 0, s1 = open[1] ? l - END : l; if (open[0]) out.push(from('sandbags_end01', at(0), at(END))); if (open[1]) out.push(from('sandbags_end02', at(l - END), at(l)))
  const n = fill(s1 - s0), P: number[] = [...Array(n.long).fill(LONG), ...Array(n.short).fill(SHORT)]; if (n.short && n.long > 1) P.splice(Math.floor(n.long / 2), 0, P.pop()!) // the short one lies somewhere in between
  const k = (s1 - s0) / P.reduce((q, v) => q + v, 0); let s = s0; for (const w of P) { out.push(mid(w === LONG ? 'sandbags_long' : 'sandbags_short', s + w * k / 2, w)); s += w * k }
  return out
}
/** a run without corners that bends */
function bent(P: XY[]): Bag[] {
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + dist(P[i - 1], P[i])); const T = L.at(-1)!, out: Bag[] = []
  const at = (s: number): XY => { s = Math.max(0, Math.min(T, s)); let i = 0; while (i < L.length - 2 && L[i + 1] < s) i++; const k = (s - L[i]) / (L[i + 1] - L[i] || 1); return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k] }
  /** how far the line leaves the straight way from s to e, to the left */
  const off = (s: number, e: number) => { const a = at(s), b = at(e), l = dist(a, b) || 1; return [.25, .5, .75].map(t => { const q = at(s + (e - s) * t); return ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / l }) }
  const reach = (s: number, c: number) => { let e = s; while (e < T && dist(at(s), at(e)) < c) e += 3; return Math.min(e, T) }
  let s = 0; while (s < T - 14) {
    const e = reach(s, CHORD), D = off(s, e), a = at(s), b = at(e), full = dist(a, b) > CHORD - 8
    if (full && Math.abs(D[1]) > 28 && Math.abs(D[1]) < 66 && D[0] * D[1] > 0 && D[2] * D[1] > 0) {
      const left = D[1] > 0, q = left ? from('sandbags_curved', b, a) : from('sandbags_curved', a, b), l = dist(a, b), n: XY = [-(b[1] - a[1]) / l * (left ? 1 : -1), (b[0] - a[0]) / l * (left ? 1 : -1)], m = BACK + (Math.abs(D[1]) - BOW) / 2; out.push({ ...q, x: q.x + n[0] * m, y: q.y + n[1] * m }); s = e; continue
    }
    let hit = 0; for (const [m, w, max] of [['sandbags_long', LONG, 7], ['sandbags_short', SHORT, 12], ['sandbags_end01', END, 1e9]] as [string, number, number][]) {
      const e2 = reach(s, w), c = dist(at(s), at(e2)); if (Math.max(...off(s, e2).map(Math.abs)) > max || (c < w * .6 && w !== END)) continue; out.push(from(m, c < w * .9 ? at(Math.max(0, e2 - w)) : at(s), at(e2))); s = e2; hit = 1; break
    }
    if (!hit) break
  }
  return out
}
/** `P` is the line as it is built. A closed one ends where it began */
export function sandbags(P: XY[], closed = false): Bag[] {
  P = P.filter((q, i) => !i || dist(q, P[i - 1]) > 1); if (P.length < 2) return []; const out: Bag[] = []
  const bend = (a: XY, v: XY, b: XY) => { const u = Math.atan2(v[1] - a[1], v[0] - a[0]), w = Math.atan2(b[1] - v[1], b[0] - v[0]); return ((w - u) * DEG + 540) % 360 - 180 }
  const loop = closed && P.length > 3 && dist(P[0], P.at(-1)!) < 2, sharp = (a: XY, v: XY, b: XY) => { const d = Math.abs(bend(a, v, b)); return d > 62 && d < 118 && dist(a, v) > ARM + 20 && dist(v, b) > ARM + 20 }
  // a loop begins at one of its corners
  if (loop) { const n = P.length - 1, i = P.slice(0, n).findIndex((v, k) => sharp(P[(k + n - 1) % n], v, P[(k + 1) % n])); if (i > 0) { const Q = P.slice(0, n), R = [...Q.slice(i), ...Q.slice(0, i)]; P = [...R, R[0]] } }
  const seam = loop && sharp(P.at(-2)!, P[0], P[1]), corner = (a: XY, v: XY, b: XY) => {
    const u = [(a[0] - v[0]) / dist(a, v), (a[1] - v[1]) / dist(a, v)], w = [(b[0] - v[0]) / dist(b, v), (b[1] - v[1]) / dist(b, v)], yaw = Math.atan2(u[1] + w[1], u[0] + w[0]) * DEG - 45, r = yaw / DEG, c = Math.cos(r), s = Math.sin(r)
    out.push({ model: 'sandbags_corner', x: v[0] + 23 * c - 21 * s, y: v[1] + 23 * s + 21 * c, yaw })
  }
  const to = (a: XY, b: XY): XY => { const l = dist(a, b); return [a[0] + (b[0] - a[0]) * ARM / l, a[1] + (b[1] - a[1]) * ARM / l] }
  let run: XY[] = [seam ? to(P[0], P[1]) : P[0]], open = !loop
  const close = (last: boolean) => { let dev = 0; const a = run[0], b = run.at(-1)!, l = dist(a, b) || 1; for (const q of run) dev = Math.max(dev, Math.abs((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / l); if (dev < 4 && l > 1) out.push(...straight(a, b, [open, last])); else if (run.length === 2) out.push(...straight(a, b, [open, last])); else out.push(...bent(run)); open = false }
  if (seam) corner(P.at(-2)!, P[0], P[1])
  for (let i = 1; i < P.length - 1; i++) if (sharp(P[i - 1], P[i], P[i + 1])) { run.push(to(P[i], P[i - 1])); close(false); corner(P[i - 1], P[i], P[i + 1]); run = [to(P[i], P[i + 1])] } else run.push(P[i])
  run.push(seam ? to(P.at(-1)!, P.at(-2)!) : P.at(-1)!); close(!loop)
  return out
}
