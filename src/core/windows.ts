/** Windows: finds them on the ready buildings, and makes painted windows and shutters for every kind of building. */
import { curtain } from './curtain.ts'
import { Brush, Patch, Xf, box, planeOf } from './mapfile.ts'
import { winDim, winKind } from './facade.ts'
import type { Prim, V3 } from './mapfile.ts'
import type { L, Obj, Project } from './schema.ts'
import { toBatches } from './tris.ts'
import { hOf } from './storey.ts'

const NW = 'normandy/windows/', FW = 'industrial/glass_nosight@fwindow'
/** painted windows: one picture on a solid pane, nobody sees or shoots through */
export const PANES: { id: string; sh: string; l: L }[] = [
  { id: 'curtain', sh: NW + 'glass_nosight@window1c', l: ['Beyaz, perdeli', 'White, curtains'] }, { id: 'wood', sh: NW + 'glass_nosight@window2b', l: ['Ahşap, perdeli', 'Wooden, curtains'] }, { id: 'dark', sh: 'austria/windows/glass_nosight@window1a_int', l: ['İçi karanlık', 'Dark inside'] }, { id: 'square', sh: 'austria/windows/glass_nosight@barracks_ext', l: ['Kışla camı', 'Barracks window'] },
  { id: 'factory', sh: FW + '5', l: ['Fabrika camı', 'Factory window'] }, { id: 'broken', sh: FW + '5_broken', l: ['Kırık fabrika camı', 'Broken factory window'] }, { id: 'steel', sh: FW + '2', l: ['Çelik çerçeve, çok gözlü', 'Steel frame, many panes'] }, { id: 'steelbroken', sh: FW + '130', l: ['Çelik çerçeve, kırık', 'Steel frame, broken'] }, { id: 'steelsmall', sh: FW + '1', l: ['Çelik çerçeve, ince gözlü', 'Steel frame, narrow panes'] }, { id: 'oldbroken', sh: 'belgium/windows/glass@brokenwindow', l: ['Yeşil ahşap, kırık', 'Green wood, broken'] }, { id: 'frost', sh: 'belgium/windows/glass@snowywindow1', l: ['Buzlu ahşap', 'Frosted, wooden'] }, { id: 'multi', sh: 'global_use/glass@windowmultipaned', l: ['Kirli, küçük gözlü', 'Dirty, small panes'] }, { id: 'boards', sh: NW + 'wood@woodshutter1', l: ['Tahta kapatılmış', 'Boarded up'] }]
/** a pane one sees through and that falls to pieces when it is shot; the wooden bars stay */
export const SMASH = 'smash', SMASH1 = 'smash1', smashes = (pane?: string): boolean => pane === SMASH || pane === SMASH1
export const CLEAR = 'sfx/envwindow_day', CLEARNIGHT = 'sfx/envwindow_night'
/** shutters; `pair`: the picture holds both leaves */
export const LEAVES: { id: string; sh: string; pair?: boolean; l: L }[] = [
  { id: 'old', sh: NW + 'wood@shutter_old1', l: ['Koyu', 'Dark'] }, { id: 'green', sh: NW + 'wood@shutter_g', l: ['Yeşil', 'Green'] }, { id: 'brown', sh: NW + 'wood@shutter4a', pair: true, l: ['Kahverengi', 'Brown'] }, { id: 'blue', sh: NW + 'wood@shutter4b', pair: true, l: ['Mavi gri', 'Blue grey'] }, { id: 'white', sh: NW + 'wood@shutter_closed', pair: true, l: ['Beyaz', 'White'] }, { id: 'plank', sh: NW + 'wood@woodshutter3b', l: ['Tahta', 'Planks'] },
  { id: 'dkgreen', sh: NW + 'wood@shutter4c', pair: true, l: ['Koyu yeşil, ızgaralı', 'Dark green, slatted'] }, { id: 'greenin', sh: NW + 'wood@shutter_gint', l: ['Haki tahta', 'Khaki planks'] }, { id: 'dirty', sh: NW + 'wood@shutterdirty_closed', pair: true, l: ['Kirli, ızgaralı', 'Dirty, slatted'] }, { id: 'wide', sh: NW + 'wood@woodshutter1', pair: true, l: ['Demir kuşaklı tahta', 'Planks with iron straps'] }, { id: 'cross', sh: NW + 'wood@woodshutter2', pair: true, l: ['Çapraz kirişli', 'Cross-braced'] }, { id: 'camp', sh: 'austria/trim/wood@shutter_camp', l: ['Kamp panjuru', 'Camp shutter'] }]
/** what the user chose for one window; nothing chosen: as the building has it */
export interface WinSet { pane?: string; shut?: string; leaf?: string; /** closed shutters that open: 'key' by the player and the scenario, 'ev' by the scenario alone, 'evo' the same but open at first */ move?: string; /** a casing round it, see FRAMES */ frame?: string; /** curtain inside, see CURTAINS; 'none' */ cur?: string; /** how far it is drawn, see CURHOW */ curm?: string; /** size and place, only in a house of one's own: width, height, sill above the floor, to the side */ ww?: number; wh?: number; wz?: number; wx?: number }
export const FRAMES: { id: string; sh: string; l: L }[] = [{ id: 'wood', sh: 'normandy/trim/wood@trim_beam1', l: ['Koyu ahşap', 'Dark wood'] }, { id: 'white', sh: 'normandy/trim/wood@trim_strip2', l: ['Açık ahşap', 'Light wood'] }, { id: 'stone', sh: 'normandy/trim/rock@windowborder_7', l: ['Taş', 'Stone'] }, { id: 'brick', sh: 'normandy/trim/brick@bricktrim2_altworn', l: ['Tuğla', 'Brick'] }]
/** how high the upper edge of a window may be; a high storey leaves more room */
export const winTop = (o: Obj, f: number): number => Math.max(122, hOf(o, f) - 14)
/** the opening in a part of a wall `bw` wide, `dx` away from its middle */
export function winBox(o: Obj, bw: number, key: string): { hw: number; lo: number; hi: number; dx: number; own: boolean } {
  const d = winDim(o, bw), S = o.d.winset; if (!S) return { ...d, dx: 0, own: false }; const s: WinSet = { ...S['*'], ...Object.fromEntries(Object.entries(S[key] ?? {}).filter(q => q[1] !== undefined && q[1] !== null)) }, n = (v: any) => typeof v === 'number' && Number.isFinite(v); if (!n(s.ww) && !n(s.wh) && !n(s.wz) && !n(s.wx)) return { ...d, dx: 0, own: false }
  const hw = Math.max(10, Math.min(bw / 2 - 10, n(s.ww) ? s.ww! / 2 : d.hw)), top = winTop(o, +(/^a?\d-(\d+)/.exec(key)?.[1] ?? 0)), h = Math.max(20, Math.min(top - 10, n(s.wh) ? s.wh! : d.hi - d.lo)), lo = Math.max(8, Math.min(top - h, n(s.wz) ? s.wz! : d.lo)), m = Math.max(0, bw / 2 - 10 - hw); return { hw, lo, hi: lo + h, dx: Math.max(-m, Math.min(m, n(s.wx) ? s.wx! : 0)), own: true }
}
export const SHUTS: [string, L][] = [['open', ['Açık', 'Open']], ['none', ['Yok', 'None']], ['closed', ['Kapalı', 'Closed']]]
/** the setting of one window: its own, else that of the whole building */
export const winOf = (o: Obj, key: string): WinSet => { const s = o.d.winset ?? {}, a: WinSet = s['*'] ?? {}, b: WinSet = s[key] ?? {}; return { pane: b.pane ?? a.pane, shut: b.shut ?? a.shut, leaf: b.leaf ?? a.leaf, ...(b.move ?? a.move ? { move: b.move ?? a.move } : {}), ...(b.frame ?? a.frame ? { frame: b.frame ?? a.frame } : {}), ...(b.cur ?? a.cur ? { cur: b.cur ?? a.cur, curm: b.curm ?? a.curm } : {}) } }
/** some windows, or all of them, are closed with the glass of the country; a house with machine guns inside keeps every opening */
export const glazed = (o: Obj, key: string): boolean => { const g = o.d.wglass; if (!g || g === 'none' || smashes(g) || o.d.guns?.length) return false; if (g === 'all') return true; let h = 7; for (const c of key + o.d.seed) h = (h * 31 + c.charCodeAt(0)) >>> 0; return !/^a?0-0-/.test(key) && h % 5 < 2 }
/** does a window belong to a room that is not made inside? house.ts knows, and says so here */
const rooms = { shut: (_o: Obj, _key: string): boolean => false }
export const onShut = (f: (o: Obj, key: string) => boolean) => { rooms.shut = f }
/** the same for a building nobody goes into: there every opening is shut */
export const winEff = (o: Obj, q: { key: string; hole: number; thru?: boolean }): WinSet => { if (!o.d.noin && rooms.shut(o, q.key)) return winEff({ ...o, d: { ...o.d, noin: true, plan: null } }, q); const s = winOf(o, q.key), k = o.t === 'house' && !s.pane && !s.shut ? winKind(o) : null; if (smashes(s.pane) && o.d.noin) return { ...s, pane: 'curtain' }; if (!s.pane && !s.shut && o.t === 'house' && smashes(o.d.wglass) && !o.d.noin && !o.d.guns?.length && q.hole) return { ...s, pane: o.d.wglass }; if (k && q.hole && (o.d.noin || glazed(o, q.key))) return { ...s, pane: k.pane }; return o.d.noin && (!s.pane || s.pane === 'none') && (q.hole || q.thru) ? { ...s, pane: o.d.style === 'concrete' ? 'dark' : 'curtain' } : s }
/** a doorway of such a building gets a door that is only a picture */
export const plugDoor = (q: WinSpot): Brush => { const X = new Xf(q.yaw - 90, q.p), b = box(-q.w / 2, -4, 0, q.w / 2, -2, q.h, 'normandy/doors/wood@' + (q.w > 76 ? 'barndoor1' : 'wooddoor1')); b.fit = [q.w, q.h]; return b.moved(X) }
/** the project with a window changed; key '*': all of them, which also forgets what single ones had for that question */
export function putWin(p: Project, id: string, key: string, c: WinSet): Project {
  return { ...p, objs: p.objs.map(o => { if (o.id !== id) return o; if (o.t === 'window') return { ...o, d: { ...o.d, ...c } }; const S: Record<string, WinSet> = { ...(o.d.winset ?? {}) }; if (key === '*') for (const k of Object.keys(S)) if (k !== '*') { const q: any = { ...S[k] }; for (const x of Object.keys(c)) delete q[x]; if (Object.keys(q).length) S[k] = q; else delete S[k] } S[key] = { ...(S[key] ?? {}), ...c }; return { ...o, d: { ...o.d, winset: S } } }) }
}

/** a window on a wall: the middle of its lower edge on the outer face, the way it looks (degrees), its size. `hole`: how deep the opening goes, 0 when it is only a picture */
export interface WinSpot { key: string; p: V3; yaw: number; w: number; h: number; hole: number; /** glass one can see through */ thru?: boolean; /** an open doorway, no window */ door?: boolean }
const GLASS = /window|glass|\bfwin/i, NOT = /shutter|frame|border|trim|windowwall|curtain/i, C = 4
/** the windows of a ready building, found by looking at it from its sides */
export function findWindows(prims: Prim[], doors: number[][] = [], ground = 0): WinSpot[] {
  const T: { p: number[]; n: V3; g: number; a: number }[] = [], turn = new Array(90).fill(0)
  for (const b of toBatches(prims)) { const g = GLASS.test(b.sh) && !NOT.test(b.sh) ? /glass@|masked|blend/.test(b.sh) ? 2 : 1 : 0; if (/decal|masked|blend|sfx/.test(b.sh) && !g) continue
    for (let i = 0; i < b.pos.length; i += 9) { const p = b.pos.slice(i, i + 9), n = b.nrm.slice(i, i + 3) as V3, e = [p[3] - p[0], p[4] - p[1], p[5] - p[2]], f = [p[6] - p[0], p[7] - p[1], p[8] - p[2]], a = Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]) / 2; if (a < .5) continue; T.push({ p, n, g, a }); if (Math.abs(n[2]) < .1) turn[((Math.round(Math.atan2(n[1], n[0]) * 180 / Math.PI) % 90) + 90) % 90] += a } }
  if (!T.length) return []; const top = Math.max(...turn), yaws = turn.map((a, i) => [a, i]).filter(q => q[0] > .3 * top).sort((x, y) => y[0] - x[0]).slice(0, 2).map(q => q[1]), R: (WinSpot & { s: number })[] = []
  for (const y0 of yaws) for (let s = 0; s < 4; s++) {
    // u runs along the wall to the right of somebody who stands inside and looks out, v outwards
    const yaw = (y0 + s * 90) % 360, r = yaw * Math.PI / 180, nx = Math.cos(r), ny = Math.sin(r); let u0 = 1e9, u1 = -1e9, z0 = 1e9, z1 = -1e9
    for (const t of T) for (let i = 0; i < 9; i += 3) { const u = -ny * t.p[i] + nx * t.p[i + 1], z = t.p[i + 2]; u0 = Math.min(u0, u); u1 = Math.max(u1, u); z0 = Math.min(z0, z); z1 = Math.max(z1, z) }
    z0 = Math.max(z0, ground - 8); u0 -= C * 3; u1 += C * 3; z1 += C * 3; const W = Math.ceil((u1 - u0) / C), H = Math.ceil((z1 - z0) / C); if (W * H > 4e5 || W < 8 || H < 8) continue
    const D = new Float32Array(W * H).fill(-1e6), G = new Uint8Array(W * H)
    for (const t of T) { const q = [0, 3, 6].map(i => [-ny * t.p[i] + nx * t.p[i + 1], t.p[i + 2], nx * t.p[i] + ny * t.p[i + 1]]), det = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]); if (Math.abs(det) < .5) continue
      const a = Math.max(0, Math.floor((Math.min(q[0][0], q[1][0], q[2][0]) - u0) / C - .5)), b = Math.min(W - 1, Math.ceil((Math.max(q[0][0], q[1][0], q[2][0]) - u0) / C)), c = Math.max(0, Math.floor((Math.min(q[0][1], q[1][1], q[2][1]) - z0) / C - .5)), d = Math.min(H - 1, Math.ceil((Math.max(q[0][1], q[1][1], q[2][1]) - z0) / C))
      for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const u = u0 + (i + .5) * C, z = z0 + (j + .5) * C, k1 = ((u - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (z - q[0][1])) / det, k2 = ((q[1][0] - q[0][0]) * (z - q[0][1]) - (u - q[0][0]) * (q[1][1] - q[0][1])) / det; if (k1 < -1e-3 || k2 < -1e-3 || k1 + k2 > 1.001) continue; const v = q[0][2] + k1 * (q[1][2] - q[0][2]) + k2 * (q[2][2] - q[0][2]), n = j * W + i; if (v > D[n] + (t.g ? -.6 : .05)) { D[n] = Math.max(v, D[n]); G[n] = t.g } } }
    // the walls seen from this side
    const hist = new Map<number, number>(); for (const v of D) if (v > -1e5) { const k = Math.round(v / 2); hist.set(k, (hist.get(k) ?? 0) + 1) }
    const walls: number[] = []; for (const [k, n] of [...hist].sort((a, b) => b[1] - a[1])) if (n > 130 && !walls.some(w => Math.abs(w - k * 2) < 8)) { walls.push(k * 2); if (walls.length > 9) break }
    for (const wall of walls) {
      const M = new Uint8Array(W * H), on = (n: number) => Math.abs(D[n] - wall) <= 7 && !G[n]; for (let n = 0; n < M.length; n++) M[n] = G[n] && D[n] > wall - 30 && D[n] < wall + 10 || D[n] < wall - 7 ? 1 : 0
      // thin bars belong to the window
      for (const [st, lim] of [[1, W], [W, H]] as const) for (let n = 0; n < M.length; n++) if (!M[n]) { const x = st === 1 ? n % W : Math.floor(n / W); let a = 0, b = 0; for (let k = 1; k <= 2; k++) { if (x - k >= 0 && M[n - k * st] === 1 && !a) a = k; if (x + k < lim && M[n + k * st] === 1 && !b) b = k } if (a && b && a + b <= 3) M[n] = 2 }
      for (let n = 0; n < M.length; n++) if (M[n] === 2) M[n] = 1
      const seen = new Uint8Array(W * H); for (let n0 = 0; n0 < M.length; n0++) { if (!M[n0] || seen[n0]) continue; const Q = [n0]; seen[n0] = 1; let a = W, b = 0, c = H, d = 0, g = 0, thin = 0; for (let k = 0; k < Q.length; k++) { const n = Q[k], x = n % W, y = Math.floor(n / W); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); if (G[n]) g++; if (G[n] === 2) thin++; for (const [m, ok] of [[n - 1, x > 0], [n + 1, x < W - 1], [n - W, y > 0], [n + W, y < H - 1]] as [number, boolean][]) if (ok && M[m] && !seen[m]) { seen[m] = 1; Q.push(m) } }
        const w = (b - a + 1) * C, h = (d - c + 1) * C, low = z0 + c * C; if (w < 18 || w > 150 || h < 24 || h > 170 || a < 2 || b > W - 3 || d > H - 3 || Q.length < .78 * (b - a + 1) * (d - c + 1)) continue
        const paint = g > Q.length * .4, door = !paint && h >= 84 && h <= 160 && w >= 36 && low < ground + 26; if (door) {} else if (!paint && h >= 84 && low < ground + 26 || !paint && (w > 112 || h > 128) || !paint && low < ground + 14) continue
        let ring = 0, all = 0; const look = (x: number, y: number) => { all++; if (y >= 0 && on(y * W + x)) ring++ }; for (let x = a; x <= b; x++) { look(x, c - 2); look(x, d + 2) } for (let y = c; y <= d; y++) { look(a - 2, y); look(b + 2, y) } if (ring < all * .72) continue
        const u = u0 + (a + b + 1) / 2 * C, F: number[] = []; for (const n of Q) if (G[n]) F.push(D[n]); const v = paint && F.length ? Math.max(...F) : wall, p: V3 = [nx * v - ny * u, ny * v + nx * u, low]
        if (doors.some(q => p[0] > q[0] - 20 && p[0] < q[3] + 20 && p[1] > q[1] - 20 && p[1] < q[4] + 20 && low < q[5] && low + h > q[2] + 4)) continue
        const old = R.findIndex(q => Math.abs(((q.yaw - yaw + 540) % 360) - 180) < 50 && Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < Math.max(20, Math.min(q.w, w) * .6) && q.p[2] < low + h - 8 && low < q.p[2] + q.h - 8), score = ring / all + (paint ? .5 : 0) + w * h / 1e5, N = { key: '', p: p.map(x => Math.round(x * 4) / 4) as V3, yaw, w, h, hole: paint ? 0 : 12, ...(paint && thin > g / 2 ? { thru: true } : {}), ...(door ? { door } : {}), s: score }
        if (old < 0) R.push(N); else if (R[old].s < score) R[old] = N } } }
  R.sort((a, b) => a.yaw - b.yaw || a.p[2] - b.p[2] || a.p[0] - b.p[0] || a.p[1] - b.p[1]); return R.map(({ s: _s, ...q }) => ({ ...q, key: `${q.yaw}_${q.p.map(x => Math.round(x / 4)).join('_')}` }))
}

/** the same window on a building that was pulled larger or smaller */
export const pulledSpot = (q: WinSpot, k: V3): WinSpot => ({ ...q, p: [q.p[0] * k[0], q.p[1] * k[1], q.p[2] * k[2]], w: q.w * (Math.abs(Math.cos(q.yaw * Math.PI / 180)) > .7 ? k[1] : k[0]), h: q.h * k[2] })
/** is there something solid in the window, so nobody sees or shoots through */
export const shutTight = (q: WinSpot, s: WinSet) => q.hole === 0 && !q.thru || !!s.pane && s.pane !== 'none' && !smashes(s.pane) || s.shut === 'closed' && !s.move
/** pane and shutters of one window, in the coordinates of its building */
export function dress(q: WinSpot, s: WinSet, trim = ''): Brush[] {
  const R: Brush[] = [], w = q.w / 2, X = new Xf(q.yaw - 90, q.p), add = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, sh: string, whole = true) => { if (x1 - x0 < .5) return; const b = box(x0, y0, z0, x1, y1, z1, sh); if (whole) b.fit = [x1 - x0, z1 - z0]; R.push(b.moved(X)) }
  trim ||= FRAMES.find(x => x.id === s.frame)?.sh ?? ''
  const pane = PANES.find(x => x.id === s.pane), leaf = LEAVES.find(x => x.id === s.leaf) ?? LEAVES[0], face = q.hole ? 0 : .8 // a picture on the wall is covered from outside
  // in a real hole the pane goes a little under the frame, or the sky shows through the crack
  const u = q.hole ? 2 : 0; if (pane) add(-w - u, w + u, q.hole ? -3 : -1, q.hole ? -1 : .8, -u, q.h + u, pane.sh)
  // these pictures are of real glass for the engine: soldiers see and shoot through it. Something solid stands inside the pane
  if (pane && /\/glass@/.test(pane.sh)) add(-w - u, w + u, q.hole ? -2.4 : -.4, q.hole ? -1.6 : .4, -u, q.h + u, 'common/blackish', false)
  if (smashes(s.pane) && q.hole) {
    const wood = 'normandy/trim/wood@trim_beam1', y0 = -5, y1 = -2.6, bar = (a: number, b: number, c: number, d: number) => add(a, b, y0, y1, c, d, wood, false), m = q.h / 2
    // the frame in the wall, thicker than the sash that stands in it, and a sill on both sides
    const out = (a: number, b: number, c: number, d: number, f = -7.5, g = -1) => add(a, b, f, g, c, d, wood, false); out(-w - 1, -w + 2, 0, q.h); out(w - 2, w + 1, 0, q.h); out(-w + 2, w - 2, q.h - 2, q.h); out(-w + 2, w - 2, 0, 2, -8.5, .5)
    bar(-w + 2, -w + 4.2, 2, q.h - 2); bar(w - 4.2, w - 2, 2, q.h - 2); bar(-w + 4.2, w - 4.2, 2, 4.6); bar(-w + 4.2, w - 4.2, q.h - 4.2, q.h - 2); if (s.pane === SMASH) { bar(-1.1, 1.1, 4.6, q.h - 4.2); bar(-w + 4.2, -1.1, m - 1.1, m + 1.1); bar(1.1, w - 4.2, m - 1.1, m + 1.1) }
    // only its two large faces are seen, the edges are inside the wood
    const b = box(-w + 3, -4.1, 3, w - 3, -3.5, q.h - 3, CLEAR); for (const f of b.faces) { const [n] = planeOf(f.p); if (Math.abs(n[1]) < .5) f.sh = 'common/caulk' } const v = b.moved(X); v.smash = q.key; R.push(v)
  }
  if (trim) { const o = 3; add(-w - 5, -w, -1, 2, 0, q.h, trim, false); add(w, w + 5, -1, 2, 0, q.h, trim, false); add(-w - 8, w + 8, -1, o, q.h, q.h + 7, trim, false); add(-w - 8, w + 8, -1, o + 1, -5, 0, trim, false) }
  if (s.shut === 'closed' && s.move) for (const e of [-1, 1]) { // two leaves on hinges, each with its half of the picture
    const b = box(e < 0 ? -w + .2 : .1, face + .1, .2, e < 0 ? -.1 : w - .2, face + 1.5, q.h - .2, leaf.sh); b.fit = [w, q.h]; if (leaf.pair) for (const f of b.faces) { const [n] = planeOf(f.p); if (Math.abs(n[2]) < .5) f.half = -n[1] * e > 0 ? 1 : 0 }
    const m = b.moved(X); m.shut = q.key + (e < 0 ? '/l' : '/r'); R.push(m)
  } else if (s.shut === 'closed') { if (leaf.pair) add(-w, w, face, face + 1.6, 0, q.h, leaf.sh); else { add(-w, -.2, face, face + 1.6, 0, q.h, leaf.sh); add(.2, w, face, face + 1.6, 0, q.h, leaf.sh) } }
  if (s.shut === 'open') { const l = Math.min(w, 34), g = trim ? 5 : 2; add(-w - g - l, -w - g, 0, 1.4, 0, q.h, leaf.sh); add(w + g, w + g + l, 0, 1.4, 0, q.h, leaf.sh) }
  if (s.cur) R.push(...curtain(q, s))
  return R
}
const SHUTTER = /shutter/i
/** is a point on the leaves the building itself has beside or in this window */
const onLeaf = (q: WinSpot, x: number, y: number, z: number) => { const r = q.yaw * Math.PI / 180, dx = x - q.p[0], dy = y - q.p[1], v = dx * Math.cos(r) + dy * Math.sin(r), u = -dx * Math.sin(r) + dy * Math.cos(r); return Math.abs(v) < 24 && Math.abs(u) < q.w * 1.05 + 10 && z > q.p[2] - 10 && z < q.p[2] + q.h + 10 }
const asked = (o: Obj, S: WinSpot[]) => S.filter(q => winOf(o, q.key).shut)
/** the shutters of the original building are left out where the user chose something else */
export function dropLeaves(o: Obj, S: WinSpot[], prims: Prim[]): Prim[] {
  const A = asked(o, S); if (!A.length) return prims
  return prims.filter(b => { const F = b instanceof Brush ? b.faces.map(f => f.sh) : [b.sh]; if (!F.some(s => SHUTTER.test(s)) || F.some(s => !SHUTTER.test(s) && !/^common|trim|wood/.test(s))) return true; const v = b instanceof Patch ? b.rows.flat().map(q => [q[0], q[1], q[2]]) : b.verts(); if (!v.length) return true; const c = [0, 1, 2].map(k => (Math.min(...v.map(q => q[k])) + Math.max(...v.map(q => q[k]))) / 2); return !A.some(q => onLeaf(q, c[0], c[1], c[2])) })
}
/** the same for the picture in the editor */
export function dropLeafTris<T extends { sh: string; pos: number[]; nrm: number[]; uv: number[]; col?: number[] }>(o: Obj, S: WinSpot[], L: T[]): T[] {
  const A = asked(o, S); if (!A.length) return L
  return L.map(b => { if (!SHUTTER.test(b.sh)) return b; const n: T = { ...b, pos: [], nrm: [], uv: [], ...(b.col ? { col: [] } : {}) }; for (let i = 0; i < b.pos.length / 9; i++) { const p = b.pos.slice(i * 9, i * 9 + 9); if (A.some(q => onLeaf(q, (p[0] + p[3] + p[6]) / 3, (p[1] + p[4] + p[7]) / 3, (p[2] + p[5] + p[8]) / 3))) continue; n.pos.push(...p); n.nrm.push(...b.nrm.slice(i * 9, i * 9 + 9)); n.uv.push(...b.uv.slice(i * 6, i * 6 + 6)); if (b.col) n.col!.push(...b.col.slice(i * 3, i * 3 + 3)) } return n })
}
/** a window of its own: it hangs on a wall and looks along its yaw */
export const freeSpot = (o: Obj): WinSpot => ({ key: '', p: [0, 0, 0], yaw: 0, w: Math.max(16, o.d.w ?? 48), h: Math.max(16, o.d.h ?? 72), hole: o.d.pane === 'none' ? 12 : 0 })
export const freeWindow = (o: Obj) => dress(freeSpot(o), { pane: o.d.pane ?? 'curtain', shut: o.d.shut ?? 'none', leaf: o.d.leaf, move: o.d.move }, o.d.frame === false ? '' : 'normandy/trim/rock@windowborder_7')
/** names for the list: by side, counted from the left as one looks at that side */
export function nameWindows(S: WinSpot[], house: boolean): Map<string, L> {
  const R = new Map<string, L>(), N: L[] = [['Ön', 'Front'], ['Sağ', 'Right'], ['Arka', 'Back'], ['Sol', 'Left']], G = new Map<string, WinSpot[]>(); if (!house) { S.forEach((q, i) => R.set(q.key, [`${i + 1}. pencere`, `Window ${i + 1}`])); return R }
  for (const q of S) { const s = Math.round(((q.yaw + 90) % 360) / 90) % 4, f = q.key.split('-')[1] ?? 0, k = `${/^a/.test(q.key) ? 'a' : ''}${s}-${f}`; (G.get(k) ?? G.set(k, []).get(k)!).push(q) }
  for (const [k, l] of G) { const [, a, s, f] = k.match(/^(a?)(\d)-(\d+)$/)!; l.sort((x, y) => { const r = x.yaw * Math.PI / 180, u = (q: WinSpot) => -q.p[0] * Math.sin(r) + q.p[1] * Math.cos(r); return u(x) - u(y) }); l.forEach((q, i) => { const n = l.length > 1 ? ` ${i + 1}` : ''; R.set(q.key, [`${a ? 'Ek bina, ' + N[+s][0].toLocaleLowerCase('tr') : N[+s][0]} pencere${n}${+f ? `, ${f}. kat` : ''}`, `${a ? 'Extension, ' + N[+s][1].toLowerCase() : N[+s][1]} window${n}${+f ? `, floor ${f}` : ''}`]) }) }
  return R
}
