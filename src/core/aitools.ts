/** What a helper with artificial intelligence may do with the open map (the connection itself is in main/mcp.ts).
 *  Everything goes through the same tables as the interface: a setting that the table does not know, or a value it does not allow, is refused with a sentence that says what is allowed.
 *  Nothing in here touches a file, sends anything or starts the game. */
import { ACTS, CONDS, EVENTS } from './blocks.ts'
import type { Block } from './blocks.ts'
import type { Index } from './assets.ts'
import { newEvent, newObj } from './defaults.ts'
import { obstacleName, obstacleOf } from './obstacles.ts'
import { PRESET_HOUSES } from './presets.ts'
import { SCN } from './scenes.ts'
import { ENV, KINDS, VEH, defaults, tagsOf } from './schema.ts'
import type { Act, Cond, Ev, Field, L, Obj, Project, Vec } from './schema.ts'
import { plain } from './seek.ts'
import { AIMAX, AITOOLS } from './ailist.ts'

export interface AiCtx {
  p: Project; ix: Index; lang: 0 | 1
  /** size of a thing around its own point, not turned: x0, y0, x1, y1 */ foot: (o: Obj) => number[] | null
  /** height of the ground or the floor there; on an original map the one nearest below `near` */ ground: (x: number, y: number, near?: number) => number
  /** half the width of the map */ half: number
}
export class AiError extends Error { }
const bad = (m: string): never => { throw new AiError(m) }
const num = (v: any, what: string): number => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e6 ? v : bad(`${what} must be a number.`)
const str = (v: any, what: string, max = 200): string => typeof v === 'string' && v.length <= max ? v.replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ') : bad(`${what} must be text of at most ${max} letters.`)
const rec = (v: any, what: string): Record<string, any> => v === undefined ? {} : v && typeof v === 'object' && !Array.isArray(v) ? v : bad(`${what} must be an object.`)
const near = (n: string, l: string[]) => { const q = plain(n), h = l.filter(x => plain(x).includes(q) || q.includes(plain(x))).slice(0, 8); return h.length ? ` Did you mean: ${h.join(', ')}?` : '' }
/** settings a helper cannot write: they are made with the mouse in windows of their own */
const HARD = new Set(['acts', 'conds', 'seats', 'posts', 'keys', 'pairs', 'junk', 'tones', 'killzone', 'carsat', 'skill', 'pic'])
const LISTS = new Set(['refs', 'ais', 'species', 'cards'])
const KNOWN = (c: AiCtx, f: Field): string[] | null => f.f === 'model' ? c.ix.models.map(m => m.n) : f.f === 'ai' || f.f === 'ais' ? c.ix.ai.map(a => a.id) : f.f === 'sound' ? c.ix.sounds.map(s => s.name) : f.f === 'fx' ? c.ix.fx : f.f === 'anim' ? c.ix.anims : f.f === 'shader' ? c.ix.tex : null
const has = (l: string[]) => { let s = SETS.get(l); if (!s) SETS.set(l, s = new Set(l)); return s }, SETS = new WeakMap<string[], Set<string>>()
const known = new WeakMap<Index, Map<string, string[]>>()
const listOf = (c: AiCtx, f: Field): string[] | null => { const k = f.f === 'ais' ? 'ai' : f.f; let m = known.get(c.ix); if (!m) known.set(c.ix, m = new Map()); if (!m.has(k)) { const l = KNOWN(c, f); if (!l) return null; m.set(k, l) } return m.get(k)! }
function refOk(c: AiCtx, v: string): boolean { return !v || v[0] === '@' || (v[0] === '#' ? c.p.objs.some(o => tagsOf(o.d).includes(v.slice(1))) : c.p.objs.some(o => o.id === v.split(':')[0]) || c.p.events.some(e => e.id === v) || c.p.talks.some(t => t.id === v)) }
/** the skies are those of the game */
const optsOf = (c: AiCtx, f: Field): [string, L][] => f.k === 'sky' && !f.opts?.length ? c.ix.skies.map(s => [s, [s, s]]) : f.opts ?? []
/** one value, as the table allows it; a number outside of its limits is brought to the limit and told */
function value(c: AiCtx, f: Field, v: any, where: string, notes: string[]): any {
  const what = `${where}: "${f.k}"`
  if (HARD.has(f.f)) return bad(`${what} is set in a window of its own. Ask the user to do it.`)
  if (f.f === 'bool') return typeof v === 'boolean' ? v : bad(`${what} must be true or false.`)
  if (f.f === 'sel' || f.f === 'steps') { const l = optsOf(c, f); if (!l.length) return ['string', 'number'].includes(typeof v) ? v : bad(`${what} must be text.`); const h = l.find(o => String(o[0]) === String(v)); return h ? h[0] : bad(`${what} must be one of: ${l.slice(0, 60).map(o => JSON.stringify(o[0])).join(', ')}.`) }
  if (['num', 'range', 'opt', 'objn'].includes(f.f)) { if (f.f === 'opt' && v === null) return null; const n = num(v, what), lo = f.min ?? -1e6, hi = f.max ?? 1e6, q = Math.max(lo, Math.min(hi, f.f === 'objn' ? Math.round(n) : n)); if (q !== n) notes.push(`${what}: ${n} is outside ${lo}…${hi}, ${q} was used.`); return q }
  if (LISTS.has(f.f)) { if (!Array.isArray(v) || v.length > 60 || v.some(x => typeof x !== 'string')) return bad(`${what} must be a list of text.`); const l = f.f === 'ais' ? listOf(c, f) : null; for (const x of v) { if (l && !has(l).has(aiBase(x))) bad(`${what}: "${x}" is not a soldier of the game.${near(x, l)}`); if (f.f === 'refs' && !refOk(c, x)) bad(`${what}: there is no "${x}" on the map.`) } return [...v] }
  if (f.f === 'color') { if (Array.isArray(v) && Array.isArray(f.def) && v.length === f.def.length) return v.map((x, i) => num(x, `${what}[${i}]`)); return typeof v === 'string' && (f.def === undefined || typeof f.def === 'string') ? str(v, what, 40) : bad(`${what} must look like ${JSON.stringify(f.def)}.`) }
  if (f.f === 'text' || f.f === 'long') return str(v, what, f.f === 'long' ? 2000 : 200)
  const s = str(v, what, 200); if (f.f === 'ref') return refOk(c, s) ? s : bad(`${what}: there is no "${s}" on the map. Give an id from list_objects, "@player" or "#group".`)
  const l = listOf(c, f); if (l && s && !has(l).has(f.f === 'ai' ? aiBase(s) : s) && !s.startsWith('wav:')) bad(`${what}: the game has no "${s}".${near(s, l)} Use search.`)
  return s
}
const aiBase = (s: string) => s.split('+')[0]
function values(c: AiCtx, fs: Field[], v: any, where: string, notes: string[]): Record<string, any> {
  const o: Record<string, any> = {}; for (const [k, x] of Object.entries(rec(v, `${where}: settings`))) { const f = fs.find(q => q.k === k); if (!f) bad(`${where} has no setting "${k}".${near(k, fs.map(q => q.k))} Call describe to see them.`); o[k] = value(c, f!, x, where, notes) } return o
}
const round = (n: number) => Math.round(n * 10) / 10
/** what a table says, short enough to be read */
function told(f: Field, c: AiCtx, d?: Record<string, any>) {
  const now = d ? f.get ? f.get(d) : d[f.k] ?? f.def : undefined
  return { key: f.k, label: f.l[c.lang], type: HARD.has(f.f) ? 'only by hand' : f.f === 'range' || f.f === 'num' || f.f === 'opt' ? 'number' : f.f === 'bool' ? 'true or false' : LISTS.has(f.f) ? `list of ${f.f}` : f.f, ...(f.to ? { points_to: f.to } : {}), ...(f.min !== undefined ? { min: f.min } : {}), ...(f.max !== undefined ? { max: f.max } : {}), ...(f.unit ? { unit: f.unit === 'birim' ? 'game units' : f.unit === 'sn' ? 'seconds' : f.unit } : {}), ...(f.opts && !HARD.has(f.f) ? { options: Object.fromEntries(optsOf(c, f).slice(0, 60).map(o => [String(o[0]), o[1][c.lang]])) } : {}), ...(f.w && typeof f.w !== 'function' ? { true: f.w[0][c.lang], false: f.w[1][c.lang] } : {}), ...(d ? { value: now } : f.def !== undefined ? { default: f.def } : {}), ...(f.help ? { help: f.help[1].slice(0, 240) } : {}) }
}
const nameOf = (o: Obj, c: AiCtx) => o.name || (o.t === 'prop' ? String(o.d.model) : o.t === 'vehicle' ? VEH[o.d.veh]?.l[c.lang] : '') || KINDS[o.t].l[c.lang]
const absolute = (o: Obj): number[][] => { const a = o.yaw * Math.PI / 180, s = Math.sin(a), k = Math.cos(a); return ((o.d.pts ?? []) as number[][]).map(q => [round(o.p[0] + q[0] * k - q[1] * s), round(o.p[1] + q[0] * s + q[1] * k)]) }
export function brief(o: Obj, c: AiCtx) { const f = KINDS[o.t].poly ? null : c.foot(o); return { id: o.id, kind: o.t, name: nameOf(o, c), x: round(o.p[0]), y: round(o.p[1]), ...(o.p[2] ? { [c.p.base ? 'z' : 'up']: round(o.p[2]) } : {}), yaw: round(o.yaw), ...(f ? { size: [round(f[2] - f[0]), round(f[3] - f[1])] } : {}), ...(o.d.model && o.name ? { model: o.d.model } : {}), ...(KINDS[o.t].poly ? { points: absolute(o).slice(0, 40) } : {}), ...(o.locked ? { locked: true } : {}), ...(o.hidden ? { switched_off: true } : {}) } }
/** corners of the ground it stands on */
const corners = (o: Obj, f: number[]) => { const a = o.yaw * Math.PI / 180, s = Math.sin(a), k = Math.cos(a); return [[f[0], f[1]], [f[2], f[1]], [f[2], f[3]], [f[0], f[3]]].map(([x, y]) => [o.p[0] + x * k - y * s, o.p[1] + x * s + y * k]) }
/** do two turned boxes share ground? a hand's breadth does not count */
export function meet(A: number[][], B: number[][], slack = 3): boolean {
  for (const P of [A, B]) for (let i = 0; i < 2; i++) { const e = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], l = Math.hypot(e[0], e[1]) || 1, n = [e[0] / l, e[1] / l], r = (Q: number[][]) => { const v = Q.map(q => q[0] * n[0] + q[1] * n[1]); return [Math.min(...v), Math.max(...v)] }, a = r(A), b = r(B); if (a[1] - slack < b[0] || b[1] - slack < a[0]) return false }
  return true
}
const SOLID = new Set(['house', 'building', 'prop', 'vehicle', 'flak', 'block', 'rock', 'rubble'])
/** what a thing stands in */
export function clash(o: Obj, objs: Obj[], c: AiCtx): string[] {
  if (!SOLID.has(o.t)) return []; const f = c.foot(o); if (!f) return []; const A = corners(o, f), out: string[] = []
  for (const q of objs) { if (q.id === o.id || q.hidden || !SOLID.has(q.t) || Math.abs(q.p[2] - o.p[2]) > 120) continue; if (Math.hypot(q.p[0] - o.p[0], q.p[1] - o.p[1]) > 3000) continue; const b = c.foot(q); if (b && meet(A, corners(q, b))) out.push(`${nameOf(q, c)} (${q.id})`); if (out.length > 5) break }
  return out
}
function inside(c: AiCtx, x: number, y: number, what: string) { if (!c.p.base && (Math.abs(x) > c.half || Math.abs(y) > c.half)) bad(`${what}: ${round(x)}, ${round(y)} lies outside of the map. It reaches from ${-c.half} to ${c.half}.`) }
function height(c: AiCtx, x: number, y: number, q: Record<string, any>, now?: number): number { const up = q.up === undefined ? 0 : num(q.up, 'up'); if (!c.p.base) return q.up === undefined && now !== undefined ? now : up; return c.ground(x, y, q.floor_z === undefined ? now : num(q.floor_z, 'floor_z')) + up }
function points(c: AiCtx, v: any, what: string): number[][] { if (!Array.isArray(v) || v.length < 2 || v.length > 400) return bad(`${what}: "points" needs 2 to 400 corners.`); return v.map((q, i) => { if (!Array.isArray(q) || q.length < 2) bad(`${what}: corner ${i + 1} must be [x, y].`); const x = num(q[0], `corner ${i + 1}`), y = num(q[1], `corner ${i + 1}`); inside(c, x, y, what); return [Math.round(x), Math.round(y)] }) }
/** kinds that belong to something else or to the original map, and are made by their own tools */
const NOTPUT = new Set(['cut', 'part', 'ent', 'live', 'brk'])
function piece(c: AiCtx, put: string): { t: string; d: Record<string, any>; name: string } {
  const [g, ...r] = put.split(':'), n = r.join(':')
  if (g === 'model') { const m = c.ix.models.find(q => q.n === n); if (!m) return bad(`The game has no model "${n}".${near(n, c.ix.models.map(q => q.n))} Use search.`); const z = obstacleOf(n)?.z; return { t: 'prop', d: { model: n, ...(z ? { z } : {}) }, name: '' } }
  if (g === 'house') { const h = PRESET_HOUSES.find(q => q.id === n) ?? bad(`There is no ready house "${n}". Use search.`); return { t: 'house', d: structuredClone(h.d), name: h.l[c.lang] } }
  if (g === 'building') { const b = c.ix.buildings.find(q => q.id === n && !q.old) ?? bad(`There is no original building "${n}". Use search.`); return { t: 'building', d: { b: n }, name: b.name[c.lang] } }
  if (g === 'vehicle') return Object.hasOwn(VEH, n) ? { t: 'vehicle', d: { veh: n }, name: '' } : bad(`There is no vehicle "${n}". There are: ${Object.keys(VEH).join(', ')}.`)
  if (g === 'soldier') return c.ix.ai.some(q => q.id === n) ? { t: 'soldier', d: { ai: n }, name: '' } : bad(`The game has no soldier "${n}".${near(n, c.ix.ai.map(q => q.id))} Use search.`)
  if (g === 'scene') { const s = SCN.find(q => q.id === n) ?? bad(`There is no scene "${n}". Use search.`); return { t: 'live', d: { scn: n }, name: s.l[c.lang] } }
  if (g === 'kind') return Object.hasOwn(KINDS, n) && !NOTPUT.has(n) ? { t: n, d: {}, name: '' } : bad(`"${n}" cannot be placed. Kinds: ${Object.keys(KINDS).filter(k => !NOTPUT.has(k)).join(', ')}.`)
  return bad(`"${put}" is not understood. Use the "put" of a search result, for example "model:well".`)
}
const TABLE: Record<string, Record<string, Block>> = { event: EVENTS, condition: CONDS, step: ACTS }
/** script of one's own is written by the user, never by a helper */
const BYHAND = new Set(['code'])
function block(c: AiCtx, tab: string, q: any, where: string, notes: string[]) { const t = str(q?.type, `${where}: type`, 60); if (BYHAND.has(t)) bad('Script lines are written by the user only.'); const B = Object.hasOwn(TABLE[tab], t) ? TABLE[tab][t] : bad(`There is no ${tab} "${t}".${near(t, Object.keys(TABLE[tab]))} Call describe with what "${tab}".`); return { t, a: { ...defaults(B.f), ...values(c, B.f, q.settings, `${where} "${t}"`, notes) } } }
/** what has to be chosen but is still empty */
const open = (tab: string, q: { t: string; a: Record<string, any> }): string[] => TABLE[tab][q.t].f.filter(f => (!f.show || f.show(q.a)) && !f.opt && ((f.f === 'ref' && !q.a[f.k]) || (f.f === 'refs' && !q.a[f.k]?.length))).map(f => f.k)

export interface AiOut { out: any; /** the changed map */ p?: Project; /** what was made or changed, to show it */ ids?: string[]; /** things to delete, the program does it itself */ drop?: string[]; dropEv?: string; /** for the message on the screen */ say?: L }

export function runAi(name: string, a: Record<string, any>, c: AiCtx): AiOut {
  const { p } = c, notes: string[] = []; a = rec(a, 'The arguments')
  const own = AITOOLS.find(t => t.name === name) ?? bad(`There is no tool "${name}".`); for (const k of Object.keys(a)) if (!Object.hasOwn(own.inputSchema.properties, k)) bad(`${name} has no argument "${k}".`)
  for (const k of own.inputSchema.required) if (a[k] === undefined) bad(`${name} needs "${k}".`)
  if (name === 'read_map') {
    const n: Record<string, number> = {}; for (const o of p.objs) n[o.t] = (n[o.t] ?? 0) + 1
    const pl = p.objs.find(o => o.t === 'player')
    return { out: { title: p.title, built_on: p.base ? { original_map: p.base, note: 'The original map itself is not in list_objects. Look at it with take_picture.' } : 'own ground', ...(p.base ? {} : { reaches: { from: -c.half, to: c.half }, ground: p.terrain.paint[0], hills: p.terrain.h.some(z => z) }), units: '39.37 units = 1 metre; x east, y north; yaw 0 east, 90 north', player_start: pl ? brief(pl, c) : null, objects: Object.fromEntries(Object.entries(n).map(([k, v]) => [k, { count: v, name: KINDS[k].l[c.lang] }])), groups: [...new Set(p.objs.flatMap(o => tagsOf(o.d)))].slice(0, 60), events: p.events.length } }
  }
  if (name === 'list_objects') {
    const w = a.words === undefined ? '' : plain(str(a.words, 'words')), at = a.x !== undefined || a.y !== undefined ? [num(a.x, 'x'), num(a.y, 'y')] : null, r = a.within === undefined ? 1e9 : num(a.within, 'within'), skip = Math.max(0, Math.round(a.skip === undefined ? 0 : num(a.skip, 'skip'))), lim = Math.max(1, Math.min(200, Math.round(a.limit === undefined ? 60 : num(a.limit, 'limit')))); if (a.kind !== undefined && !Object.hasOwn(KINDS, String(a.kind))) bad(`There is no kind "${a.kind}". Kinds: ${Object.keys(KINDS).join(', ')}.`)
    const far = (o: Obj) => { const P = KINDS[o.t].poly ? absolute(o) : [o.p]; return Math.min(...(P.length ? P : [o.p]).map(q => Math.hypot(q[0] - at![0], q[1] - at![1]))) }, l = p.objs.filter(o => (!a.kind || o.t === a.kind) && (!w || plain([nameOf(o, c), o.name, o.d.model, o.d.group, o.d.ai, o.id].join(' ')).includes(w)) && (!at || far(o) <= r)); if (at) l.sort((x, y) => far(x) - far(y))
    return { out: { found: l.length, objects: l.slice(skip, skip + lim).map(o => brief(o, c)), ...(skip + lim < l.length ? { next_skip: skip + lim } : {}) } }
  }
  const obj = (id: any): Obj => p.objs.find(o => o.id === id) ?? bad(`There is no object "${id}" on the map.`)
  if (name === 'get_object') { const o = obj(a.id); return { out: { ...brief(o, c), about: KINDS[o.t].desc[1], settings: KINDS[o.t].fields.filter(f => !f.show || f.show({ ...defaults(KINDS[o.t].fields), ...o.d })).map(f => told(f, c, o.d)) } } }
  if (name === 'describe') {
    if (a.what === 'map') return { out: { settings: ENV.map(f => told(f, c, p.env)) } }
    if (a.what === 'object') { if (a.name === undefined) return { out: Object.fromEntries(Object.entries(KINDS).filter(([k]) => !NOTPUT.has(k)).map(([k, K]) => [k, `${K.l[c.lang]}: ${K.desc[1]}`])) }; const K = Object.hasOwn(KINDS, a.name) ? KINDS[a.name] : bad(`There is no kind "${a.name}".`); return { out: { name: K.l[c.lang], about: K.desc[1], needs_points: !!K.poly, settings: K.fields.map(f => told(f, c)) } } }
    const T = TABLE[a.what] ?? bad('"what" must be object, event, condition, step or map.'); if (a.name === undefined) return { out: Object.fromEntries(Object.entries(T).filter(([k]) => !BYHAND.has(k)).map(([k, b]) => [k, `${b.l[c.lang]}: ${b.s[1]}`])) }
    const B = Object.hasOwn(T, a.name) ? T[a.name] : bad(`There is no ${a.what} "${a.name}".${near(String(a.name), Object.keys(T))}`); return { out: { name: B.l[c.lang], sentence: B.s[1], settings: B.f.map(f => told(f, c)) } }
  }
  if (name === 'search') {
    const W = plain(str(a.words, 'words')).split(/[\s_]+/).filter(Boolean), lim = Math.max(1, Math.min(100, Math.round(a.limit === undefined ? 25 : num(a.limit, 'limit')))); if (!W.length) bad('Give at least one word.')
    const R: { g: string; put?: string; value?: string; name: string; s: string }[] = [], add = (g: string, id: string, l: string, more = '') => { if (!a.in || a.in === g) R.push({ g, ...(g === 'texture' || g === 'sound' ? { value: id } : { put: `${g}:${id}` }), name: l, s: plain(`${id.replace(/[_/@]/g, ' ')} ${l} ${more}`) }) }
    for (const h of PRESET_HOUSES) add('house', h.id, h.l[c.lang], h.l.join(' ') + ' house ev bina'); for (const b of c.ix.buildings) if (!b.old) add('building', b.id, b.name[c.lang], b.name.join(' ') + ' ' + b.tags.join(' ') + ' bina'); for (const [k, v] of Object.entries(VEH)) add('vehicle', k, v.l[c.lang], v.l.join(' ')); for (const q of c.ix.ai) add('soldier', q.id, q.name[c.lang], q.name.join(' ') + ' ' + q.team); for (const s of SCN) add('scene', s.id, s.l[c.lang], s.l.join(' '))
    for (const [k, K] of Object.entries(KINDS)) if (!NOTPUT.has(k)) add('kind', k, K.l[c.lang], K.l.join(' ')); for (const m of c.ix.models) if (m.cat !== 'hidden') { const l = obstacleName(m.n); add('model', m.n, l ? l[c.lang] : m.n.replace(/_/g, ' '), (l?.join(' ') ?? '') + ' ' + (obstacleOf(m.n)?.more ?? '')) }
    if (a.in === 'texture') for (const x of c.ix.tex) add('texture', x, x); if (a.in === 'sound') for (const s of c.ix.sounds) add('sound', s.name, s.name, s.kind)
    const rank = (s: string) => { const w = s.split(/\s+/); return W.reduce((n, q) => n + (w.includes(q) ? 3 : w.some(x => x.startsWith(q)) ? 2 : s.includes(q) ? 1 : -99), 0) }, hit = R.map(r => ({ r, n: rank(r.s) })).filter(q => q.n > 0).sort((x, y) => y.n - x.n || x.r.s.length - y.r.s.length)
    return { out: { found: hit.length, results: hit.slice(0, lim).map(({ r: { s: _s, g, ...q } }) => ({ group: g, ...q })), ...(hit.length ? {} : { hint: 'Nothing found. Names of models are English; try another word.' }) } }
  }
  const many = (v: any, k: string): any[] => Array.isArray(v) && v.length && v.length <= AIMAX ? v : bad(`"${k}" must be a list with 1 to ${AIMAX} entries.`)
  if (name === 'place_objects') {
    const q = { ...p }, made: Obj[] = []; for (const [i, z] of many(a.objects, 'objects').entries()) {
      const where = `Object ${i + 1}`, w = piece({ ...c, p: { ...q, objs: [...p.objs, ...made] } }, str(rec(z, where).put, `${where}: put`)), K = KINDS[w.t], d = { ...w.d, ...values({ ...c, p: { ...q, objs: [...p.objs, ...made] } }, K.fields, z.settings, where, notes) }, nm = z.name === undefined ? w.name : str(z.name, 'name', 80); let o: Obj
      if (K.poly && z.points !== undefined) { const P = points(c, z.points, where); o = newObj(q, w.t, [P[0][0], P[0][1], c.p.base ? height(c, P[0][0], P[0][1], z) : 0], 0, { ...d, pts: P.map(v => [v[0] - P[0][0], v[1] - P[0][1]]) }, nm) }
      else { if (K.poly) bad(`${where}: ${w.t} is a drawn line and needs "points".`); const x = Math.round(num(z.x, `${where}: x`)), y = Math.round(num(z.y, `${where}: y`)); inside(c, x, y, where); const lift = d.z && !p.base ? +d.z : 0; delete d.z; o = newObj(q, w.t, [x, y, height(c, x, y, z) + lift + (w.t === 'light' && z.up === undefined ? 110 : 0)] as Vec, z.yaw === undefined ? 0 : num(z.yaw, 'yaw'), d, nm) }
      made.push(o)
    }
    const pl = made.filter(o => o.t === 'player'); if (pl.length > 1) bad('There is only one player start.'); const objs = [...(pl.length ? p.objs.filter(o => o.t !== 'player') : p.objs), ...made]
    return { p: { ...q, objs }, ids: made.map(o => o.id), say: made.length === 1 ? [`${nameOf(made[0], { ...c, lang: 0 })} kondu.`, `${nameOf(made[0], { ...c, lang: 1 })} was placed.`] : [`${made.length} nesne kondu.`, `${made.length} objects were placed.`], out: { placed: made.map(o => brief(o, c)), ...(notes.length ? { notes } : {}) } }
  }
  if (name === 'change_objects') {
    const M = new Map<string, Obj>(); for (const z of many(a.objects, 'objects')) {
      const o = M.get(z?.id) ?? obj(z?.id), moves = ['x', 'y', 'up', 'floor_z', 'yaw', 'points'].some(k => z[k] !== undefined); if (moves && o.locked) bad(`"${nameOf(o, c)}" (${o.id}) is locked by the user and does not move.`)
      let d = { ...o.d, ...values(c, KINDS[o.t].fields, z.settings, `${nameOf(o, c)} (${o.id})`, notes) }, at = o.p, yaw = z.yaw === undefined ? o.yaw : num(z.yaw, 'yaw')
      if (z.points !== undefined) { if (!KINDS[o.t].poly) bad(`${o.id} has no points.`); const P = points(c, z.points, o.id); at = [P[0][0], P[0][1], o.p[2]]; yaw = 0; d = { ...d, pts: P.map(v => [v[0] - P[0][0], v[1] - P[0][1]]) } }
      else if (z.x !== undefined || z.y !== undefined || z.up !== undefined) { const x = z.x === undefined ? o.p[0] : num(z.x, 'x'), y = z.y === undefined ? o.p[1] : num(z.y, 'y'); inside(c, x, y, o.id); at = [x, y, height(c, x, y, z, o.p[2])] }
      M.set(o.id, { ...o, p: at, yaw, d, name: z.name === undefined ? o.name : str(z.name, 'name', 80) })
    }
    const objs = p.objs.map(o => M.get(o.id) ?? o), L = [...M.values()]
    return { p: { ...p, objs }, ids: L.map(o => o.id), say: [`${L.length} nesne değişti.`, `${L.length} ${L.length === 1 ? 'object was' : 'objects were'} changed.`], out: { changed: L.map(o => brief(o, c)), ...(notes.length ? { notes } : {}) } }
  }
  if (name === 'delete_objects') { const l = many(a.ids, 'ids').map(obj), stay = l.filter(o => o.locked), go = l.filter(o => !o.locked); return { drop: go.map(o => o.id), say: [`${go.length} nesne silindi.`, `${go.length} ${go.length === 1 ? 'object was' : 'objects were'} deleted.`], out: { deleted: go.map(o => o.id), ...(stay.length ? { locked_and_kept: stay.map(o => o.id) } : {}) } } }
  if (name === 'change_map') { const v = values(c, ENV, a.settings, 'Map', notes); if (!Object.keys(v).length) bad('Give at least one setting.'); return { p: { ...p, env: { ...p.env, ...v } }, say: ['Işık ve hava değişti.', 'Light and weather were changed.'], out: { now: v, ...(notes.length ? { notes } : {}) } } }
  if (name === 'list_events') { const k = Math.max(0, Math.round(a.skip === undefined ? 0 : num(a.skip, 'skip'))); return { out: { found: p.events.length, events: p.events.slice(k, k + 40).map(e => ({ id: e.id, name: e.name, when: { type: e.on.t, settings: e.on.a }, ...(e.also?.length ? { also_when: e.also.map(o => ({ type: o.t, settings: o.a })), all_needed: !!e.all } : {}), conditions: e.conds, steps: e.acts.map(s => ({ type: s.t, settings: s.a })), ...(e.enabled ? {} : { switched_off: true }) })), ...(k + 40 < p.events.length ? { next_skip: k + 40 } : {}) } } }
  if (name === 'add_event') {
    const on = block(c, 'event', rec(a.when, 'when'), 'when', notes), also = (a.also_when === undefined ? [] : many(a.also_when.length ? a.also_when : [null], 'also_when')).map((z, i) => block(c, 'event', z, `also_when ${i + 1}`, notes)), cs: Cond[] = (a.conditions === undefined ? [] : many(a.conditions.length ? a.conditions : [null], 'conditions')).map((z, i) => ({ ...block(c, 'condition', z, `condition ${i + 1}`, notes), ...(z.not === true ? { not: true } : {}) })), as: Act[] = many(a.steps, 'steps').map((z, i) => ({ ...block(c, 'step', z, `step ${i + 1}`, notes), ...(z.do_not_wait === true ? { bg: true } : {}) }))
    const left = [...open('event', on).map(k => `when: "${k}"`), ...also.flatMap((q, i) => open('event', q).map(k => `also_when ${i + 1}: "${k}"`)), ...cs.flatMap((q, i) => open('condition', q).map(k => `condition ${i + 1}: "${k}"`)), ...as.flatMap((q, i) => open('step', q).map(k => `step ${i + 1}: "${k}"`))]; if (left.length) bad(`Still to be chosen: ${left.join('; ')}.`)
    const q = { ...p }, e: Ev = { ...newEvent(q, on.t, on.a, str(a.name, 'name', 80)), ...(also.length ? { also, all: a.all_needed === true } : {}), conds: cs, any: a.any_condition === true, acts: as, repeat: a.repeat === true, delay: a.delay === undefined ? 0 : Math.max(0, Math.min(600, num(a.delay, 'delay'))), y: Math.max(0, ...p.events.map(z => z.y + 260)) }
    return { p: { ...q, events: [...p.events, e] }, say: [`“${e.name}” olayı eklendi.`, `The event “${e.name}” was added.`], out: { id: e.id, name: e.name, ...(notes.length ? { notes } : {}) } }
  }
  if (name === 'delete_event') { const e = p.events.find(q => q.id === a.id) ?? bad(`There is no event "${a.id}".`); return { dropEv: e.id, say: [`“${e.name}” olayı silindi.`, `The event “${e.name}” was deleted.`], out: { deleted: e.id } } }
  return bad(`${name} is done by the program itself.`)
}
