/** The Smooth brush. A plain average pulls every hill down until it is flat. This one lays a small curved
 *  surface through the neighbours of each point: edges, steps and bumps go, slopes and hilltops stay as high as they are. */
interface Field { n: number; cell: number; half: number; shaped: ArrayLike<number>; pads: ArrayLike<number> }
const kernels = new Map<number, number[][]>()
/** weights over (2r+1)² points: they add up to 1 and give back every slope and every round hilltop unchanged */
export function kernel(r: number) {
  let K = kernels.get(r); if (K) return K; K = []; let s0 = 0, s2 = 0, s4 = 0
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const q = i * i + j * j, w = Math.exp(-q / (r * r * .5)); s0 += w; s2 += w * q; s4 += w * q * q }
  const D = s0 * s4 - s2 * s2, a = s4 / D, b = -s2 / D
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const q = i * i + j * j, w = Math.exp(-q / (r * r * .5)); K.push([i, j, w * (a + b * q)]) }
  kernels.set(r, K); return K
}
/** one touch of the brush at (x, y): `h` are the drawn heights and are changed in place. What the eye sees (with the banks of houses and roads) is what gets smoothed; ground right under a building stays. */
export function soften(h: number[], g: Field, x: number, y: number, R: number, k: number, low = -1500, high = 2500, wall?: (a: number[], x: number, y: number) => boolean) {
  const { n, cell, half, shaped: S } = g, C = (v: number) => Math.max(0, Math.min(n - 1, Math.round((v + half) / cell))), r = Math.max(2, Math.min(4, Math.round(R / cell * .6))), K = kernel(r)
  // beyond the edge the ground goes on as it was
  const H = (i: number, j: number): number => i < 0 ? 2 * H(0, j) - H(-i, j) : i >= n ? 2 * H(n - 1, j) - H(2 * n - 2 - i, j) : j < 0 ? 2 * S[i] - S[-j * n + i] : j >= n ? 2 * S[(n - 1) * n + i] - S[(2 * n - 2 - j) * n + i] : S[j * n + i]
  for (let i = C(x - R); i <= C(x + R); i++) for (let j = C(y - R); j <= C(y + R); j++) {
    const d = Math.hypot(i * cell - half - x, j * cell - half - y) / R, q = j * n + i; if (d >= 1 || g.pads[q] < 1e9) continue
    // a wall that holds earth back keeps its two sides apart
    const X = i * cell - half, Y = j * cell - half; if (wall?.([x, y], X, Y)) continue
    let z = 0; for (const [a, b, w] of K) z += w * (wall?.([X, Y], X + a * cell, Y + b * cell) ? S[q] : H(i + a, j + b))
    h[q] = Math.max(low, Math.min(high, h[q] + (z - S[q]) * (1 - d * d) ** 2 * Math.min(1, k)))
  }
}
