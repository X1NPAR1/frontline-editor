import { madeOf } from './curtain.ts'
import { lumDds } from './tint.ts'
import { OWNBUILD, ownPiece } from './ownbuild.ts'
import { OWNROAD } from './roadtex.ts'
import { OWNCARD, OWNDECAL, OWNMAT, ownShaders, solidTest } from './world.ts'
import { grounded } from './view.ts'
/** Index over the user's own game files. Nothing from the game is shipped with the editor. */
import { HEROES } from './schema.ts'
import { speeches } from './speech.ts'
import type { Speech } from './speech.ts'
import { Vfs } from './vfs.ts'
import { loadModel, parseXModel } from './xmodel.ts'
import type { XModel } from './xmodel.ts'
import { Bsp, cutBuilding } from './bsp.ts'
import type { Box6, Piece } from './bsp.ts'
import { decodeDDS, decodeTGA } from './image.ts'
import { Brush } from './mapfile.ts'
import { sidesOf } from './lean.ts'
import type { Prim } from './mapfile.ts'
import { findWindows } from './windows.ts'
import type { WinSpot } from './windows.ts'
import { toBatches } from './tris.ts'
import { CLOTHS } from './flags.ts'
import { WEAPONS } from './compile.ts'
import { dress, mend, type Mend } from './dress.ts'
import { oneFace } from './oneface.ts'
import { isOwn } from './ownmodel.ts'
import { parseXAnim, wayOf } from './xanim.ts'
import { startOf } from './scenes.ts'
import type { Start } from './scenes.ts'
import { qrot } from './xmodel.ts'
import type { Assets, ModelInfo } from './compile.ts'
import { floorOf, keepRaw, solidsOf } from './base.ts'
import { softTris, underTri } from './softfloor.ts'
import type { Floor } from './base.ts'
import type { Cuts } from './cut.ts'

/** Crumbs no thicker than a finger, mostly undrawn in the original too, stay but are not drawn: the compiler of the game throws a corner of such a face twice as far out, and a dark strip hangs in the air. */
export const crumbless = (l: Prim[]): Prim[] => l.map(b => { if (!(b instanceof Brush) || b.faces.length !== 6 || b.faces.filter(f => /^common\//.test(f.sh)).length < 3 || b.faces.every(f => /^common\//.test(f.sh))) return b; const V = b.verts(), D = [0, 1, 2].map(k => Math.max(...V.map(v => v[k])) - Math.min(...V.map(v => v[k]))).sort((x, y) => x - y); if (!(D[0] < 1.1 && D[1] < 2.1 && D[2] < 33)) return b; const q = Object.assign(new Brush(b.faces.map(f => ({ ...f, sh: 'common/caulk' }))), { detail: b.detail, lvl: b.lvl }); return q })
export interface BuildingDef { id: string; map: string; box: Box6; ground: number; name: [string, string]; tags: string[]; enter: boolean; yaw?: number; fix?: [number, number][]; mend?: Mend; /** still there for older maps, no longer offered */ old?: true }
export interface SoundRow { name: string; file: string; type: string; kind: 'voice' | 'music' | 'ambient' | 'sfx'; char: string; sub: string }
export interface AiType { id: string; team: 'axis' | 'allies'; name: [string, string]; weapon: string; models: string[]; gun: string }
export interface Index { models: { n: string; cat: string }[]; sounds: SoundRow[]; anims: string[]; fx: string[]; ai: AiType[]; heroes: { id: string; models: string[] }[]; skies: string[]; tex: string[]; buildings: BuildingDef[]; speech: Speech[] }
interface Shader { img: string; alpha: boolean; blend: boolean; add: boolean; two: boolean; env?: string }

const MCAT: [RegExp, string][] = [[/^shadow_|_animrig|^viewmodel|^fx|^tag_|^playerbody|^playerhead|^head_|^helmet|^hat|^ammo_|^dummy/, 'hidden'], [/^sandbags|^hedgehog|^obstacle_|^crossfence$|^minen/, 'barrier'], [/^vehicle|^c47|_plane|truck|tank_|jeep|^boat|horsa|condor|tram|train|barge|^car_|wagon|cart/, 'vehicle'], [/tree|bush|shrub|grass|foliage|hedge$|flower|plant|weed|vine|ivy|pine|log|stump|brush_/, 'nature'], [/sandbag|hedgehog|barbwire|obstacle|crate|barrel|ammo|explosive|bomb|mine|artillery|flak|mg42|cannon|turret|weapon|panzerfaust|mortar|radio|tent|trench|bunker|camo|parachute/, 'military'], [/chair|table|bed|desk|lamp|chandelier|book|cabinet|sofa|couch|stove|sink|piano|clock|bottle|plate|cup|pot|pan|candle|painting|picture|rug|dresser|shelf|shelves|bath|toilet|mirror|vase|phone|typewriter|globe|fireplace|curtain|pillow|crib|wine|food|bread|basket|bucket|broom|jug|kitchen/, 'indoor'], [/lightpost|streetlight|light_|sign|fence|gate|fountain|statue|bench|well|post|pole|wall|railing|grave|tomb|cross|hay|wheel|pipe|ladder|rubble|brick|debris|rock|stone/, 'outdoor'], [/^character|^airborne|^american|^british|^german|^russian|^soviet|body|soldier|wehrmact|waffen|falsch|kriegs|commando|civilian|^xmodel|corpse|dead/, 'people']]
export const modelCat = (n: string) => isOwn(n) ? 'own' : MCAT.find(c => c[0].test(n))?.[1] ?? 'other'

export class Game implements Assets {
  fs: Vfs; dir: string; private models = new Map<string, ModelInfo | null>(); private sizes = new Map<string, [number, number]>(); private bsps = new Map<string, Bsp>(); private pieces = new Map<string, Piece>(); private al = new Map<string, string[]>(); shaders = new Map<string, Shader>(); private bodies = new Map<string, string>(); defs: BuildingDef[]; idx?: Index
  /** package of a map from outside (guest.ts) */ guest: string
  constructor(dir: string, defs: BuildingDef[] = [], guest = '') { this.dir = dir; this.guest = guest; this.fs = new Vfs(dir, { stockOnly: true, guest }); this.defs = [...defs, ...OWNBUILD.map(q => q.d)]; this.readShaders(); this.readSounds() }
  private readShaders(only = '') {
    for (const [n, m] of Object.entries({ ...OWNMAT, ...OWNDECAL, ...Object.fromEntries(Object.entries(OWNROAD).map(([n, q]) => [n, q.sh])) })) this.shaders.set('textures/' + n, { img: `textures/${m}`, alpha: false, blend: true, add: false, two: false, env: undefined } as any)
    for (const [n, m] of Object.entries(OWNCARD)) this.shaders.set('textures/' + n, { img: `textures/${m}`, alpha: true, blend: false, add: false, two: false, env: undefined } as any)
    for (const [n, c] of Object.entries(CLOTHS)) this.shaders.set('textures/' + n, { img: c.img, alpha: !!c.cut, blend: false, add: false, two: !!c.two, env: undefined } as any)
    for (const f of only ? [only] : this.fs.list('scripts/', '.shader')) {
      const t = this.fs.text(f)!.replace(/\/\/.*$/gm, ''); let i = 0
      while (true) { const a = t.indexOf('{', i); if (a < 0) break; const name = t.slice(i, a).trim().split(/\s+/).pop()!; let d = 1, e = a + 1; while (d && e < t.length) { if (t[e] === '{') d++; else if (t[e] === '}') d--; e++ } const b = t.slice(a, e); i = e
        const img = [...b.matchAll(/\b(?:clampmap[xy]?|map|animmap\s+[\d.]+)\s+(?:clamp[xy]?\s+)?([\w@/.\-]+)/gi)].map(m => m[1]).find(m => !m.startsWith('$') && !/^clamp[xy]?$/i.test(m)) ?? b.match(/qer_editorimage\s+(\S+)/i)?.[1]
        if (name) this.bodies.set(name.toLowerCase().replaceAll('\\', '/'), b)
        if (name) this.shaders.set(name.toLowerCase().replaceAll('\\', '/'), { img: img ?? '', alpha: /alphafunc/i.test(b), blend: /blendfunc\s+(blend|gl_src_alpha)/i.test(b), add: /blendfunc\s+(add|gl_one\s+gl_one)/i.test(b), two: /cull\s+(none|disable|twosided)/i.test(b), env: b.match(/skyparms\s+(env\/\S+)/i)?.[1].toLowerCase() }) }
    }
  }
  /** every table names its own columns, so rows are put into one order first */
  private readSounds() {
    const C = ['name', 'sequence', 'file', 'vol_min', 'vol_max', 'pitch_min', 'pitch_max', 'dist_min', 'dist_max', 'channel', 'type', 'probability', 'loop', 'masterslave', 'loadspec', 'subtitle'], split = (r: string) => (r.match(/("[^"]*"|[^,]*)(,|$)/g) ?? []).map(q => q.replace(/,$/, '').replace(/"/g, '').trim())
    for (const f of this.fs.list('soundaliases/', '.csv')) { let H: number[] | null = null; for (const r of this.fs.text(f)!.split(/\r?\n/)) { const c = split(r), n = c[0].toLowerCase(); if (n === 'name') { const h = c.map(q => q.toLowerCase()); H = C.map(q => h.indexOf(q)); continue } if (!H || !/^[a-z0-9_][\w.\- ]*$/.test(n)) continue; const v = H.map(k => k < 0 ? '' : (c[k] ?? '').replaceAll(',', ' ')); v[0] = n; if (!v[2]) continue; (this.al.get(n) ?? this.al.set(n, []).get(n)!).push(v.join(',')) } }
  }
  /** models of the user, one package each */
  addOwn(files: string[]) { for (const f of files) { const n = f.replace(/^.*[\\/]/, '').replace(/\.pk3$/i, ''); if (!isOwn(n) || this.fs.has('xmodel/' + n)) continue; try { this.fs.add(f) } catch { continue } this.models.delete(n); this.hulls.delete(n); if (this.fs.has(`scripts/${n}.shader`)) this.readShaders(`scripts/${n}.shader`); this.idx?.models.push({ n, cat: 'own' }) } }
  alias(n: string) { return this.al.get(n.toLowerCase()) ?? null }
  /** how a man moves while an animation plays, every twentieth of a second */
  animWay(n: string): [number, number][] { const b = this.fs.read('xanim/' + n); return b ? wayOf(parseXAnim(b)) : [] }
  /** how long an animation lasts, in seconds */
  animSecs(n: string): number { const b = this.fs.read('xanim/' + n); if (!b) return 0; const x = parseXAnim(b); return x.fps ? x.frames / x.fps : 0 }
  /** where an animation puts its man */
  animStart(n: string): Start { const b = this.fs.read('xanim/' + n); return startOf(b ? parseXAnim(b) : null) }
  /** the boxes of the table two men play at, and the crate one of them sits on, seen from the origin of the scene */
  tableOf(rig: string, node: string, tag: string): number[][] {
    const rd = (x: string) => this.fs.read(x), out = new Map<string, number[]>(); try {
      const m = loadModel(rig, rd), n = loadModel(node, rd).bones.find(b => b.name.toLowerCase() === tag.toLowerCase()); if (!n) return []
      for (const s of m.surfs) { const k = s.bone.length / (s.pos.length / 3); for (let v = 0; v < s.pos.length / 3; v++) { const name = m.bones[s.bone[v * k]].name, q = qrot(n.wrot, [s.pos[v * 3], s.pos[v * 3 + 1], s.pos[v * 3 + 2]]).map((c, i) => c + n.wpos[i]), b = out.get(name) ?? [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; out.set(name, b); for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], q[i]); b[i + 3] = Math.max(b[i + 3], q[i]) } } }
    } catch { return [] }
    return [...out.values()].filter(b => b[2] < 4 && [0, 1, 2].every(i => b[i + 3] - b[i] > 12))
  }
  hasAnim(n: string) { return this.fs.has('xanim/' + n) && !!this.animTree(n) }
  private trees?: Map<string, string>
  /** the list a figure uses: the large one of the soldiers cannot be given to a model while the game runs */
  figTree(n: string): string | null { if (!this.small) { this.small = new Map(); for (const x of this.fs.list('animtrees/').filter(q => q.endsWith('.atr') && !q.includes('generic_human')).sort()) { const b = this.fs.read(x); if (b) for (const w of Buffer.from(b).toString('latin1').replace(/\/\/.*/g, '').toLowerCase().match(/[a-z_][a-z0-9_]*/g) ?? []) if (!this.small.has(w)) this.small.set(w, x.replace(/^animtrees\//, '').replace(/\.atr$/, '')) } } return this.small.get(n.toLowerCase()) ?? null }
  private small?: Map<string, string>
  /** a soldier can only play what his own list names; figures may use the lists of the original missions */
  animTree(n: string): string | null {
    if (!this.trees) { this.trees = new Map(); for (const x of this.fs.list('animtrees/').filter(q => q.endsWith('.atr')).sort((a, b) => +b.includes('generic_human') - +a.includes('generic_human'))) { const b = this.fs.read(x); if (b) for (const w of Buffer.from(b).toString('latin1').replace(/\/\/.*/g, '').toLowerCase().match(/[a-z_][a-z0-9_]*/g) ?? []) if (!this.trees.has(w)) this.trees.set(w, x.replace(/^animtrees\//, '').replace(/\.atr$/, '')) } }
    return this.trees.get(n.toLowerCase()) ?? null
  }
  private solids = new Map<string, [number, number]>()
  /** sides the map compiler makes of the solid parts of a thing, straight or turned */
  solid(n: string, yaw: number): number {
    let c = this.solids.get(n); if (!c) { const t = this.fs.read('collmaps/' + n + '.map')?.toString('latin1') ?? '', L = [...t.matchAll(/\{\s*((?:\([^\n]*\n\s*)+)\}/g)].map(m => new Brush(m[1].trim().split(/\r?\n/).map(l => { const v = [...l.matchAll(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g)].slice(0, 9).map(q => +q[0]); return { p: [v.slice(0, 3), v.slice(3, 6), v.slice(6, 9)] as any, sh: '', t: [] } }))); c = [0, .6].map(a => L.reduce((s, b) => s + sidesOf(b, a), 0)) as [number, number]; this.solids.set(n, c) }
    void yaw; return c[1]
  }
  stops(n: string) { return !!this.fs.read('collmaps/' + n + '.map') }
  pulses(n: string) { const b = this.fs.read('xmodel/' + n); return !!b && /objective(_masked)?@/.test(Buffer.from(b).toString('latin1')) }
  model(n: string) { let m = this.models.get(n); if (m === undefined) { const b = this.fs.read('xmodel/' + n); try { const q = b && parseXModel(b); m = q ? { mins: q.mins, maxs: q.maxs, coll: q.collTris > 0 } : null; if (m && (m.maxs[0] - m.mins[0] < 1 || [0, 1, 2].every(k => Math.abs(m!.maxs[k] + m!.mins[k]) < .1 && Math.abs(m!.maxs[k] - m!.maxs[0]) < .1))) { // many models only store a sphere: measure the mesh
      const g = loadModel(n, x => this.fs.read(x)); const lo: any = [1e9, 1e9, 1e9], hi: any = [-1e9, -1e9, -1e9]; for (const s of g.surfs) for (let i = 0; i < s.pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], s.pos[i]); hi[i % 3] = Math.max(hi[i % 3], s.pos[i]) } if (hi[0] > lo[0]) { m.mins = lo; m.maxs = hi } } } catch { m = null } this.models.set(n, m!) } return m! }
  private hulls = new Map<string, number[]>()
  /** the body of a model near the ground, without a gun barrel that sticks out: back, right, front, left */
  hull(n: string): number[] | null {
    let h = this.hulls.get(n); if (h) return h; const m = this.model(n); if (!m) return null; h = [m.mins[0], m.mins[1], m.maxs[0], m.maxs[1]]
    try { const q = [1e9, 1e9, -1e9, -1e9], top = m.mins[2] + (m.maxs[2] - m.mins[2]) * .4; for (const s of this.load(n).surfs) for (let i = 0; i < s.pos.length; i += 3) if (s.pos[i + 2] <= top) { q[0] = Math.min(q[0], s.pos[i]); q[1] = Math.min(q[1], s.pos[i + 1]); q[2] = Math.max(q[2], s.pos[i]); q[3] = Math.max(q[3], s.pos[i + 1]) } if (q[2] - q[0] > (h[2] - h[0]) * .3 && q[3] - q[1] > (h[3] - h[1]) * .3) h = q } catch { /* the whole box */ }
    this.hulls.set(n, h); return h
  }
  load(n: string, lod = 0): XModel { return loadModel(n, x => this.fs.read(x), lod) }
  /** picture file for a map shader or a model skin */
  image(sh: string): { file: string; alpha: number; two: boolean } | null {
    const made = madeOf(sh); if (made) return this.image(made.from!)
    const n = sh.toLowerCase().replaceAll('\\', '/'), c = [n, 'textures/' + n, 'skins/' + n], s = c.map(q => this.shaders.get(q)).find(Boolean), base = s?.img ? [s.img.toLowerCase(), ...c] : c
    for (const b of base) { const r = b.replace(/\.(tga|jpg|dds)$/, ''); for (const x of ['.dds', '.tga', '.jpg']) if (this.fs.has(r + x)) return { file: r + x, alpha: s?.blend || !s && /(^|\/)decal\w*@|decals\/.*decal/.test(n) ? 2 : s?.alpha || /masked|foliage_|foliage@|metal_fence/.test(n) ? 1 : 0, two: !!s?.two } }
    return null
  }
  /** how a texture with a shader of its own is drawn, to give the same look a second name */
  body(sh: string) { const n = 'textures/' + sh.toLowerCase(); if (!this.bodies.has(n)) for (const m of ownShaders().matchAll(/^(textures\/\S+)\s*(\{[^]*?\n\})/gm)) this.bodies.set(m[1], m[2]); return this.bodies.get(n) ?? null }
  twin(sh: string) { const n = sh.toLowerCase(); return this.shaders.has(n) || this.shaders.has('textures/' + n) ? null : this.image(n)?.file ?? null }
  /** the six pictures of a sky: rt bk lf ft up dn */
  sky(sh: string) { const e = this.shaders.get('textures/' + sh)?.env; if (!e) return null; return ['rt', 'bk', 'lf', 'ft', 'up', 'dn'].map(s => { const f = ['.tga', '.dds', '.jpg'].map(x => `${e}_${s}${x}`).find(x => this.fs.has(x)); if (!f || f.endsWith('.jpg')) return null; const p = f.endsWith('.dds') ? decodeDDS(this.fs.read(f)!) : decodeTGA(this.fs.read(f)!); return p }) }
  size(sh: string): [number, number] { let s = this.sizes.get(sh); if (!s) { s = [256, 256]; const f = this.image(sh)?.file, b = f && this.fs.read(f); if (b) { if (f!.endsWith('.dds')) s = [b.readUInt32LE(16), b.readUInt32LE(12)]; else if (f!.endsWith('.tga')) s = [b.readUInt16LE(12), b.readUInt16LE(14)] } this.sizes.set(sh, s) } return s }
  pixels(sh: string) { const i = this.image(sh); if (!i) return null; const made = madeOf(sh), raw = this.fs.read(i.file)!, b = (made && i.file.endsWith('.dds') ? lumDds(raw, made.rgb!) as typeof raw | null : null) ?? raw; if (i.file.endsWith('.jpg')) return { jpg: b, ...i }; const p = i.file.endsWith('.dds') ? decodeDDS(b) : decodeTGA(b); if (i.alpha === 1 && /^skins\/.*foliage/.test(i.file)) { /* only the skins of plants keep their picture where alpha is low */ const d = p.data = new Uint8ClampedArray(p.data); for (let k = 3; k < d.length; k += 4) d[k] = 255 - d[k] } return { ...p, ...i } }
  bsp(m: string) { let b = this.bsps.get(m); if (!b) { b = new Bsp(this.fs.read(`maps/${m}.bsp`)!); if (this.bsps.size > 3) this.bsps.delete(this.bsps.keys().next().value!); this.bsps.set(m, b) } return b }
  private floors = new Map<string, Floor>()
  base(m: string, out: Cuts['out'] = []) { if (!this.fs.has(`maps/${m}.bsp`)) return null; const b = this.bsp(m); if (out.length) return { bsp: b, keep: b.ents.filter(keepRaw), floor: floorOf(b, out), solids: () => solidsOf(b, out), under: (u: [number, number, number][]) => softTris(b, out, u).map(underTri) }; let f = this.floors.get(m); if (!f) { f = floorOf(b); this.floors.clear(); this.floors.set(m, f) } return { bsp: b, keep: b.ents.filter(keepRaw), floor: f, solids: () => solidsOf(b), under: (u: [number, number, number][]) => softTris(b, [], u).map(underTri) } }
  text(n: string) { return this.fs.text(n) } hasAlias(n: string) { return !!this.alias(n) } hasAi(id: string) { return this.fs.has(`aitype/${id}.gsc`) } weapon(c: string) { return WEAPONS.find(w => w[2] === c)?.[0] ?? null }
  piece(id: string): Piece | null { let p = this.pieces.get(id); if (!p) { const d = this.defs.find(q => q.id === id); if (!d) return null; if (d.map === 'own') { p = ownPiece(id)!; repair(p); this.pieces.set(id, p); return p } p = cutBuilding(this.bsp(d.map), d.box, d.ground, s => this.size(s)); p.prims = mend(p.prims, d.mend, [(d.box[3] - d.box[0]) / 2, (d.box[4] - d.box[1]) / 2]); if (d.mend?.lose) p.ents = p.ents.filter(e => !d.mend!.lose!.includes(String(e.k.model).replace(/^xmodel\//, ''))); if (!d.mend?.plain) dress(p.prims, s => this.size(s)); repair(p, d.fix); this.pieces.set(id, p) } return p }
  /** its windows without the open doorways */
  private wins = new Map<string, WinSpot[]>()
  /** where the windows of a ready building are */
  windows(id: string): WinSpot[] { let w = this.wins.get(id); if (!w) { const p = this.piece(id); this.wins.set(id, w = p ? findWindows(p.prims, p.ents.filter(e => e.k.targetname === 'fe_stockdoor').map(e => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const q of toBatches(e.prims)) for (let i = 0; i < q.pos.length; i++) { b[i % 3] = Math.min(b[i % 3], q.pos[i]); b[3 + i % 3] = Math.max(b[3 + i % 3], q.pos[i]) } return b })) : []) } return w }
  /** ready to be drawn and built: one picture on every place */
  private flat = new Map<string, Prim[]>()
  settled(id: string): Prim[] { let l = this.flat.get(id); if (!l) { const p = this.piece(id); this.flat.set(id, l = p ? crumbless(oneFace(p.prims, s => this.image(s)?.alpha ?? 0, s => this.size(s), p.tris)) : []) } return l }
  covs = new Map<string, Piece['nodes']>()
  /** the covers of a building, on its floors: the game keeps them somewhere above and lets them drop when it starts */
  floored(id: string) {
    let N = this.covs.get(id); if (N) return N; const b = this.building(id); if (!b) return []; const hit = solidTest(b.prims.filter((q): q is Brush => q instanceof Brush))
    N = b.nodes.filter(n => /cover|conceal/.test(n.cls)).map(n => { const q = grounded(hit, () => 0, n, 100); return q && q.cls === n.cls ? q : n }); this.covs.set(id, N); return N
  }
  building(id: string) { const p = this.piece(id), d = this.defs.find(q => q.id === id); if (!p || !d) return null; const x = (d.box[3] - d.box[0]) / 2, y = (d.box[4] - d.box[1]) / 2; return { prims: this.settled(id), ents: p.ents, nodes: p.nodes, box: [-x, -y, x, y] } }
  character(id: string) { return [...(this.fs.text(`aitype/${id}.gsc`) ?? '').matchAll(/character\\(\w+)::main/g)][0]?.[1] ?? null }
  /** the weapon in the hands of a soldier type */
  gunOf(id: string) { const w = this.fs.text(`aitype/${id}.gsc`)?.match(/self\.weapon\s*=\s*"([^"]+)"/)?.[1]; if (!w) return ''; const f = this.fs.text(`weapons/sp/${w.toLowerCase()}`) ?? this.fs.text(`weapons/sp/${w}`); return f?.match(/worldModel\\xmodel\/([^\\]+)/i)?.[1] ?? '' }
  aiModels(id: string): string[] { const c = this.character(id); return c ? this.charModels(c) : [] }
  charModels(c: string): string[] {
    const ch = this.fs.text(`character/${c}.gsc`); if (!ch) return []
    const o = [...ch.matchAll(/(?:setModel\s*\(|attach\s*\(|hatModel\s*=)\s*"xmodel\/([^"]+)"/gi)].map(m => m[1]); const body = ch.match(/codescripts\\character::setModelFromArray\(\s*xmodelalias\\(\w+)::main/i)?.[1]; if (body) { const a = this.fs.text(`xmodelalias/${body}.gsc`)?.match(/"xmodel\/([^"]+)"/)?.[1]; if (a) o.unshift(a) }
    for (const m of ch.matchAll(/xmodelalias\\(\w+)::main/g)) { if (m[1] === body) continue; const a = this.fs.text(`xmodelalias/${m[1]}.gsc`)?.match(/"xmodel\/([^"]+)"/)?.[1]; if (a) o.push(a) }
    const seen = new Set<string>(); return o.filter(m => { const k = /^character_|^airborne|body/i.test(m) ? 'body' : /head/i.test(m) ? 'head' : /helmet|hat|cap|beret/i.test(m) ? 'hat' : m; if (seen.has(k)) return false; seen.add(k); return true })
  }
  /** only clips in the soldiers' animation tree can be played by a script */
  soldierAnims() { const b = this.fs.read('animtrees/generic_human.atr'); if (!b) return []; const w = new Set(Buffer.from(b).toString('latin1').replace(/\/\/.*/g, '').toLowerCase().match(/[a-z_][a-z0-9_]*/g)); return this.fs.list('xanim/').map(n => n.slice(6)).filter(n => n && w.has(n.toLowerCase())) }
  index(): Index {
    if (this.idx) return this.idx
    const T: Record<string, [string, string]> = { airborne: ['ABD paraşütçü', 'US airborne'], airborne_82nd: ['ABD 82. Tümen', 'US 82nd Airborne'], airborne_snow: ['ABD paraşütçü (kış)', 'US airborne (winter)'], british_commando: ['İngiliz komando', 'British commando'], british_officer: ['İngiliz subay', 'British officer'], british_snowcommando: ['İngiliz komando (kış)', 'British commando (winter)'], britishairborne: ['İngiliz paraşütçü', 'British airborne'], russianarmy: ['Sovyet askeri', 'Soviet soldier'], russianarmy_snow: ['Sovyet askeri (kış)', 'Soviet soldier (winter)'], russian_tankcrew: ['Sovyet tankçı', 'Soviet tank crew'], disguised: ['Kılık değiştirmiş', 'Disguised'], fallschirmjager: ['Alman paraşütçü', 'German paratrooper'], fallschirmjager_grey: ['Alman paraşütçü (gri)', 'German paratrooper (grey)'], kriegsmarine: ['Alman denizci', 'German navy'], waffen: ['Waffen', 'Waffen'], snow_waffen: ['Waffen (kış)', 'Waffen (winter)'], wehrmacht: ['Alman piyade', 'Wehrmacht'], snow_wehrmacht: ['Alman piyade (kış)', 'Wehrmacht (winter)'], wehrmacht_clean: ['Alman piyade (temiz)', 'Wehrmacht (clean)'], waffen_clean: ['Waffen (temiz)', 'Waffen (clean)'], tankcrew_regular: ['Alman tankçı', 'German tank crew'] }
    const R: Record<string, [string, string]> = { officer: ['subay', 'officer'], nco: ['çavuş', 'NCO'], recruit: ['acemi', 'recruit'], commissar: ['komiser', 'commissar'], medic: ['sıhhiye', 'medic'], engineer: ['istihkâm', 'engineer'] }
    const ai: AiType[] = this.fs.list('aitype/', '.gsc').map(f => this.fs.files.get(f)!.name.slice(7, -4)).filter(n => /^(ally|axis)_/.test(n)).map(id => {
      const r = id.slice(5), W = r.match(/_(30cal|bar|carbine|garand|thompson|springfield|bren|enfield|mp40|panzerfaust|sniper|sten|mosin|ppsh|fg42|stg44|kar98k|mg42|pistol)/i)?.[1] ?? '', k = Object.keys(T).filter(q => { const s = q.split('_'); return s.every(w => r.replace('soldiergrey', 'grey').includes(w)) }).sort((a, b) => b.length - a.length)[0], role = Object.keys(R).find(q => r.includes('_' + q)), w: Record<string, string> = { garand: 'M1 Garand', kar98k: 'Kar98k', stg44: 'StG44', mosin: 'Mosin', carbine: 'M1 Carbine', thompson: 'Thompson', ppsh: 'PPSh', sten: 'Sten', bren: 'Bren', enfield: 'Enfield', springfield: 'Springfield', sniper: 'dürbünlü', panzerfaust: 'Panzerfaust', pistol: 'Luger', '30cal': '.30 cal' }, W2 = w[W.toLowerCase()] ?? W.toUpperCase()
      const nm = (i: 0 | 1) => `${T[k]?.[i] ?? r}${role ? ', ' + R[role][i] : ''}${W2 ? ' · ' + (i && W2 === 'dürbünlü' ? 'sniper' : W2) : ''}`
      return { id, team: id.startsWith('axis') ? 'axis' : 'allies', name: [nm(0), nm(1)], weapon: W2, models: this.aiModels(id), gun: this.gunOf(id) } }), RK = (a: AiType) => (/wehrmacht_soldier|airborne_garand$|commando_|russianarmy_/.test(a.id) ? 0 : 2) + (/snow|82nd|grey/.test(a.id) ? 1 : 0) + (/officer|nco|medic|crew/.test(a.id) ? 4 : 0); ai.sort((a, b) => RK(a) - RK(b) || a.id.localeCompare(b.id))
    const sounds: SoundRow[] = [...this.al].map(([name, r]) => { const c = r[0].split(','), file = (c[2] ?? '').toLowerCase(), ty = c[10] ?? '', kind = /^music\//.test(file) || /music|_mus_|main$/.test(name) && /stream/i.test(ty) ? 'music' : /ambient|amb_/.test(name + file) ? 'ambient' : /voice|dialog|scripted|battlechatter/.test(file) || /(foley|moody|price|evans|waters|elder|parker|markham|martin|german_|private|sgt|russian\d|commissar|ender|makarov|ingram)/.test(name) ? 'voice' : 'sfx'; return { name, file, type: ty, kind, char: name.match(/(foley|moody|price|evans|waters|elder|parker|commissar|ender|makarov|ingram|german|russian|private|medic|pilot|boris|sasha|antonov|pavlov)/)?.[1] ?? '', sub: c[15] ?? '' } as SoundRow })
    return this.idx = { speech: speeches(this.fs, sounds, n => !!n && this.hasAnim(n)), models: this.fs.list('xmodel/').map(n => n.slice(7)).filter(Boolean).map(n => ({ n, cat: modelCat(n) })), sounds, anims: this.soldierAnims(), fx: this.fs.list('fx/', '.efx').map(n => n.slice(3, -4)), ai, heroes: HEROES.map(h => ({ id: h.id, models: this.charModels(h.id) })), tex: [...new Set([...[...this.shaders.keys()].filter(k => k.startsWith('textures/')).map(k => k.slice(9)), ...this.fs.list('textures/').map(k => k.slice(9).replace(/\.\w+$/, ''))])].filter(k => /@/.test(k) && !/^(common|sky|sfx)\//.test(k) && !/@.*(_n|_dam)$/.test(k)).sort(), skies: [...this.shaders].filter(q => q[1].env && /^textures\/sky\/(?!mp_|credits)/.test(q[0])).map(q => q[0].slice(9)), buildings: this.defs }
  }
}

/** measured by tools/buildings.ts: pieces that stop q3map are dropped (face -1) or not drawn */
export function repair(p: Piece, fix?: [number, number][]) { const gone = new Set<unknown>(); for (const [i, f] of fix ?? []) { const q = p.prims[i]; if (f < 0) gone.add(q); else if (q instanceof Brush && q.faces[f]) q.faces[f].sh = 'common/caulk' } if (gone.size) p.prims = p.prims.filter(q => !gone.has(q)); for (const q of p.prims) if (q instanceof Brush) single(q) }
/** the same face written twice with a hair of difference sends q3map round for ever; runs after the repair because that counts faces */
function single(b: Brush) {
  const P = b.planes(), out = b.faces.filter((_, i) => !P.some(([n, d], j) => j < i && n[0] * P[i][0][0] + n[1] * P[i][0][1] + n[2] * P[i][0][2] > .99995 && Math.abs(n[0] * b.faces[i].p[0][0] + n[1] * b.faces[i].p[0][1] + n[2] * b.faces[i].p[0][2] - d) < .1))
  if (out.length >= 4 && out.length < b.faces.length) b.faces = out
}
