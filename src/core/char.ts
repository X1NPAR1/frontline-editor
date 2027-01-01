/** Places that burn: glowing, charred boards on a floor, a wall or a ceiling with fires along them, as in the house of Pathfinder that is hit by a bomb. */
import { Patch } from './mapfile.ts'
import type { V3 } from './mapfile.ts'
import type { Field, Obj } from './schema.ts'
import { FIRES, rng } from './ruin.ts'
export const EMBERS = 'sfx/charred_embers', STEP = 26, CHARMAX = 600
type UV = [number, number]
/** how deep inside the drawn outline a place lies, in units; below 0 outside. The outline is kept as parts of the width and length */
function deep(P: UV[], w: number, l: number, x: number, y: number): number {
  let inn = false, d = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = [P[i][0] * w, P[i][1] * l], b = [P[j][0] * w, P[j][1] * l]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inn = !inn; const e = [b[0] - a[0], b[1] - a[1]], k = Math.max(0, Math.min(1, ((x - a[0]) * e[0] + (y - a[1]) * e[1]) / (e[0] ** 2 + e[1] ** 2 || 1))); d = Math.min(d, Math.hypot(x - a[0] - e[0] * k, y - a[1] - e[1] * k)) }
  return inn ? d : -d
}
export const CHARF: Field[] = [
  { k: 'when', l: ['Ne zaman yansın', 'When it burns'], f: 'sel', def: 'event', opts: [['event', ['Senaryo yakınca', 'When the scenario lights it']], ['begin', ['Baştan beri yansın', 'From the start']]] },
  { k: 'on', l: ['Nerede', 'Where'], f: 'sel', def: 'floor', opts: [['floor', ['Yerde', 'On the floor']], ['wall', ['Duvarda', 'On a wall']], ['ceil', ['Tavanda', 'On a ceiling']]], show: () => false },
  { k: 'w', l: ['En', 'Width'], f: 'range', def: 200, min: 48, max: 600, step: 8 },
  { k: 'l', l: ['Boy', 'Length'], f: 'range', def: 160, min: 48, max: 600, step: 8 },
  { k: 'fires', l: ['Kaç yerde ateş olsun', 'How many fires'], f: 'range', def: 5, min: 0, max: 12, help: ['0 yaparsan yalnız kor halindeki yanık tahta görünür.', 'With 0 there are only the glowing, burnt boards.'] },
  { k: 'fk', l: ['Ateşin boyu', 'Size of the fires'], f: 'sel', def: 'small', opts: [['small', ['Küçük', 'Small']], ['mid', ['Orta', 'Medium']], ['big', ['Büyük, dumanlı', 'Big, with smoke']]], show: d => d.fires > 0 },
  { k: 'sec', l: ['Kaç saniye yansın', 'How long the fires last'], f: 'range', def: 90, min: 0, max: 600, step: 5, unit: 'sn', show: d => d.fires > 0, help: ['0 yaparsan hiç sönmez. Ateş sönse de yanık tahta kor halinde kalır.', 'With 0 they never go out. The burnt boards keep glowing afterwards.'] },
  { k: 'kill', l: ['Tutuştuğu an üstündekiler', 'Who stands on it as it catches fire'], f: 'bool', def: true, w: [['Ölsün', 'Dies'], ['Ölmesin', 'Stays alive']], show: d => d.when !== 'begin' && d.on !== 'ceil' },
]
/** the burnt sheet around 0,0,0: strong in the middle, uneven and gone at the edges. hole: no boards are left there */
export function charSheet(o: Obj, hole: (x: number, y: number, z: number) => boolean = () => false): Patch[] {
  const d = o.d, wall = d.on === 'wall', ceil = d.on === 'ceil', W = d.w, L = d.l, own: UV[] | null = d.pts?.length > 2 ? d.pts : null, step = own ? Math.max(12, Math.min(STEP, Math.min(W, L) / 9)) : STEP, soft = Math.min(30, Math.min(W, L) * .2), nx = Math.max(3, Math.ceil(W / step) + 1), ny = Math.max(3, Math.ceil(L / step) + 1), R = rng([...o.id].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 7)), out: Patch[] = []
  const wave = [R() * 6, R() * 6, R() * 6], V = Array.from({ length: nx }, (_, i) => Array.from({ length: ny }, (_, j) => {
    const u = i / (nx - 1), v = j / (ny - 1), x = (u - .5) * W, y = (v - .5) * L, a = Math.atan2(v - .5, u - .5), rag = 1 + .16 * Math.sin(3 * a + wave[0]) + .1 * Math.sin(7 * a + wave[1]), r = Math.hypot((u - .5) * 2, (v - .5) * 2) * rag
    const P: V3 = wall ? [.6, x, y + L / 2] : [x, y, ceil ? -.6 : .6], edge = !i || !j || i === nx - 1 || j === ny - 1; let k = edge ? 0 : own ? Math.min(1, Math.max(0, deep(own, W, L, x, y) / soft)) : Math.min(1, Math.max(0, (1.06 - r) / .5)); if (k > 0 && k < 1) k = Math.min(1, k * (.75 + .5 * R())); if (hole(...P)) k = 0
    return [...P, x / 128, y / 128, 255, 255, 255, Math.round(k * 255)] as any
  }))
  for (let i = 0; i < nx - 1; i += 8) for (let j = 0; j < ny - 1; j += 8) { const q = V.slice(i, i + 9).map(r => r.slice(j, j + 9)); if (q.length < 2 || q[0].length < 2 || !q.some(r => r.some(v => v[8] > 0))) continue; const p = new Patch(EMBERS, q, 8); p.up(); if (ceil) p.rows.reverse(); out.push(wall ? turned(p) : p) }
  return out
}
/** the visible side of a sheet on a wall looks away from the wall, towards +x */
function turned(p: Patch): Patch { const a = p.rows[0][0], b = p.rows[1][0], c = p.rows[0][1]; if ((b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]) < 0) p.rows.reverse(); return p }
/** where the fires stand, spread evenly, around 0,0,0 */
export function charFires(o: Obj): V3[] {
  const d = o.d, n = Math.max(0, Math.min(12, Math.round(d.fires ?? 0))), wall = d.on === 'wall', z = d.on === 'ceil' ? -30 : 2 /* the flames reach up to the ceiling and lick along it */, out: V3[] = []
  if (d.pts?.length > 2) { // inside what was drawn, each as far from the others as it can be
    const C: [number, number, number][] = []; for (let i = 1; i < 16; i++) for (let j = 1; j < 16; j++) { const x = (i / 16 - .5) * d.w, y = (j / 16 - .5) * d.l, k = deep(d.pts, d.w, d.l, x, y); if (k > 0) C.push([x, y, k]) }
    const S: UV[] = []; while (S.length < n && C.length) { const b = C.reduce((a, q) => { const v = Math.min(q[2] * 3, ...S.map(s => Math.hypot(s[0] - q[0], s[1] - q[1]))); return v > a[0] ? [v, q] as any : a }, [-1, C[0]] as [number, typeof C[0]])[1]; if (S.some(s => s[0] === b[0] && s[1] === b[1])) break; S.push([b[0], b[1]]) }
    return S.map(q => wall ? [8, q[0], q[1] + d.l / 2] : [q[0], q[1], z])
  }
  for (let i = 0; i < n; i++) { const r = n === 1 ? 0 : Math.sqrt((i + .4) / n) * .36, a = i * 2.4, x = Math.cos(a) * r * d.w, y = Math.sin(a) * r * d.l; out.push(wall ? [8, (n === 1 ? 0 : (i / (n - 1) - .5) * .7) * d.w, i % 2 ? d.l * .4 : 2] : [x, y, z]) } return out
}
export const charFx = (o: Obj) => FIRES[o.d.fk] ?? FIRES.small
