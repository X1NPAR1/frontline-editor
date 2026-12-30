/** Original maps of the game as editable starting points. Geometry and light stay as they are, everything that lives in the map becomes an object of the project. */
import { brushesIn, cutLumps, inside, leaves, takes, type Box, type Cuts } from './cut.ts'
import { Bsp } from './bsp.ts'
import { layOf } from './fill.ts'
import type { V3 } from './mapfile.ts'
import { VEH, defaults, KINDS } from './schema.ts'
import type { Obj, Project, Vec } from './schema.ts'
import { newProject } from './defaults.ts'

export const BASEMAPS: { m: string; side: 'us' | 'uk' | 'ru'; l: [string, string] }[] = [
  { m: 'training', side: 'us', l: ['Camp Toccoa (eğitim)', 'Camp Toccoa (training)'] }, { m: 'pathfinder', side: 'us', l: ['Ste. Mère-Église (gece inişi)', 'Ste. Mère-Église (night drop)'] }, { m: 'burnville', side: 'us', l: ['Ste. Mère-Église (gece)', 'Ste. Mère-Église (night)'] }, { m: 'dawnville', side: 'us', l: ['Ste. Mère-Église (gündüz)', 'Ste. Mère-Église (day)'] },
  { m: 'carride', side: 'us', l: ['Normandiya yolu', 'Normandy route'] }, { m: 'brecourt', side: 'us', l: ['Brécourt Malikânesi', 'Brécourt Manor'] }, { m: 'chateau', side: 'us', l: ['Alp şatosu', 'Alps chateau'] }, { m: 'powcamp', side: 'us', l: ['Esir kampı', 'P.O.W. camp'] }, { m: 'hurtgen', side: 'us', l: ['Festung Recogne', 'Festung Recogne'] }, { m: 'rocket', side: 'us', l: ['V-2 roket üssü', 'V-2 rocket site'] },
  { m: 'pegasusnight', side: 'uk', l: ['Pegasus Köprüsü (gece)', 'Pegasus Bridge (night)'] }, { m: 'pegasusday', side: 'uk', l: ['Pegasus Köprüsü (gündüz)', 'Pegasus Bridge (day)'] }, { m: 'dam', side: 'uk', l: ['Eder Barajı', 'Eder dam'] }, { m: 'truckride', side: 'uk', l: ['Kamyonla kaçış', 'Truck ride'] }, { m: 'airfield', side: 'uk', l: ['Hava alanı kaçışı', 'Airfield escape'] }, { m: 'ship', side: 'uk', l: ['Tirpitz zırhlısı', 'Battleship Tirpitz'] },
  { m: 'stalingrad', side: 'ru', l: ['Stalingrad', 'Stalingrad'] }, { m: 'redsquare', side: 'ru', l: ['Kızıl Meydan', 'Red Square'] }, { m: 'trainstation', side: 'ru', l: ['Tren istasyonu', 'Train station'] }, { m: 'sewer', side: 'ru', l: ['Stalingrad kanalizasyonu', 'Stalingrad sewers'] }, { m: 'pavlov', side: 'ru', l: ["Pavlov'un Evi", "Pavlov's House"] }, { m: 'factory', side: 'ru', l: ['Varşova fabrikası', 'Warsaw factory'] }, { m: 'railyard', side: 'ru', l: ['Varşova garı', 'Warsaw railyard'] }, { m: 'tankdrivecountry', side: 'ru', l: ['Oder kırları (tank)', 'Oder country (tank)'] }, { m: 'tankdrivetown', side: 'ru', l: ['Oder kasabası (tank)', 'Oder town (tank)'] }, { m: 'berlin', side: 'ru', l: ['Berlin, Reichstag', 'Berlin, Reichstag'] },
  { m: 'credits', side: 'us', l: ['Kapanış sahnesi', 'Credits scene'] },
]
const num = (s: string | undefined, d: number) => s === undefined || !Number.isFinite(+s) ? d : +s
const vec = (s?: string): V3 => { const v = (s ?? '0 0 0').trim().split(/\s+/).map(Number); return [v[0] || 0, v[1] || 0, v[2] || 0] }
type Ent = Record<string, string>
/** Entities the project does not touch: light, soldier path points, mine fields, things that belong to a stock explosion. */
export function keepRaw(e: Ent) {
  const c = e.classname ?? ''
  if (c === 'worldspawn' || /^(light|corona|info_grenade_hint)/.test(c) || /^node_/.test(c)) return true
  if (/^trigger_/.test(c)) return e.targetname === 'minefield' || c === 'trigger_hurt' && !e.targetname
  return !!e.model && !!(e.script_exploder || /^exploder/.test(e.targetname ?? ''))
}
/** entities that stay untouched when the whole mission is opened */
export const rawWhole = (e: Ent) => e.classname === 'worldspawn' || /^(light|corona|node_)/.test(e.classname ?? '')
const r2 = (v: number) => Math.round(v * 100) / 100
/** place of an entity; brush parts without a place of their own use the middle of their box */
export function entPlace(b: Bsp, e: Ent): { p: V3; yaw: number; mid?: V3; box?: number[] } {
  const a = e.angles ? vec(e.angles) : [0, num(e.angle, 0), 0], o = vec(e.origin), m = e.model?.startsWith('*') ? b.models[+e.model.slice(1)] : null
  if (!m) return { p: o.map(r2) as V3, yaw: a[1] }
  const mid = [0, 1, 2].map(i => i === 2 ? m.mins[2] : (m.mins[i] + m.maxs[i]) / 2) as V3; return { p: o.map((v, i) => r2(v + mid[i])) as V3, yaw: 0, mid, box: [m.maxs[0] - m.mins[0], m.maxs[1] - m.mins[1], m.maxs[2] - m.mins[2]].map(r2) }
}
/** the entity list of the original mission with the changes of the user */
export function wholeEnts(b: Bsp, objs: Obj[]): Ent[] {
  const by = new Map<number, Obj[]>(); for (const o of objs) if (o.t === 'ent' && !o.hidden) (by.get(o.d.i) ?? by.set(o.d.i, []).get(o.d.i)!).push(o)
  return b.ents.flatMap((e, i) => rawWhole(e) ? [e] : (by.get(i) ?? []).map(o => { const w = entPlace(b, e), k: Ent = { ...o.d.keys0 }, d = o.p.map((v, j) => v - w.p[j]); if (d.some(v => Math.abs(v) > .02)) { const q = vec(e.origin); k.origin = q.map((v, j) => r2(v + d[j])).join(' ') } if (!w.box && Math.abs(((o.yaw - w.yaw + 540) % 360) - 180) > .02) { const a = vec(e.angles); k.angles = `${a[0]} ${r2(o.yaw)} ${a[2]}`; delete k.angle } return k }))
}
export function importWhole(A: Src, map: string): Project {
  const p = importBase(A, map, { men: false }), b = A.bsp(map); p.objs = []; p.whole = true; p.gsc = {}; p.map = map; p.env.fog = 0; p.env.ambient = ''; p.start.weapons = []; p.next = b.ents.length + 1
  b.ents.forEach((e, i) => { if (rawWhole(e)) return; const w = entPlace(b, e); p.objs.push({ id: 'e' + i, t: 'ent', name: e.targetname || '', p: w.p as Vec, yaw: ((w.yaw % 360) + 360) % 360, d: { i, keys0: { ...e }, ...(w.box ? { box: w.box, mid: w.mid, n: +e.model.slice(1) } : {}) }, stock: true }) })
  return p
}
export interface Src { bsp(m: string): Bsp; text(n: string): string | null; weapon(cls: string): string | null; hasAi(id: string): boolean; hasAlias(n: string): boolean }
export function importBase(A: Src, map: string, opt: { men: boolean }): Project {
  const b = A.bsp(map), info = BASEMAPS.find(q => q.m === map), p = newProject(info?.l[0] ?? map, 2); p.base = map; p.map = 'yeni_' + map; p.terrain = { n: 2, cell: 131072, h: [0, 0, 0, 0], paint: p.terrain.paint, w: [] }
  const add = (t: string, at: V3, yaw: number, d: Record<string, any>, name = '') => { const o: Obj = { id: 'o' + p.next++, t, name, p: at.map(v => Math.round(v * 100) / 100) as Vec, yaw: ((Math.round(yaw * 100) / 100) % 360 + 360) % 360, d: { ...defaults(KINDS[t].fields), ...d }, stock: true }; p.objs.push(o); return o }
  for (const e of b.ents) {
    if (keepRaw(e)) continue
    const c = e.classname, at = vec(e.origin), a = e.angles ? vec(e.angles) : [0, num(e.angle, 0), 0], m = (e.model ?? '').replace(/^xmodel\//, '')
    if (c === 'info_player_start') { if (!p.objs.some(o => o.t === 'player')) add('player', at, a[1], {}).stock = false }
    else if (c === 'script_vehicle' || /^info_vehicle|^script_(origin|struct|vehicle)|^trigger|^info_|^actor_/.test(c)) {
      if (!opt.men) continue
      if (c.startsWith('actor_') && !(num(e.spawnflags, 0) & 1) && A.hasAi(c.slice(6))) add('soldier', at, a[1], { ai: c.slice(6), count: 1, task: 'hold', radius: 400 }).stock = false
      else if (c === 'script_vehicle') { const v = Object.keys(VEH).find(k => VEH[k].model === m); if (v && !(num(e.spawnflags, 0) & 1)) add('vehicle', at, a[1], { veh: v, crew: 0, driver: false, fire: 'never', mgfire: 'never' }).stock = false }
    }
    else if (m.startsWith('*')) { const q = b.models[+m.slice(1)]; if (!q || !(q.ns || q.nb)) continue; add('part', at, a[1], { n: +m.slice(1), pitch: a[0], roll: a[2], door: /door/i.test((e.targetname ?? '') + (e.script_noteworthy ?? '')) }, '') }
    else if (c === 'misc_mg42') add('mg', at, a[1], { manned: false, arc: Math.max(10, Math.min(90, num(e.leftarc, 60))), h: e.weaponinfo?.match(/stand|duck|prone/)?.[0] ?? 'stand' })
    else if (/^(weapon|item|ammo)_/.test(c)) { const w = c.startsWith('item_') ? c : A.weapon(c); if (w) add('item', at, a[1], { item: w }) }
    else if (m) add('prop', at, a[1], { model: m, scale: num(e.modelscale, 1), solid: false, fit: 'off', pitch: a[0], roll: a[2], live: c === 'script_model' })
  }
  const g = A.text(`maps/${map}.gsc`)?.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\(float\)/g, '') ?? '', cf = g.match(/setcullfog\s*\(([^;]*?)\)\s*;/i)?.[1], ef = g.match(/setexpfog\s*\(([^;]*?)\)\s*;/i)?.[1], hx = (v: number[]) => '#' + v.map(x => Math.max(0, Math.min(255, Math.round(x * 255))).toString(16).padStart(2, '0')).join('')
  const nums = (cf ?? ef ?? '').split(',').map(s => Number(s.replace(/[()\s]/g, ''))); if (cf && nums.slice(0, 5).every(Number.isFinite)) { p.env.fog = nums[1]; p.env.fogcolor = hx(nums.slice(2, 5)) } else if (ef && nums.slice(0, 4).every(Number.isFinite)) { p.env.fog = Math.min(30000, Math.round(3 / nums[0] / 250) * 250); p.env.fogcolor = hx(nums.slice(1, 4)) } else p.env.fog = 0
  const amb = [...g.matchAll(/ambientplay\s*\(\s*"([^"]+)"/gi)].map(m => m[1].toLowerCase()).find(n => A.hasAlias(n)); p.env.ambient = amb ?? ''; p.env.music = ''
  if (info) p.start.weapons = info.side === 'us' ? ['m1garand', 'thompson', 'colt', 'fraggrenade'] : info.side === 'uk' ? ['enfield', 'sten', 'colt', 'fraggrenade'] : ['mosin_nagant', 'ppsh', 'luger', 'stielhandgranate']
  return p
}

/** Where people can stand: triangles that face up, in a grid. */
export class Floor {
  private g = new Map<string, number[]>(); private t: number[] = []; static S = 128
  add(p: ArrayLike<number>, idx?: ArrayLike<number>) {
    const n = idx ? idx.length : p.length / 3, I = (k: number) => (idx ? idx[k] : k) * 3
    for (let k = 0; k + 2 < n; k += 3) {
      const a = I(k), b = I(k + 1), c = I(k + 2), ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz); if (l < 1 || Math.abs(nz) / l < .55) continue
      const q = this.t.length; this.t.push(p[a], p[a + 1], p[a + 2], p[b], p[b + 1], p[b + 2], p[c], p[c + 1], p[c + 2])
      const S = Floor.S, x0 = Math.floor(Math.min(p[a], p[b], p[c]) / S), x1 = Math.floor(Math.max(p[a], p[b], p[c]) / S), y0 = Math.floor(Math.min(p[a + 1], p[b + 1], p[c + 1]) / S), y1 = Math.floor(Math.max(p[a + 1], p[b + 1], p[c + 1]) / S); if ((x1 - x0) * (y1 - y0) > 40000) continue
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { const key = x + ',' + y, r = this.g.get(key); r ? r.push(q) : this.g.set(key, [q]) }
    }
  }
  /** highest floor not above `top` */
  at(x: number, y: number, top = 1e9): number | null {
    let best = -1e9; const t = this.t
    for (const q of this.g.get(Math.floor(x / Floor.S) + ',' + Math.floor(y / Floor.S)) ?? []) {
      const ax = t[q], ay = t[q + 1], bx = t[q + 3] - ax, by = t[q + 4] - ay, cx = t[q + 6] - ax, cy = t[q + 7] - ay, d = bx * cy - by * cx; if (!d) continue
      const px = x - ax, py = y - ay, u = (px * cy - py * cx) / d, v = (bx * py - by * px) / d; if (u < -.001 || v < -.001 || u + v > 1.001) continue
      const z = t[q + 2] + u * (t[q + 5] - t[q + 2]) + v * (t[q + 8] - t[q + 2]); if (z <= top && z > best) best = z
    }
    return best > -1e8 ? best : null
  }
}
export interface Mesh { sh: string; lm: number; pos: Float32Array; uv: Float32Array; uv1: Float32Array; col: Uint8Array; idx: Uint32Array }
const HIDE = /^(common\/|sky\/|textures\/sky)/
export const NOFLOOR = /^(sky\/|common\/(?!clip$|clip_|clipfull|caulk))|water|fol?iage|treeline|decal|@?ivy/i
/** drawn triangles of one part, grouped by picture, light page and place */
export function meshes(b: Bsp, model: number, cell = 2048, only?: { box: Box; earth?: boolean; at: V3 }): Mesh[] {
  const M = b.models[model], v = b.v, vo = b.lump[7].off, io = b.lump[8].off, so = b.lump[6].off, G = new Map<string, { sh: string; lm: number; pos: number[]; uv: number[]; uv1: number[]; col: number[]; idx: number[]; map: Map<number, number> }>()
  for (let s = M.fs; s < M.fs + M.ns; s++) {
    const q = b.soups[s], sh = b.shaders[q.sh]; if (!sh || HIDE.test(sh)) continue; const lm = v.getInt16(so + s * 16 + 2, true)
    for (let k = 0; k + 2 < q.ni; k += 3) {
      const I = [0, 1, 2].map(j => q.fv + v.getUint16(io + (q.fi + k + j) * 2, true)), x = v.getFloat32(vo + I[0] * 44, true), y = v.getFloat32(vo + I[0] * 44 + 4, true), key = `${q.sh}|${lm}|${cell ? Math.floor(x / cell) + ',' + Math.floor(y / cell) : ''}`
      let g = G.get(key); if (!g) G.set(key, g = { sh, lm, pos: [], uv: [], uv1: [], col: [], idx: [], map: new Map() })
      if (only && !(takes(sh, only.earth) && I.every(i => { const o = vo + i * 44; return inside(only.box, [v.getFloat32(o, true), v.getFloat32(o + 4, true), v.getFloat32(o + 8, true)], 0) }))) continue
      for (const i of I) { let n = g.map.get(i); if (n === undefined) { n = g.pos.length / 3; g.map.set(i, n); const o = vo + i * 44, f = (z: number) => v.getFloat32(o + z, true); g.pos.push(f(0) - (only?.at[0] ?? 0), f(4) - (only?.at[1] ?? 0), f(8) - (only?.at[2] ?? 0)); g.uv.push(f(12), f(16)); g.uv1.push(f(20), f(24)); g.col.push(v.getUint8(o + 40), v.getUint8(o + 41), v.getUint8(o + 42), v.getUint8(o + 43)) } g.idx.push(n) }
    }
  }
  return [...G.values()].map(g => ({ sh: g.sh, lm: g.lm, pos: new Float32Array(g.pos), uv: new Float32Array(g.uv), uv1: new Float32Array(g.uv1), col: new Uint8Array(g.col), idx: new Uint32Array(g.idx) }))
}
export function lightPages(b: Bsp): Uint8Array[] {
  const L = b.lump[1], n = Math.floor(L.len / 786432), out: Uint8Array[] = []; for (let i = 0; i < n; i++) { const d = new Uint8Array(512 * 512 * 4); for (let k = 0, o = L.off + i * 786432; k < d.length; k += 4, o += 3) { d[k] = b.v.getUint8(o); d[k + 1] = b.v.getUint8(o + 1); d[k + 2] = b.v.getUint8(o + 2); d[k + 3] = 255 } out.push(d) } return out
}
const NOTSOLID = /clipplayer|common\/(hint|skip|trigger|origin|water|portal|areaportal|lightgrid|clipmissile|clipfoliage)|^sky\/|^sfx\/|fol?iage|water/
/** planes of every solid of the map, for placing path points */
export function solidsOf(b: Bsp, C: Cuts['out'] = []): [V3, number][][] { const M = b.models[0], out: [V3, number][][] = [], gone = new Set(C.flatMap(q => brushesIn(b, q.box, q.earth))); for (let i = M.fb; i < M.fb + M.nb; i++) { if (gone.has(i)) continue; const f = b.faces(i); if (!f.some(q => NOTSOLID.test(q.sh))) out.push(f.map(q => [q.n, q.d])) } return out }
/** the ground laid where pieces left, ready to be drawn */
export const layMeshes = (b: Bsp, C: Cuts['out']): Mesh[] => layOf(b, C).flatMap(l => { if (!l) return []; const n = l.pos.length / 3, two = Array.from({ length: n }, () => l.uv1).flat(), col = Array.from({ length: n }, () => l.col).flat(); return [{ sh: b.shaders[l.sh], lm: l.lm, pos: new Float32Array(l.pos), uv: new Float32Array(l.uv), uv1: new Float32Array(two), col: new Uint8Array(col), idx: Uint32Array.from(l.tiles.flat()) }] })
export function floorOf(b: Bsp, C: Cuts['out'] = []): Floor { const f = new Floor(); for (const m of meshes(b, 0, 0)) if (!NOFLOOR.test(m.sh)) f.add(m.pos, stay(m, C)); if (C.length) for (const l of layOf(b, C)) if (l) f.add(new Float32Array(l.pos), Uint32Array.from(l.tiles.flat())); return f }
/** the triangles of a drawn group that are not taken out */
export const stay = (m: Mesh, C: Cuts['out']): Uint32Array => { if (!C.length) return m.idx; const l: number[] = []; for (let i = 0; i < m.idx.length; i += 3) if (!leaves(C, m.sh, m.pos, m.idx[i] * 3, m.idx[i + 1] * 3, m.idx[i + 2] * 3)) l.push(m.idx[i], m.idx[i + 1], m.idx[i + 2]); return l.length === m.idx.length ? m.idx : Uint32Array.from(l) }

/* ---- writing: the stock file with another entity list and extra solid parts */
export const entText = (l: Ent[]) => l.map(e => '{\n' + Object.entries(e).map(([k, v]) => `"${k}" "${v}"`).join('\n') + '\n}\n').join('') + '\0'
/** `ents` is the final list; models of the helper map are appended and `*n` of its entities shifted. Model 0 of the helper becomes one solid part. */
export function writeBsp(b: Bsp, ents: Ent[], add: Bsp | null, cuts?: Cuts): Uint8Array {
  const src = new Uint8Array(b.v.buffer, b.v.byteOffset, b.v.byteLength), L: Uint8Array[] = b.lump.map(l => src.slice(l.off, l.off + l.len)), list = ents.slice()
  if (cuts) { const n = cutLumps(b, L, cuts), m0 = b.models.length; for (let i = cuts.put.length; i < n; i++) list.splice(1, 0, { classname: 'script_brushmodel', model: '*' + (m0 + i), origin: '0 0 0', spawnflags: '1', targetname: 'fe_solid' }) }
  if (add) {
    const av = add.v, ab = new Uint8Array(av.buffer, av.byteOffset, av.byteLength), cat = (i: number, x: Uint8Array) => { const n = new Uint8Array(L[i].length + x.length); n.set(L[i]); n.set(x, L[i].length); L[i] = n }, raw = (i: number) => ab.slice(add.lump[i].off, add.lump[i].off + add.lump[i].len), lmOf = (s: number) => av.getInt16(add.lump[6].off + s * 16 + 2, true)
    const n0 = L[0].length / 72, lm0 = L[1].length / 786432, pl0 = L[2].length / 16, vx0 = L[7].length / 44, ix0 = L[8].length / 2, md0 = L[27].length / 48; let sp = L[6].length / 16, br = L[4].length / 4
    cat(0, raw(0)); if (add.soups.some((_, i) => lmOf(i) >= 0)) cat(1, raw(1)); cat(2, raw(2)); cat(7, raw(7)); cat(8, raw(8))
    const lv = new DataView(L[27].buffer, L[27].byteOffset, L[27].byteLength), last = (md0 - 1) * 48, leaf = lv.getInt32(last + 32, true) + lv.getInt32(last + 36, true), S: Uint8Array[] = [], B: Uint8Array[] = [], T: Uint8Array[] = [], M: Uint8Array[] = []; let any0 = false
    add.models.forEach((m, mi) => {
      const lo: V3 = [1e9, 1e9, 1e9], hi: V3 = [-1e9, -1e9, -1e9]; let nb = 0, ns = 0; const sp0 = sp, br0 = br
      for (let i = m.fb; i < m.fb + m.nb; i++) {
        const f = add.faces(i); if (!mi && f.every(q => /^sky\//.test(q.sh))) continue; const o = add.lump[3].off + add.firstSide[i] * 8, x = add.sideBox(i), k0 = add.numSides[i], s = new DataView(new ArrayBuffer(k0 * 8)), h = new DataView(new ArrayBuffer(4)); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], x[k]); hi[k] = Math.max(hi[k], x[k + 3]) }
        for (let k = 0; k < k0; k++) { if (k < 6) s.setFloat32(k * 8, av.getFloat32(o + k * 8, true), true); else s.setInt32(k * 8, av.getInt32(o + k * 8, true) + pl0, true); s.setInt32(k * 8 + 4, av.getInt32(o + k * 8 + 4, true) + n0, true) }
        h.setUint16(0, k0, true); h.setUint16(2, av.getUint16(add.lump[4].off + i * 4 + 2, true) + n0, true); S.push(new Uint8Array(s.buffer)); B.push(new Uint8Array(h.buffer)); nb++; br++
      }
      for (let s = m.fs; s < m.fs + m.ns; s++) {
        const q = add.soups[s]; if (/^sky\//.test(add.shaders[q.sh])) continue; const d = new DataView(new ArrayBuffer(16)), lm = lmOf(s); d.setInt16(0, q.sh + n0, true); d.setInt16(2, lm < 0 ? lm : lm + lm0, true); d.setInt32(4, q.fv + vx0, true); d.setInt16(8, q.nv, true); d.setUint16(10, q.ni, true); d.setInt32(12, q.fi + ix0, true); T.push(new Uint8Array(d.buffer)); ns++; sp++
        for (let k = 0; k < q.nv; k++) for (let c = 0; c < 3; c++) { const w = av.getFloat32(add.lump[7].off + (q.fv + k) * 44 + c * 4, true); lo[c] = Math.min(lo[c], w); hi[c] = Math.max(hi[c], w) }
      }
      if (!mi) any0 = nb + ns > 0; if (lo[0] > hi[0]) { lo.fill(0); hi.fill(0) }
      const d = new DataView(new ArrayBuffer(48)); for (let c = 0; c < 3; c++) { d.setFloat32(c * 4, lo[c] - 1, true); d.setFloat32(12 + c * 4, hi[c] + 1, true) } [sp0, ns, leaf, 0, br0, nb].forEach((x, k) => d.setInt32(24 + k * 4, x, true)); M.push(new Uint8Array(d.buffer))
    })
    const join = (l: Uint8Array[]) => new Uint8Array(Buffer.concat(l)); cat(3, join(S)); cat(4, join(B)); cat(6, join(T)); cat(27, join(M))
    if (n0 + add.shaders.length > 32000) throw new Error('too many materials')
    if (any0) list.splice(1, 0, { classname: 'script_brushmodel', model: '*' + md0, targetname: 'fe_solid' }) // before the path points, which drop onto it
    for (const e of add.ents) if (e.model?.startsWith('*')) list.push({ ...e, model: '*' + (md0 + +e.model.slice(1)) })
  }
  L[29] = Buffer.from(entText(list), 'latin1')
  let at = 8 + 33 * 8; const off: number[] = []; for (const l of L) { at = (at + 3) & ~3; off.push(at); at += l.length }
  const out = new Uint8Array(at), v = new DataView(out.buffer); out.set(src.subarray(0, 8)); L.forEach((l, i) => { v.setInt32(8 + i * 8, l.length, true); v.setInt32(12 + i * 8, off[i], true); out.set(l, off[i]) }); return out
}
