/** Boulders of any size: a chiselled skin that is drawn, and a solid core just under it. */
import { CAULK, Patch, prism } from './mapfile.ts'
import type { Brush, PVert } from './mapfile.ts'
import { hash, rng } from './world.ts'
import type { L, Obj } from './schema.ts'
type V3 = [number, number, number]
/** pictures of bare rock in the game; `fit`: the picture lies over the whole boulder once, snow on top */
export const ROCKS: { sh: string; l: L; fit?: boolean }[] = [
  { sh: 'normandy/rocks/rock@rockwall1', l: ['Açık renk kaya', 'Light rock'] }, { sh: 'austria/walls/rock@lrg_cliffacebottom', l: ['Koyu dağ kayası', 'Dark mountain rock'] }, { sh: 'austria/rocks/rock@natural_creekbed1', l: ['Dere kayası', 'Creek rock'] },
  { sh: 'russia/ground/rock@stalin_clifface1', l: ['Sarı kaya', 'Yellow rock'] }, { sh: 'belgium/rocks/rock@naturalboulder_p1snow', l: ['Karlı kaya', 'Snowy boulder'], fit: true },
]
export const ROCKSIZES: { l: L; d: { w: number; l: number; h: number } }[] = [
  { l: ['Küçük kaya', 'Small rock'], d: { w: 64, l: 52, h: 34 } }, { l: ['Kaya', 'Rock'], d: { w: 128, l: 104, h: 62 } }, { l: ['Yassı kaya', 'Flat rock'], d: { w: 210, l: 130, h: 40 } },
  { l: ['Büyük kaya', 'Large rock'], d: { w: 260, l: 210, h: 130 } }, { l: ['Dev kaya', 'Huge rock'], d: { w: 560, l: 440, h: 260 } },
]
export const isRock = (o: { t: string; d: Record<string, any> }) => o.t === 'block' && o.d.shape === 'rock'
export const rockSeed = (o: Obj): number => o.d.rseed || hash(o.id) % 9973 + 1
const N = 12, DOWN = 1.95
/** the corners of the square reach a little deeper, so that no triangle there is flat.
 *  a point of the boulder: a and b from -1 to 1 over a square whose middle is the top and whose rim lies in the ground */
function surface(o: Obj): (a: number, b: number) => V3 {
  const R = rng(rockSeed(o) * 7919), rough = Math.max(0, Math.min(1, (o.d.rough ?? 60) / 100)), W = o.d.w / 2, D = o.d.l / 2, H = o.d.h
  // flat cuts all around, as if pieces had broken off
  const cuts = Array.from({ length: 11 }, (_, i) => { const f = (i + R() * .8) / 9 * Math.PI * 2, up = i > 8 ? .75 + R() * .25 : R() * .75, c = Math.sqrt(1 - up * up); return { n: [Math.cos(f) * c, Math.sin(f) * c, up] as V3, d: 1 - rough * (.1 + R() * .3) } }), w = [0, 1, 2].map(() => [2 + Math.floor(R() * 4), R() * 7, R() * 5])
  const at = (a: number, b: number): V3 => {
    const m = Math.max(Math.abs(a), Math.abs(b)), f = m < 1e-9 ? 0 : Math.abs(a) >= Math.abs(b) ? (a > 0 ? 0 : Math.PI) + b / a * Math.PI / 4 : (b > 0 ? 1 : 3) * Math.PI / 2 - a / b * Math.PI / 4, t = m * DOWN * (1 + .14 * (m < 1e-9 ? 0 : Math.min(Math.abs(a), Math.abs(b)) / m) ** 3), u: V3 = [Math.cos(f) * Math.sin(t), Math.sin(f) * Math.sin(t), Math.cos(t)]
    let r = 1; for (const q of cuts) { const k = q.n[0] * u[0] + q.n[1] * u[1] + q.n[2] * u[2]; if (k > .05) r = Math.min(r, q.d / k) }
    r *= 1 + rough * .05 * w.reduce((s, q) => s + Math.sin(q[0] * f + q[1] + q[2] * t) * Math.sin(t), 0); return [u[0] * r, u[1] * r, u[2] * r]
  }
  // the size is that of what stands out of the ground
  let x = 0, y = 0, z = 0; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const p = at(i / N * 2 - 1, j / N * 2 - 1); if (p[2] > -.05) { x = Math.max(x, Math.abs(p[0])); y = Math.max(y, Math.abs(p[1])); z = Math.max(z, p[2]) } }
  return (a, b) => { const p = at(a, b); return [p[0] / x * W, p[1] / y * D, p[2] / z * H] }
}
/** what is drawn */
export function rockSkin(o: Obj): Patch[] {
  if (o.d.look && o.d.look !== 'tex') return []; const S = surface(o), sh = o.d.tex as string, fit = ROCKS.find(q => q.sh === sh)?.fit, rows: PVert[][] = [], span = (o.d.w + o.d.l) / 4 * DOWN / (512 * (o.d.texs ?? .5))
  for (let i = 0; i <= N; i++) rows.push(Array.from({ length: N + 1 }, (_, j) => { const a = i / N * 2 - 1, b = j / N * 2 - 1, p = S(a, b); return [...p, ...(fit ? [(a + 1) / 2, (b + 1) / 2] : [a * span, b * span]), 255, 255, 255, 255] as PVert }))
  // the rim lies in the ground and looks down, so the middle tells which side is the outer one
  const m = N / 2, [p, q, r] = [rows[m][m], rows[m + 1][m], rows[m][m + 1]]; if ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) < 0) rows.reverse(); return [new Patch(sh, rows, 8)]
}
/** the solid inside: a few flat slices that stay under the skin */
export function rockCore(o: Obj): Brush[] {
  const S = surface(o), P: V3[] = []; for (let i = 0; i <= 32; i++) for (let j = 0; j <= 32; j++) P.push(S(i / 16 - 1, j / 16 - 1))
  const W = o.d.w / 2, D = o.d.l / 2, H = o.d.h, k = 4, out: Brush[] = [], sh = o.d.look === 'hidden' ? 'common/clip' : CAULK, top = H * .93, foot = -Math.min(24, H * .3)
  // how far the skin is from the middle, all around, at every height
  for (let i = 0; i < k; i++) { const z0 = i ? top * i / k : foot, z1 = top * (i + 1) / k, seg = 12, R = Array.from({ length: seg }, (_, s) => { const f = s / seg * Math.PI * 2; let r = 9; for (const q of P) { if (q[2] < z0 - H * .06 || q[2] > z1 + H * .06) continue; const e = Math.atan2(q[1] / D, q[0] / W), d = Math.abs(((e - f) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); if (d < Math.PI / seg * 1.3) r = Math.min(r, Math.hypot(q[0] / W, q[1] / D)) } return r }), m = Math.min(...R) * .94; if (m > .08 && m < 2) out.push(prism(R.map((_, s) => [Math.cos(s / seg * Math.PI * 2) * W * m, Math.sin(s / seg * Math.PI * 2) * D * m] as [number, number]), z0, z1, sh)) }
  return out
}
