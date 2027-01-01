import type { Brush } from '../core/brushform.ts'
import { carryLift } from '../core/lift.ts'
import { coverSoon } from './cover.ts'
import { allAlike } from '../core/alike.ts'
import { kept } from './keep.ts'
import { needStair } from '../core/planedit.ts'
import { setCellar } from '../core/cellar.ts'
import { hatchTurn } from '../core/hatch.ts'
import { ownHeights } from '../core/storey.ts'
import { pitOf } from '../core/house.ts'
import { ownNumbers } from '../core/objn.ts'
import { sameCut } from '../core/cut.ts'
import { orphans } from '../core/owned.ts'
import { create } from 'zustand'
import type { Act, Ev, L, Obj, Project, Talk } from '../core/schema.ts'
import { manyTones } from '../core/tones.ts'
import { manyRelief, speakEnglish, oldDoors, oldFollow, oldLoops } from '../core/schema.ts'
import { carryHoles, hangs } from '../core/breach.ts'
import { firstProject } from '../core/defaults.ts'
import { withPlayer } from '../core/fixes.ts'
import type { Index } from '../core/assets.ts'
import type { Ask } from '../core/quick.ts'
import { dropScene, freeScene, hush, mend, settle } from '../core/quick.ts'
import type { Issue } from '../core/check.ts'
declare global { interface Window { fe: { call: (c: string, ...a: any[]) => Promise<any>; on: (c: string, f: (d: any) => void) => () => void; closeOk: () => void } } }
export const call = (c: string, ...a: any[]) => window.fe.call(c, ...a)
export type Tab = 'ground' | 'build' | 'prop' | 'plant' | 'soldier' | 'vehicle' | 'route' | 'zone' | 'air' | 'home' | /** what is on the map */ 'list'
export type View = 'map' | 'story' | 'talk' | 'mission' | 'ideas' | 'gsc'
/** what the mouse does on the map */
export type Tool = { k: 'select' } | /** choosing the side of a wall that is filled with earth */ { k: 'bank'; id: string } | /** choosing the part of a wall that becomes a wall of its own */ { k: 'part'; id: string } | /** choosing a piece of the original map */ { k: 'piece'; all: boolean } | { k: 'caulk'; /** takes the ground away instead of painting it */ hole?: boolean; /** ground: a loop is drawn instead of brushing */ pen?: boolean; /** erases */ off?: boolean; /** brush in pixels */ r?: number } | /** cutting a breakable part out of a wall: with the pen or a ready shape */ { k: 'breach'; shape: 'pen' | 'rough' | 'rect'; w: number; h: number; id?: string; /** broken as soon as it is drawn, no event needed */ pre?: boolean; /** wooden studs stay in the hole */ stud?: 'close' | 'wide' } | { k: 'place'; t: string; d: Record<string, any>; name?: string } | { k: 'line'; t: string; /** a thing that gets this outline instead of a new one */ re?: string; d: Record<string, any>; pts: [number, number][]; name?: string } | /** outlining a place that burns, on a floor or a wall */ { k: 'char'; id?: string; /** drawn from above, but it goes to the ceiling */ up?: boolean } | { k: 'sculpt'; m: 'up' | 'down' | 'flat' | 'smooth' } | { k: 'paint'; layer: number } | /** a question of the scene strip: click a fitting thing, or a place for a new one */ { k: 'ask'; to: string[]; /** what is being asked, when no scene asks it */ q?: L; ghost?: { t: string; d: Record<string, any> }; done: (r: { id?: string; key?: string; at?: [number, number, number]; w?: number; l?: number }) => void } | { k: 'pick'; /** which of how many places is asked for */ nth?: [number, number]; to: string[]; /** what is being asked */ q?: L; done: (id: string) => void } | /** choosing furniture and things that will disappear */ { k: 'junk'; ids: string[]; on: (ids: string[]) => void; back: () => void }
/** `rest`: steps of a recipe that are still to be asked */
export interface ScnUi { id: string; m: 'home' | 'hop' | 'posts' | 'men' | 'crew' | 'back' | 'left' | 'ready' | 'waves' | 'wave' | 'when' | 'time' | 'need' | 'next' | 'team' | 'car' | 'ask'; i?: number; ask?: Ask; pick?: string; rest: RStep[]; alone?: boolean }
export type RStep = { t: string; team?: string; car?: string; a?: Record<string, any>; text?: L }
/** which handles stand on the selected thing: arrows, the ring that turns it, the rings that tilt it, cubes for the size, or all of them */
export type Giz = 'mv' | 'rot' | 'tilt' | 'sz' | 'all'
export interface State {
  /** the scene being put together, see scenebar.tsx */ scn: ScnUi | null
  /** places and names shown while men take position */ dots: { p: number[]; c: string; s?: string; /** a see-through man in the pose of this cover */ man?: { cov: string; yaw: number; side?: string } }[] | null
  /** places a check message talks about */ spots: number[][] | null
  /** the house open in the workshop */ shop: string
  /** the man of a crew whose settings are open */ crewman: { id: string; i: number } | null
  /** chosen shape of the next area, by kind */ form: Record<string, string>
  /** the list beside the strip is shown; with the pin it stays after placing */ open: boolean; pin: boolean; /** walking on the map as in the game */ walk: boolean
  up: any; p: Project; file: string; dirty: boolean; sel: string[]; tab: Tab; view: View; tool: Tool; undo: Project[]; redo: Project[]; ix: Index | null; settings: any; ev: string; talk: string; issues: Issue[] | null; brush: Brush; giz: Giz; snap: boolean; show: { nodes: boolean; labels: boolean; border: boolean; roof: 0 | 1 | 2; covers: boolean; /** shadows and lamps as in the game */ light: boolean }; /** drawn lines go square */ straight: boolean; hidden: Set<string>; modal: string; key: number; tour: number; play: { id: string; t: number } | null; toast: { m: L; bad?: boolean; n: number; act?: { l: L; f: () => void } } | null; clip: Obj[]
  /** not drawn and not clickable for now; the game keeps them */
  veil: Set<string>
  /** the building being worked in and its storey */
  inside: string; floor: number
  /** a card found in the search of the program: the window for a new event opens with it */ wiz: { on?: string; act?: string } | null
  /** the scenario as a window over the map */ pane: boolean
  /** a place to open in the script view, all script names, names the original scripts use */
  gsc: { f: string; line: number } | null; /** original mission: chosen part and page of its scenario */ wcard: string; wtab: 'list' | 'flow' | 'signals' | 'own'; gscAll: string[]; names: { notify: string[]; flag: string[] }
}
export const useS = create<State>(() => ({ form: {}, open: false, pin: kept('pin', false), walk: false, pane: false, wcard: '', wtab: 'list', shop: '', wiz: null, crewman: null, up: null, spots: null, dots: null, scn: null, p: firstProject(), file: '', dirty: false, sel: [], tab: 'build', view: 'map', tool: { k: 'select' }, undo: [], redo: [], ix: null, settings: null, ev: '', talk: '', issues: null, brush: { r: 400, s: 40, f: 'round', a: 0, hard: false }, giz: keptGiz(), snap: false, show: { nodes: false, labels: true, border: true, roof: 0, covers: false, light: kept('light', true) }, straight: kept('straight', false), hidden: new Set(), modal: '', key: -1, tour: -1, play: null, toast: null, clip: [], veil: new Set(), inside: '', floor: 0, gsc: null, gscAll: [], names: { notify: [], flag: [] } }))
/** breakable parts go with the wall they were drawn on */
useS.subscribe((s, q) => { if (s.p === q.p) return; const o = carryHoles(q.p.objs, s.p.objs); if (o !== s.p.objs) useS.setState({ p: { ...s.p, objs: o } }) })
// whoever opens an event while the scenario is a window over the map stays on the map
useS.subscribe((s, q) => { if (s.pane && s.view === 'story' && (q.view !== 'story' || !q.pane)) useS.setState({ view: 'map' }) })
export const get = useS.getState, set = useS.setState
useS.subscribe((s, q) => { if (s.settings !== q.settings) speakEnglish(s.settings?.lang === 'en') })
export const T = (l: L | undefined) => l ? l[get().settings?.lang === 'en' ? 1 : 0] : ''
export const useT = () => { const e = useS(s => s.settings?.lang === 'en'); return (l: L | undefined) => l ? l[e ? 1 : 0] : '' }
export const t2 = (tr: string, en: string) => get().settings?.lang === 'en' ? en : tr
export const toast = (tr: string, en: string, bad = false) => set({ toast: { m: [tr, en], bad, n: Date.now() } })
let last = '', lastT = 0
/** every change goes through here; the same key within a second is one undo step */
/** the game counts 15 objectives */
export const noNumber = () => toast('15 görev numarasının hepsi dolu. Önce bir görevi sil.', 'All 15 objective numbers are taken. Delete an objective first.', true)
export function edit(f: (p: Project) => Project, key = '') {
  const s = get(), p = f(s.p); if (p === s.p) return
  const join = key && key === last && Date.now() - lastT < 1200; last = key; lastT = Date.now()
  set({ p, dirty: true, redo: [], undo: join ? s.undo : [...s.undo.slice(-120), s.p] })
}
export const undo = () => { const s = get(), p = s.undo.at(-1); last = ''; if (p) set({ p, undo: s.undo.slice(0, -1), redo: [...s.redo, s.p], sel: s.sel.filter(i => p.objs.some(o => o.id === i)), dirty: true }) }
export const redo = () => { const s = get(), p = s.redo.at(-1); last = ''; if (p) set({ p, redo: s.redo.slice(0, -1), undo: [...s.undo, s.p], sel: s.sel.filter(i => p.objs.some(o => o.id === i)), dirty: true }) }
export const obj = (id: string) => get().p.objs.find(o => o.id === id)
export const setObj = (id: string, c: Partial<Obj>, key = '') => (c.p || c.yaw !== undefined) && obj(id)?.locked ? undefined : edit(p => ({ ...p, objs: p.objs.map(o => o.id === id ? { ...o, ...c } : o) }), key && key + id)
/** `id#b` is the cellar of a house */
export const setD = (ids: string[], d0: Record<string, any>, key = '') => edit(p => ({ ...p, objs: carryLift(p.objs, p.objs.map(o => { const d = o.t === 'house' ? ownHeights(o.d, hatchTurn(o.d, d0)) : d0; return ids.includes(o.id + '#b') ? setCellar(o, pitOf(o), d) : ids.includes(o.id) ? d.bod ? needStair({ ...o, d: { ...o.d, ...d } }) : { ...o, d: { ...o.d, ...d } } : o })) }), key && key + ids.join())
export const addObj = (o0: Obj, next: number) => { let o = o0; if (o.d.jn > 0) { const c = ownNumbers(get().p, { objs: [o] }); if (c.full) { noNumber(); c.x.objs[0].d.jn = 0 } o = c.x.objs[0] } edit(p => ({ ...p, next: Math.max(p.next, next), objs: [...(o.t === 'player' ? p.objs.filter(q => q.t !== 'player') : p.objs), o] })) }
/** forget every reference to deleted things */
function cleanse(v: any, gone: Set<string>): any { if (typeof v === 'string') return gone.has(v) ? '' : v; if (Array.isArray(v)) return v.map(x => cleanse(x, gone)); if (v && typeof v === 'object') { let ch = false; const o: any = {}; for (const [k, x] of Object.entries(v)) { o[k] = k === 'pts' || k === 'id' || k === 'text' ? x : cleanse(x, gone); if (o[k] !== x) ch = true } return ch ? o : v } return v }
/** what a piece of the original map looks like when it is deleted: its place stays empty until it is brought back. A copy just goes */
const wipe = (ids: string[]) => { const L = get().p.objs.filter(o => o.t === 'cut'), G = L.filter(o => ids.includes(o.id) && !o.locked && !o.d.gone && !L.some(q => q.id !== o.id && !ids.includes(q.id) && sameCut(q, o))); if (!G.length) return ids; const s = new Set(G.map(o => o.id)); edit(p => ({ ...p, objs: p.objs.map(o => s.has(o.id) ? { ...o, p: [...o.d.c] as Obj['p'], yaw: 0, d: { ...o.d, gone: true, pitch: 0, roll: 0 } } : o) })); toast('Haritadan silindi. Geri getirmek için kırmızı kutunun ayarlarındaki “Geri getir”e bas.', 'Deleted from the map. To bring it back press “Bring back” in the settings of the red box.'); return ids.filter(i => !s.has(i)) }
export function remove(ids: string[]) {
  ids = wipe(ids); if (!ids.length) return
  const gone = !get().p.whole && ids.some(i => obj(i)?.t === 'player' && !obj(i)?.locked) && get().p.objs.every(o => o.t !== 'player' || ids.includes(o.id)); if (gone) toast('Oyuncu başlangıcı silindi. Yenisini Asker sayfasındaki Donanım’dan istediğin yere koy. Koymazsan Oyna’ya basınca program boş bir yere koyar.', 'The player start is deleted. Place a new one from Gear on the page Soldiers. Without one the program puts it on open ground when you press Play.')
  const g = new Set(ids.filter(i => !obj(i)?.locked)); if (!g.size) return; for (const o of get().p.objs) if (hangs(o) && g.has(o.d.host)) g.add(o.id)
  edit(p => orphans(mend({ ...p, objs: p.objs.filter(o => !g.has(o.id)).map(o => { const l = o.d.links?.filter((q: any) => !g.has(q.to)), d = cleanse(l && l.length !== o.d.links.length ? { ...o.d, links: l } : o.d, g); return d === o.d ? o : { ...o, d } }), events: p.events.map(e => cleanse(e, g)), talks: p.talks.map(t => cleanse(t, g)) }))); set({ sel: [] })
}
export function paste(from: Obj[], dx: number, dy: number) {
  const has = new Set(from.map(o => o.id)), list = [...from, ...get().p.objs.filter(o => hangs(o) && has.has(o.d.host) && !has.has(o.id))] // the holes of a wall come along
  const m = new Map<string, string>(); let n = get().p.next; for (const o of list) if (o.t !== 'player') m.set(o.id, o.id.replace(/\d+$/, '') + n++)
  const fix = (v: any): any => typeof v === 'string' ? m.get(v) ?? v : Array.isArray(v) ? v.map(fix) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)])) : v
  const out = list.filter(o => m.has(o.id)).map(o => ({ ...structuredClone(o), id: m.get(o.id)!, p: [o.p[0] + dx, o.p[1] + dy, o.p[2]] as Obj['p'], d: fix(structuredClone(o.d)) }))
  // the events of a thing come along with its copy
  const mine: Ev[] = []; for (let w = new Set(m.keys()); w.size;) { const l = get().p.events.filter(e => e.host && w.has(e.host.o) && !m.has(e.id)); l.forEach(e => m.set(e.id, 'e' + n++)); mine.push(...l); w = new Set(l.map(e => e.id)) }
  const evs = mine.map(e => ({ ...fix(structuredClone(e)) as Ev, y: e.y + 60 }))
  const own = ownNumbers(get().p, { objs: out, events: evs }); if (own.full) noNumber()
  edit(p => ({ ...p, next: n, objs: [...p.objs, ...own.x.objs], events: [...p.events, ...own.x.events] })); set({ sel: out.map(o => o.id) })
}
/** what is changed by hand in the scenario leaves its scene and is an ordinary event from then on */
export const setEv = (id: string, c: Partial<Ev>, key = '') => edit(p0 => { const e = p0.events.find(q => q.id === id), p = e?.scene && Object.keys(c).some(k => !['x', 'y', 'enabled', 'group'].includes(k)) ? freeScene(p0, e.scene) : p0; return { ...p, events: p.events.map(e => e.id === id ? { ...e, ...c } : e) } }, key && key + id)
export const dropEv = (id: string) => edit(p => { const e = p.events.find(q => q.id === id); return orphans(e?.scene ? dropScene(p, e.scene) : mend({ ...p, events: p.events.filter(q => q.id !== id) })) })
export const setTalk = (id: string, c: Partial<Talk>, key = '') => edit(p => ({ ...p, talks: p.talks.map(e => e.id === id ? { ...e, ...c } : e) }), key && key + id)
/** easy (few questions) or expert (everything) */
export const useExpert = () => useS(s => !!s.settings?.expert)
export const setExpert = async (on: boolean) => { set({ settings: await call('settings', { expert: on }) }); if (!on) { const s = (globalThis as any).feScene; if (s && !['3d', 'xy'].includes(s.layout)) s.setLayout('3d') } }
/** a locked thing is neither clicked nor moved until it is unlocked */
export const lockAll = (ids: string[], locked: boolean) => { if (!ids.length) return; const S = new Set(ids), at = get().p.objs.filter(o => S.has(o.id)); set({ toast: { m: locked ? ['Kilitlendi. Artık seçilmez ve kaymaz. Açmak için üstüne tıkla ya da soldaki Haritada listesine bak.', 'Locked. It is not chosen or moved any more. To unlock, click it or see the On map list on the left.'] : ['Kilidi açıldı', 'Unlocked'], bad: false, n: Date.now(), ...(locked ? { act: { l: ['Kilidini aç', 'Unlock'] as [string, string], f: () => lockAll(ids, false) } } : {}) }, ...(locked ? { sel: get().sel.filter(i => !S.has(i)) } : at.length < 20 ? { sel: ids } : {}) }); edit(p => ({ ...p, objs: p.objs.map(o => S.has(o.id) ? { ...o, locked } : o) })) }
/** everything hidden for now comes back */
export const unveil = () => set({ veil: new Set<string>() })
/** chooses every thing of the same sort */
export const pickAlike = (ids: string[]) => { const L = allAlike(get().p.objs, ids).filter(i => !get().veil.has(i)); set({ sel: L }); toast(L.length > ids.length ? `${L.length} nesne seçildi.` : 'Haritada aynısından başka yok.', L.length > ids.length ? `${L.length} objects chosen.` : 'There is no other one like it on the map.') }
export const veilAll = (ids: string[], off: boolean) => { const v = new Set(get().veil); for (const i of ids) off ? v.add(i) : v.delete(i); set({ veil: v, sel: get().sel.filter(i => !v.has(i)) }) }
export const link = (a: string, b: string) => { const o = obj(a); if (!o || a === b) return; const l = o.d.links ?? []; setD([a], { links: l.some((q: any) => q.to === b) ? l.filter((q: any) => q.to !== b) : [...l, { to: b, w: 1 }] }) }
export type { Act }
export async function save(as = false) { const s = get(), f = await call('save', s.p, as ? '' : s.file); if (f) { set({ file: f, dirty: false }); toast('Kaydedildi', 'Saved'); call('autoClear'); coverSoon(f, 400) } return f }
/** when the game was opened without a build, for the first steps */
export const quick = { at: 0 }
export function load(p: Project, file = '') { last = ''; coverSoon(file, 6000, true); call('guestUse', p.guest?.id ?? '').then(ok => { if (!ok) toast(`Bu görevin haritası (${p.guest?.from}) bu bilgisayarda yok. Dosyayı “Dışarıdan harita aç” ile bir kez aç.`, `The map of this mission (${p.guest?.from}) is not on this computer. Open the file once with “Open a map from outside”.`) }); p = withPlayer(settle(hush(manyTones(oldDoors(manyRelief(oldFollow(oldLoops(p)))))))); if (!p.lang) p = { ...p, lang: get().settings?.lang === 'en' ? 'en' : 'tr' }; set({ p, file, dirty: false, open: get().pin || p.objs.every(o => o.t === 'player'), undo: [], redo: [], sel: [], ev: '', talk: '', issues: null, tool: { k: 'select' }, view: 'map', veil: new Set(), inside: '', scn: null }) }

export const pct = (n: number) => t2('%' + n, n + '%')
function keptGiz(): Giz { try { const v = JSON.parse(localStorage.getItem('fe.giz') ?? '"mv"'); return ['mv', 'rot', 'tilt', 'sz', 'all'].includes(v) ? v : 'mv' } catch { return 'mv' } }
export const keepGiz = (g: Giz) => { try { localStorage.setItem('fe.giz', JSON.stringify(g)) } catch { } set({ giz: g }) }
