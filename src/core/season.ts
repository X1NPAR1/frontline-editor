/** Winter: the whole map in snow. Nothing the user placed is changed: roads, walls, roofs, trees, sandbags and uniforms are exchanged
 *  for their winter looks when the map is drawn and when it is built, after what the snowy missions of the game use. Summer brings everything back. */
import { Brush, Patch, planeOf } from './mapfile.ts'
import type { Prim } from './mapfile.ts'
import { CARDS } from './plants.ts'
import { ROCKS } from './rock.ts'
import { roadLook } from './roadtex.ts'
import { BASES, LINEMAT } from './world.ts'
import type { L, Obj, Project, Terrain } from './schema.ts'

export const SNOW = 'belgium/ground/snow@1024lightfill', SNOWSOFT = 'belgium/ground/snow_1024lightfill', TRODDEN = 'belgium/ground/snow@footpath_solid', SNOWROAD = 'belgium/ground/snow@1024lightfill_road'
export const isWinter = (p: { season?: string }) => p.season === 'winter'
const white = (sh: string) => /snow|winter/i.test(sh)

// ---- ground: the base turns white, grass disappears, yards and tracks stay as trodden snow
const EARTH: Record<string, string> = { 'normandy/ground/a_grass1b': SNOWSOFT, 'normandy/ground/dirt_oldpacked': 'fe/ground_trodden', 'normandy/ground/dirt_earthbase': 'fe/ground_snowleaf', 'normandy/road/asphalt_road01': 'fe/ground_trodden', 'fe/ground_gravel': 'fe/ground_trodden', 'fe/ground_stones': 'fe/ground_snowrubble', 'russia/ground/brickrubble1_russia': 'fe/ground_snowrubble' }
export function winterTerrain(t: Terrain): Terrain { const [b, ...r] = t.paint; return { ...t, paint: [white(b) ? b : SNOW, ...r.map(q => EARTH[q] ?? q)], ...(t.slope ? { slope: EARTH[t.slope] ?? t.slope } : {}) } }

// ---- things that grow; '' : not there in winter
const TREES: Record<string, string> = {
  grasstuft: '', grasstuft2: '', grasstuft3: '', grasstuft_small3: '', fullspikeyshrub: 'brush_gnarly', genericshrub: 'brush_gnarly', roundfullshrub: 'brush_gnarly', tallshrub: 'brush_gnarly',
  tallskinnytreea: 'tree_wintertree1', fulltreea: 'tree_wintertree2', tallleafytreenormal: 'tree_wintertree1', tallleafytreetall: 'tree_wintertree2', largeheavytreea: 'tree_wintertree2', tree_towntree1: 'tree_wintertree1', tree_towntree2: 'tree_wintertree2',
  pine: 'tree_winter_pine', tree_pine_mid: 'tree_winter_pine', tree_shortpine: 'tree_winter_shortpine', hurtgentallpine: 'tree_winter_tallfir', tree_tallfir: 'tree_winter_tallfir', tree_firhighbranch: 'tree_winter_firhighbranch', tree_shortspruce: 'tree_shortspruce_winter', tree_tallspruce: 'tree_spruce_winter',
}
/** the winter model of a thing; null: it is not there in winter */
export function winterModel(n: string): string | null {
  const l = n.toLowerCase(), t = TREES[l]; if (t !== undefined) return t || null
  if (/^grass/.test(l)) return null; if (white(l)) return n
  let m = /^(sandbags_(?:long|short|corner|curved|end01|end02))(?:_stalingrad)?$/.exec(l); if (m) return m[1] + '_winter'
  m = /^barrel_(black|green|grey|tan)[12]?$/.exec(l); if (m) return { black: 'barrel_black2snowy', green: 'barrel_green2snowy', grey: 'barrel_grey_snowy', tan: 'barrel_tan_snowy' }[m[1]]!
  if (/^minen(\d|clear|path|fake[12])$/.test(l)) return n + '_snow'
  return { static_vehicle_tank_tiger: 'static_vehicle_tank_tiger_snow', germanhelmet: 'germanhelmet_winter' }[l] ?? n
}
const FLAT: Record<string, string> = { leafy: 'snowwood', bocage: 'snowwood', wood: 'snowwood', grove: 'copse', oak: 'snowtree', oak2: 'snowtree', pinewall: 'snowfirs', firs: 'copse2', bare: 'snowwood', hedge: '', hedge2: '' }
const flat = (l?: string[]) => { if (!l?.length) return l; const r = [...new Set(l.map(k => FLAT[k] ?? k).filter(k => k && CARDS[k]))]; return r.length ? r : ['snowwood'] }

// ---- pictures on walls and roofs
const WALLS: [RegExp, string][] = [
  [/dirtywhite_wall/, 'russia/walls/concrete@stalin1_brt'], [/brick@wtornwall_lg1b?$/, 'normandy/walls/brick@damagedwall1_p4'],
  [/brick@(redbrick1|churchwall2)$/, 'belgium/walls/brick@damagedwall1_p5'], [/concrete@bunkerext$/, 'belgium/walls/concrete@bunkerext_snow'], [/concrete@exterior_holwall1$/, 'belgium/walls/concrete@holwall1_snow'], [/tinroof|corrugated(steel|metal)/, 'belgium/walls/metal@glvnzd_pntdsiding1snow'],
  [/wood@barndoor1$/, 'belgium/doors/wood_clampy@barndoor1snow'], [/metal@hoteldenmark_doorext1a$/, 'belgium/doors/metal@hdsnowy_doorext1a'], [/glass_nosight@window(1c|2b|1a_int)$/, 'belgium/windows/glass@snowywindow1'],
]
/** the winter picture of a face; up: how far it looks to the sky, 1 is level */
export function winterFace(sh: string, up: number): string {
  const l = sh.toLowerCase(); if (/^(common|sky|sfx|fe|decals)\//.test(l) || white(l)) return sh
  if (up > .2 && /roof|shingle|slate/.test(l) && !/masked|ceiling/.test(l)) return /tinroof|metal|corrugated/.test(l) ? 'belgium/walls/metal@glvnzd_pntdsiding1snow' : /bunker|concrete|tar/.test(l) || up > .97 ? SNOW : /slate|wood|rock/.test(l) ? 'belgium/roofs/snow@rooftop_tt2' : 'belgium/roofs/snow@rooftop_tt1'
  if (up > .7 && /\/walls\/|sidewalk|stalin1|grass|hedge/.test(l)) return SNOW
  if (/\/ground\/|grass|foliage_masked@bushwall|hedge/.test(l)) return /masked|clamp/.test(l) ? sh : up > .5 ? SNOW : /grass|hedge/.test(l) ? 'belgium/ground/snow@rubble_fill1' : sh
  if (Math.abs(up) < .7) for (const [r, t] of WALLS) if (r.test(l)) return t
  return sh
}
/** the same pieces with snow on them */
export function winterPrims<T extends Prim>(l: T[], size?: (sh: string) => [number, number]): T[] {
  return l.map(q => {
    if (q instanceof Patch) { const s = EARTH[q.sh] ?? (/@/.test(q.sh) ? winterFace(q.sh, 1) : q.sh); return s === q.sh ? q : new Patch(s, q.rows, q.res) as unknown as T }
    if (!(q instanceof Brush)) return q
    let any = false; const f = q.faces.map(f => { const s = winterFace(f.sh, planeOf(f.p)[0][2]); if (s === f.sh) return f; any = true; if (!q.fit || !size) return { ...f, sh: s }; /* one whole picture on the face: it stays whole though the new one has another size */ const a = size(f.sh), b = size(s), t = [...f.t]; for (const k of [0, 1]) { t[k] *= b[k] / a[k]; t[3 + k] *= a[k] / b[k] } return { ...f, sh: s, t } }); if (!any) return q
    const b = new Brush(f); for (const k of Object.keys(q)) if (k !== 'faces') (b as any)[k] = (q as any)[k]; return b as unknown as T
  })
}

/** the winter picture of a material of an original map: there only its name tells what it lies on */
export function winterStock(sh: string): string {
  const l = sh.toLowerCase(); if (/^sky\//.test(l)) return WINTERSKY.sky; if (white(l)) return sh; if (/foliage_clampy?@(treeline|bushline|woods)/.test(l)) return `belgium/foliage/foliage_${/clampy@/.test(l) ? 'clampy' : 'clamp'}@wintertreeline_c`; if (EARTH[l]) return EARTH[l].startsWith('fe/') ? SNOWSOFT : EARTH[l]
  if (/\/road\/|cobble|asphalt/.test(l)) return /masked|clamp|decal|edg|curb|_e$/.test(l) ? sh : /brick|cobble/.test(l) ? 'belgium/floors/brick_clampy@cobblestonesnow' : SNOWROAD
  if (/sidewalk/.test(l) && !/masked|clamp/.test(l)) return 'belgium/ground/snow@sidewalk_snow'
  return winterFace(sh, /roof|shingle|slate/.test(l) ? .5 : /\/ground\/|grass/.test(l) ? 1 : 0)
}
/** the winter materials of an original map, by their place in its list. Each gets a name of its own, for the game draws two materials of one name as one and
 *  mixes up their shapes; pictures and descriptions come from the user's own game */
export function winterNames(shaders: string[], A: { twin?(s: string): string | null; body?(s: string): string | null }): { names: string[]; twins: Record<string, string>; again: Record<string, string> } {
  const twins: Record<string, string> = {}, again: Record<string, string> = {}, names = shaders.map((sh, i) => {
    const w = winterStock(sh); if (w === sh || /^sky\//.test(w)) return w; const base = w.split('/').pop()!, at = base.indexOf('@'), n = `fe/${at > 0 ? base.slice(0, at + 1) : 'snow_'}w${i}`, body = A.body?.(w), file = body ? null : A.twin?.(w)
    if (body) again[n] = body; else if (file) twins[n] = file; else return sh; return n
  }); return { names, twins, again }
}
/** a built original map with those names in its list of materials, nothing else moves */
export function winterBsp(d: Uint8Array, names: string[], shaders: string[]): Uint8Array {
  const v = new DataView(d.buffer, d.byteOffset, d.byteLength), off = v.getInt32(12, true)
  names.forEach((w, k) => { if (w === shaders[k]) return; const o = off + k * 72; let n = ''; for (let i = 0; i < 64 && d[o + i]; i++) n += String.fromCharCode(d[o + i]); const t = (/^textures\//i.exec(n)?.[0] ?? '') + w; if (t.length > 63) return
    for (let i = 0; i < 64; i++) d[o + i] = i < t.length ? t.charCodeAt(i) : 0; if (/\/snow/.test(w)) v.setUint32(o + 64, (v.getUint32(o + 64, true) & ~0x1f00000 | 0x1300000) >>> 0, true) })
  return d
}

// ---- lines, roads, plants and men, as the user's own objects would be with winter chosen
const ROADW: Record<string, string> = { dirt: SNOWROAD, soft: TRODDEN, stone: 'belgium/ground/snow@road', asphalt: 'belgium/ground/snow@road' }
export function winterRoad(sh: string): string { return white(sh) || /wood@/.test(sh) ? sh : /earthbase/.test(sh) ? 'belgium/decals/decal@lightfootpath' : ROADW[roadLook(sh).g] ?? sh }
const SOFTLINE: Record<string, Record<string, any>> = { fence: { line: 'snowfence' }, hedge: { tex: SNOWSOFT, top: SNOW } }
export function winterObj(o: Obj): Obj {
  const d = o.d, w = (c: Record<string, any>): Obj => ({ ...o, d: { ...d, ...c } })
  switch (o.t) {
    case 'road': return w({ tex: winterRoad(d.tex || (LINEMAT[d.line] ?? LINEMAT.dirtroad).top), turn: d.tex && white(d.tex) ? d.turn : false, ...(d.wtex !== undefined || d.walk || d.line === 'kerbroad' ? { wtex: 'belgium/ground/snow@sidewalk_snow' } : {}) })
    case 'block': return d.shape === 'rock' && ROCKS.some(q => q.sh === d.tex) ? w({ tex: ROCKS[4].sh }) : o
    case 'wall': return d.line === 'card' && d.cross ? w({ cards: ['snowtree'] }) : d.line === 'card' ? w({ cards: flat(d.cards?.length ? d.cards : ['leafy']) }) : SOFTLINE[d.line] && !d.tex ? w(SOFTLINE[d.line]) : ['stone', 'brick', 'concrete'].includes(d.line) && !d.top ? w({ top: SNOW }) : o
    case 'edge': return w({ cards: flat(d.cards) })
    default: return o
  }
}
/** the winter uniform of a soldier type, if the game has one with the same weapon */
export function winterMan(id: string, has: (id: string) => boolean): string {
  if (/_snow_|_snowcommando_|^axis_snow/.test(id)) return id
  const t = [id.replace(/^ally_airborne_(.*?)(_82nd)?$/, 'ally_airborne_snow_$1'), id.replace('ally_british_commando_', 'ally_british_snowcommando_'), id.replace(/^ally_britishairborne_(enfield|sten|bren).*$/, 'ally_british_snowcommando_$1'), id.replace(/^ally_russianarmy_(?:recruit_)?/, 'ally_russianarmy_snow_'), id.replace(/^axis_(wehrmacht|waffen)_(clean_)?/, 'axis_snow_$1_')]
  return t.find(q => q !== id && has(q)) ?? id
}
const MAN = /^(ally|axis)_\w+$/
function dressed(v: any, has: (id: string) => boolean): any { if (typeof v === 'string') return MAN.test(v) ? winterMan(v, has) : v; if (Array.isArray(v)) return v.map(q => dressed(q, has)); if (v && typeof v === 'object') { let any = false; const r: any = {}; for (const [k, q] of Object.entries(v)) { r[k] = dressed(q, has); if (r[k] !== q) any = true } return any ? r : v } return v }
export const warm = (p: { env: Record<string, any> }) => p.env.winterMen !== false
/** the whole mission as it is in winter */
export function winterProject(p: Project, has: (id: string) => boolean): Project {
  if (!isWinter(p)) return p
  const m = warm(p), objs = p.objs.map(winterObj)
  return { ...p, terrain: p.base ? p.terrain : winterTerrain(p.terrain), objs: m ? dressed(objs, has) : objs, ...(m ? { events: dressed(p.events, has), scenes: p.scenes } : {}) }
}

// ---- the switch
export const WINTERSKY: Record<string, any> = { sky: 'sky/pavlov', sun: 1, suncolor: '#dfe6f0', sunyaw: 40, sunpitch: 35, amb: .42, ambcolor: '#dde4ee', fog: 6500, fogcolor: '#b9c0c8' }
const KEYS = Object.keys(WINTERSKY)
/** turns the season; the weather goes with it, and comes back as it was unless it was changed in the meantime */
export function setSeason(p: Project, to: 'winter' | '', ground = ''): Project {
  if ((p.season ?? '') === to) return p
  if (to) return { ...p, season: to, env: { ...p.env, ...WINTERSKY, summer: { ...Object.fromEntries(KEYS.map(k => [k, p.env[k]])), ...(ground ? { ground } : {}) } } }
  const { season: _s, ...q0 } = p, { summer: old, ...env } = p.env, { ground: g0, ...summer } = old ?? {}, q = !p.base && white(p.terrain.paint[0]) ? { ...q0, terrain: { ...p.terrain, paint: [g0 ?? BASES[1][0], ...p.terrain.paint.slice(1)] } } : q0, same = KEYS.every(k => p.env[k] === WINTERSKY[k])
  return { ...q, env: old && same ? { ...env, ...summer } : env } as Project
}
/** the base ground of the whole map; snow turns the map to winter, any other ground ends it */
export const setGround = (p: Project, sh: string, bare: boolean): Project => { const q = { ...p, terrain: { ...p.terrain, paint: [sh, ...(bare ? [] : p.terrain.paint.slice(1))], w: bare ? [] : p.terrain.w, ...(bare ? { auto: undefined } : {}) } }; return p.base ? q : setSeason(q, white(sh) ? 'winter' : '', p.terrain.paint[0]) }
export const SEASONS: ['' | 'winter', L, L][] = [['', ['İlkbahar, yaz', 'Spring, summer'], ['Çimen, yapraklı ağaç, toprak yol', 'Grass, leafy trees, dirt roads']], ['winter', ['Kış', 'Winter'], ['Kar, karlı çatı ve yol, çıplak ağaç', 'Snow on the ground, roofs and roads, bare trees']]]
