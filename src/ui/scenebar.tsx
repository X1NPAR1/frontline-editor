/** The scene strip: a scene is put together by answering short questions on the map. */
import { useEffect, useState } from 'react'
import { CARS, RECIPES, STEPS, TEAMS, afterScene, answer, apply, doneStep, dropScene, freeObjective, missing, needOf, newScene, objectives, offer, putScene, sceneOf, warnOf, whenOf } from '../core/quick.ts'
import type { Ask, AskMode, Recipe } from '../core/quick.ts'
import type { Act, Cond, L, Obj, Project, Scene as Sc, Vec } from '../core/schema.ts'
import { objName } from './fields.tsx'
import { Icon } from './icons.tsx'
import { T, edit, get, set, t2, toast, useS, useT } from './store.ts'
import type { RStep, ScnUi } from './store.ts'

const cur = () => { const s = get(); return s.p.scenes?.find(q => q.id === s.scn?.id) }
const ui = (c: Partial<ScnUi>) => { const s = get(); if (s.scn) set({ scn: { ...s.scn, ...c } }) }
const nameOf = (id: string) => { const o = get().p.objs.find(q => q.id === String(id).split(':')[0]); return o ? objName(o) : '?' }
/** new objects of an answer and the scene go in together: one step of undo */
const write = (sc: Sc, add: Obj[] = [], next = 0) => edit(p => putScene({ ...p, next: Math.max(p.next, next), objs: [...p.objs, ...add] }, { ...sc, made: [...sc.made, ...add.map(o => o.id)] }))
const patch = (c: Partial<Sc>) => { const s = cur(); if (s) write({ ...s, ...c }) }

const TO: Record<AskMode, string[]> = { zone: ['zone'], man: ['soldier'], veh: ['vehicle'], to: [], door: ['door'], mg: ['mg'], place: ['point'], wp: ['wp'], climb: ['climb'], car: ['truck'], foe: ['soldier'], thing: ['vehicle', 'use', 'item', 'flak', 'point'], text: [], sec: [], objn: [] }
const ghost = (m: AskMode, team = '', car = '') => { const K: Partial<Record<AskMode, [string, any]>> = { zone: ['zone', { w: 320, l: 320 }], man: ['soldier', { ai: TEAMS.find(x => x.id === team)?.ai ?? TEAMS[0].ai, count: 1 }], veh: ['vehicle', CARS.find(c => c.id === car)?.d ?? CARS[0].d], to: ['vwp', {}], mg: ['mg', { manned: false }], place: ['point', {}], thing: ['point', {}], wp: ['wp', {}], climb: ['climb', {}] }, g = K[m]; return g && { t: g[0], d: g[1] } }

/** opens the strip; with a scene id that scene, otherwise a new one */
export function openScene(id = '', x: Partial<ScnUi> = {}) { if (id) { const s = get().p.scenes?.find(q => q.id === id); set({ view: 'map', sel: [], tool: { k: 'select' }, scn: { id, m: s?.when.t ? 'next' : 'when', rest: [], ...x } }); return id } let n = ''; edit(p => { const q = { ...p }, s = newScene(q, `${t2('Sahne', 'Scene')} ${(p.scenes?.length ?? 0) + 1}`); n = s.id; return putScene(q, s) }); set({ view: 'map', sel: [], tool: { k: 'select' }, scn: { id: n, m: 'when', rest: [], ...x } }); return n }
/** an unfinished scene does not stay behind */
export function closeScene() { const s = cur(); if (s && !s.steps.length) edit(p => dropScene(p, s.id)); else if (s && /^(Sahne|Scene) \d+$/.test(s.name) && STEPS[s.steps[0].t]) { const a = s.steps[0], b = s.steps.at(-1)!; patch({ name: T(STEPS[a.t].s(nameOf, a.a)) + (a === b ? '' : ', ' + T(STEPS[b.t].l).toLocaleLowerCase(get().settings?.lang === 'en' ? 'en' : 'tr')) }) } set({ scn: null, tool: { k: 'select' }, sel: [] }) }

function askWhenZone(rest: RStep[], alone = false) {
  ui({ m: 'ask', pick: 'when', rest, alone, ask: { k: 'z', m: 'zone', q: ['Nereye gelince başlasın? Tıkla ya da basılı tutup alanı çiz.', 'Where does the player have to go? Click, or hold and draw the area.'] } })
  set({ tool: { k: 'ask', to: TO.zone, ghost: ghost('zone'), done: r => { const s = cur(); if (!s) return; if (r.id) write({ ...s, when: whenOf(get().p.objs.find(o => o.id === r.id)!)! }); else { const q = { ...get().p }, o = answer(q, 'zone', r.at as Vec)[0]; o.name = s.name; if (r.w && r.l) Object.assign(o.d, { w: r.w, l: r.l }); write({ ...s, when: whenOf(o)! }, [o], q.next) } goOn() } } })
}
/** a thing on the map starts the scene or has to be done first */
function askThing(what: 'when' | 'need') {
  ui({ m: 'ask', pick: what, ask: { k: '', m: 'thing', q: what === 'when' ? ['Hangisi? Tank, asker, kapı, bomba yeri ya da alınacak bir şeye tıkla.', 'Which one? Click a tank, a soldier, a door, a bomb spot or an item.'] : ['Önce hangisi yapılmış olsun? Tank ya da asker: yok edilsin. Kapı: açılsın. Eşya: alınsın.', 'What has to be done first? Tank or soldier: destroyed. Door: opened. Item: taken.'] } })
  set({ tool: { k: 'ask', to: ['soldier', 'vehicle', 'flak', 'use', 'item', 'door'], done: r => { const s = cur(), o = get().p.objs.find(q => q.id === r.id); if (!s || !o) return; if (what === 'when') { const w = whenOf(o, r.key); if (w) write({ ...s, when: w }) } else { const c = needOf(o, r.key); if (c) addNeed(c) } goOn() } } })
}
const addNeed = (c: Cond) => { const s = cur(); if (!s) return; const p = get().p, first = !s.need.length || s.warn === T(warnOf(s.need[0], p)); if (s.need.some(q => JSON.stringify(q) === JSON.stringify(c))) return; const need = [...s.need, c]; write({ ...s, need, warn: first ? T(warnOf(need[0], p)) : s.warn }) }
/** next open question: of the recipe, of the last step, or what comes next */
function goOn() {
  const s = cur(), u = get().scn; if (!s || !u) return; set({ tool: { k: 'select' } }); const i = s.steps.findIndex(q => missing(q)); if (i >= 0) { askStep(i); return }
  if (!s.when.t && !u.alone) { ui({ m: 'when', ask: undefined }); return }
  if (u.rest.length) { const [r, ...rest] = u.rest; ui({ rest }); addStep(r.t, { team: r.team, car: r.car, a: { ...r.a, ...(r.text ? { text: T(r.text) } : {}) } }); return } if (!s.when.t) { ui({ m: 'when', ask: undefined, alone: false }); return } ui({ m: 'next', ask: undefined, pick: '' })
}
let team = '', car = ''
export function addStep(t: string, x: { team?: string; car?: string; a?: Record<string, any>; who?: string } = {}) {
  const s = cur(); if (!s) return; if (t === 'come' && !x.team && !x.a?.u) { ui({ m: 'team' }); return } if (t === 'car' && !x.car && !x.a?.u) { ui({ m: 'car' }); return } team = x.team ?? ''; car = x.car ?? ''
  const who = x.who ?? offer(get().p, s).who, a: Record<string, any> = { ...(STEPS[t].for !== 'none' ? { u: who } : {}), ...(t === 'obj' ? { n: freeObjective(get().p) } : {}), ...x.a }; patch({ steps: [...s.steps, { t, a }] }); goOn()
}
function askStep(i: number) {
  const s = cur()!, st = s.steps[i], q = missing(st)!; ui({ m: 'ask', i, ask: q, pick: '' }); const fill = (v: any, add: Obj[] = [], next = 0) => { const z = cur(); if (!z) return; write({ ...z, steps: z.steps.map((y, j) => j === i ? { ...y, a: { ...y.a, [q.k]: v } } : y) }, add, next); goOn() }; fillNow = fill
  if (['text', 'sec', 'objn'].includes(q.m)) { set({ tool: { k: 'select' } }); return }
  set({ tool: { k: 'ask', to: TO[q.m], ghost: ghost(q.m, team, car), done: r => { if (r.id) { fill(r.key ? r.id + ':' + r.key : r.id); return } const p = { ...get().p }, O = answer(p, q.m, r.at as Vec, { ai: TEAMS.find(x => x.id === team)?.ai, car, who: st.a.u }); if (!O.length) return; if (q.m === 'to') { const z = cur()!; edit(x => putScene({ ...x, next: p.next, objs: [...x.objs.map(o => o.id === st.a.u ? { ...o, yaw: O[0].yaw, d: { ...o.d, route: O[0].id, ...(VFIRE(o) ? { fire: 'never', mgfire: 'never' } : {}) } } : o), ...O] }, { ...z, made: [...z.made, ...O.map(o => o.id)], steps: z.steps.map((y, j) => j === i ? { ...y, a: { ...y.a, to: O[1].id } } : y) })); goOn(); return } fill(O[0].id, O, p.next) } } })
}
let fillNow: (v: any) => void = () => { }
/** a tank of a recipe only fires when the scene says so */
const VFIRE = (o: Obj) => get().scn?.rest.some(r => r.t === 'fire') && ['tiger', 'panzer', 't34', 'tigercamo', 'panzercamo'].includes(o.d.veh)

/** one order from the right click menu; it only asks when */
export function order(who: string, t: string, a: Record<string, any>, add: Obj[] = [], next = 0) { const id = openScene('', { alone: true }), s = cur(); if (!s) return; write({ ...s, steps: [{ t, a: { u: who, ...a } }] }, add, next); set({ scn: { id, m: 'when', rest: [], pick: who } }); if (missing({ t, a: { u: who, ...a } } as Act)) askStep(0) }
/** the orders that make sense for what was clicked */
export function ordersFor(o: Obj, hit: Obj | undefined, key: string, at: Vec): { l: L; icon: string; go: () => void }[] {
  if (o.t !== 'soldier') return []; const mk = (m: AskMode) => { const p = { ...get().p }; return { O: answer(p, m, at, { who: o.id }), n: p.next } }, R: { l: L; icon: string; go: () => void }[] = [], add = (l: L, icon: string, go: () => void) => R.push({ l, icon, go })
  if (key && hit) add(['Bu kapıyı kırsın', 'Break this door in'], 'door', () => order(o.id, 'kick', { o: hit.id + ':' + key })); if (hit?.t === 'part' && hit.d.door) add(['Bu kapıyı kırsın', 'Break this door in'], 'door', () => order(o.id, 'kick', { o: hit.id }))
  if (hit?.t === 'mg') add(['Bu MG’nin başına geçsin', 'Take this machine gun'], 'mg', () => order(o.id, 'mg', { m: hit.id })); if (hit?.t === 'vehicle' && hit.d.veh === 'truck') add(['Bu kamyona binsin', 'Get in this truck'], 'vehicle', () => order(o.id, 'board', { v: hit.id }))
  if (hit?.t === 'soldier' && hit.id !== o.id && String(hit.d.ai).slice(0, 4) !== String(o.d.ai).slice(0, 4)) add(['Buna saldırsın', 'Attack him'], 'warn', () => order(o.id, 'attack', { t: hit.id })); if (hit?.t === 'player' && String(o.d.ai).startsWith('axis')) add(['Oyuncuya saldırsın', 'Attack the player'], 'warn', () => order(o.id, 'attack', { t: '@player' }))
  if (hit?.t === 'wall') add(['Üstünden atlasın', 'Jump over it'], 'up', () => { const { O, n } = mk('climb'); order(o.id, 'hop', { o: O[0].id }, O, n) })
  if (!hit || ['house', 'building', 'part', 'block', 'road', 'rubble'].includes(hit.t)) { add(['Buraya gitsin…', 'Go here…'], 'wp', () => { const { O, n } = mk('wp'); order(o.id, 'go', { w: O[0].id }, O, n) }); add(['Burada nöbet tutsun…', 'Guard this place…'], 'zone', () => { const { O, n } = mk('place'); order(o.id, 'guard', { p: O[0].id }, O, n) }); add(['Buraya bomba atsın…', 'Throw a grenade here…'], 'fx', () => { const { O, n } = mk('place'); order(o.id, 'nade', { p: O[0].id }, O, n) }) } return R
}

/** the trial starts just outside the place that starts the scene */
export function trial(p: Project, id: string): Project {
  const s = p.scenes?.find(q => q.id === id), z = p.objs.find(o => o.id === s?.when.a.z), pl = p.objs.find(o => o.t === 'player'), q = apply({ ...p, scenes: p.scenes?.map(x => x.id === id ? { ...x, need: [], warn: '', ...(x.when.t === 'signal' || ['dead', 'blown', 'used', 'dooropen'].includes(x.when.t) ? { when: { t: 'time', a: { sec: 4 } } } : {}) } : x) }); if (!z || !pl) return q
  let a = Math.atan2(pl.p[1] - z.p[1], pl.p[0] - z.p[0]); const r = Math.hypot(z.d.w, z.d.l) / 2 + 130, H = (p.terrain.n - 1) * p.terrain.cell / 2 - 120; for (let i = 0; i < 8 && (Math.abs(z.p[0] + Math.cos(a) * r) > H || Math.abs(z.p[1] + Math.sin(a) * r) > H); i++) a += Math.PI / 4
  return { ...q, objs: q.objs.map(o => o.id === pl.id ? { ...o, p: [z.p[0] + Math.cos(a) * r, z.p[1] + Math.sin(a) * r, z.p[2]] as Vec, yaw: (a * 180 / Math.PI + 180) % 360 } : o) }
}

export const whenText = (w: Sc['when'], t: (l: L) => string) => w.t === 'enter' ? t(['Oyuncu bu yere gelince', 'When the player gets here']) : w.t === 'start' ? t(['Oyun başlayınca', 'When the game starts']) : w.t === 'time' ? t([`${w.a.sec} saniye sonra`, `After ${w.a.sec} seconds`]) : w.t === 'signal' ? t([`“${get().p.scenes?.find(q => q.id === sceneOf(w.a.name))?.name ?? '?'}” bitince`, `When “${get().p.scenes?.find(q => q.id === sceneOf(w.a.name))?.name ?? '?'}” is over`]) : w.t === 'dead' ? t([`${nameOf(w.a.u)} yok edilince`, `When ${nameOf(w.a.u)} is destroyed`]) : w.t === 'blown' ? t([`${nameOf(w.a.o)} patlayınca`, `When ${nameOf(w.a.o)} blows up`]) : w.t === 'dooropen' ? t(['Bu kapı açılınca', 'When this door opens']) : w.t === 'used' ? t([`${nameOf(w.a.o)} alınınca ya da kullanılınca`, `When ${nameOf(w.a.o)} is used or taken`]) : ''
const needText = (c: Cond, t: (l: L) => string) => c.t === 'wiped' ? t([`${nameOf(c.a.u)} yok edilmiş`, `${nameOf(c.a.u)} destroyed`]) : c.t === 'objis' ? t([`${c.a.n}. görev tamam`, `Objective ${c.a.n} done`]) : c.t === 'wasblown' ? t([`${nameOf(c.a.o)} patlamış`, `${nameOf(c.a.o)} blown up`]) : c.t === 'wasopen' ? t(['Kapı açılmış', 'Door open']) : c.t === 'wassig' ? t([`“${get().p.scenes?.find(q => q.id === sceneOf(c.a.name))?.name ?? '?'}” bitmiş`, `“${get().p.scenes?.find(q => q.id === sceneOf(c.a.name))?.name ?? '?'}” over`]) : t([`${nameOf(c.a.o)} yapılmış`, `${nameOf(c.a.o)} done`])

/** a scene as one readable sentence */
export function SceneSay({ id }: { id: string }) { const t = useT(), s = useS(q => q.p.scenes)?.find(q => q.id === id); if (!s) return null; return <ol className="say"><li><b>{whenText(s.when, t)}</b></li>{!!s.need.length && <li>{t(['Ama önce: ', 'But first: '])}{s.need.map(c => needText(c, t)).join(' + ')}</li>}{s.truce && <li>{t(['O ana kadar kimse ateş etmez', 'Nobody fires before that'])}</li>}{s.steps.map((q, i) => <li key={i}>{i + 1}. {t(STEPS[q.t].s(nameOf, q.a))}</li>)}</ol> }
function Tile({ icon, l, s, on, k }: { icon: string; l: string; s?: string; on: () => void; k?: string }) { return <button className={'tile2 ' + (k ?? '')} onClick={on} title={s}><i><Icon n={icon} s={24} /></i><b>{l}</b>{s && <small>{s}</small>}</button> }
function Answer({ ask }: { ask: Ask }) {
  const t = useT(), p = useS(s => s.p), [v, sv] = useState(''); useEffect(() => sv(''), [ask])
  if (ask.m === 'text') return <form className="ansf" onSubmit={e => { e.preventDefault(); if (v.trim()) fillNow(v.trim()) }}><input autoFocus value={v} maxLength={140} onChange={e => sv(e.target.value)} placeholder={t(['Buraya yaz', 'Type here'])} aria-label={t(ask.q)} /><button className="btn go" disabled={!v.trim()}>{t(['Tamam', 'OK'])}</button></form>
  if (ask.m === 'sec') return <div className="ansf">{[2, 5, 10, 20, 30].map(n => <button key={n} className="btn" onClick={() => fillNow(n)}>{n} {t(['saniye', 'seconds'])}</button>)}</div>
  if (ask.m === 'objn') { const O = objectives(p); return <div className="ansf">{O.map(o => <button key={o.n} className="btn" onClick={() => fillNow(o.n)}>{o.n}. {o.text}</button>)}{!O.length && <p className="dim">{t(['Henüz görev yok. Önce “Görev verilsin” adımını ekle.', 'There is no objective yet. Add “New objective” first.'])}</p>}</div> }
  return null
}

export function SceneBar({ play }: { play: (p: Project) => void }) {
  const t = useT(), u = useS(s => s.scn), p = useS(s => s.p), tool = useS(s => s.tool), sc = p.scenes?.find(q => q.id === u?.id), [all, sa] = useState(false)
  // Esc or another tool ends the question: a step without its answer is taken back
  useEffect(() => { if (!u || u.m !== 'ask' || tool.k === 'ask' || ['text', 'sec', 'objn'].includes(u.ask?.m ?? '')) return; const s = cur(); if (s?.steps.some(q => !doneStep(q))) patch({ steps: s.steps.filter(doneStep) }); ui({ m: cur()?.when.t ? 'next' : 'when', ask: undefined, rest: [] }) }, [tool])
  useEffect(() => { if (u && !sc) set({ scn: null, tool: { k: 'select' } }) }, [u, sc]); useEffect(() => sa(false), [u?.m])
  if (!u || !sc) return null
  const others = (p.scenes ?? []).filter(q => q.id !== sc.id && q.steps.length), O = offer(p, sc), step = (k: string) => <Tile key={k} icon={STEPS[k].icon} l={t(STEPS[k].l)} on={() => addStep(k)} />, whoN = O.who ? nameOf(O.who) : '', recipe = (r: Recipe) => { patch({ name: t(r.l), truce: r.truce ? { back: true } : null }); askWhenZone(r.steps) }
  const back = <button className="btn s" onClick={() => ui({ m: sc.when.t ? 'next' : 'when' })}><Icon n="undo" s={15} />{t(['Geri', 'Back'])}</button>, objs = objectives(p)
  return <section className="scn" aria-label={t(['Sahne kur', 'Make a scene'])}>
    <header><Icon n="story" s={18} /><input className="nm" value={sc.name} aria-label={t(['Sahnenin adı', 'Name of the scene'])} onChange={e => { const v = e.target.value; edit(q => putScene(q, { ...cur()!, name: v }), 'scn') }} />
      <button className={'tog' + (sc.truce ? ' on' : '')} role="switch" aria-checked={!!sc.truce} onClick={() => patch({ truce: sc.truce ? null : { back: true } })} title={t(['Sahne başlayana kadar bütün askerler ve tanklar bekler', 'All soldiers and tanks hold their fire until the scene starts'])}><i />{t(['O ana kadar kimse ateş etmesin', 'Nobody fires before it'])}</button>{sc.truce && <label className="ck"><input type="checkbox" checked={sc.truce.back} onChange={e => patch({ truce: { back: e.target.checked } })} />{t(['Vurulursa karşılık versin', 'Fires back when hit'])}</label>}
      <span className="sp" /><button className="btn" disabled={!sc.steps.some(doneStep) || !sc.when.t} onClick={() => play(trial(get().p, sc.id))}><Icon n="play" s={15} />{t(['Bu sahneyi dene', 'Try this scene'])}</button><button className="ib bad" title={t(['Sahneyi sil', 'Delete the scene'])} onClick={() => { edit(q => dropScene(q, sc.id)); set({ scn: null, tool: { k: 'select' }, sel: [] }); toast('Sahne silindi', 'Scene deleted') }}><Icon n="trash" /></button><button className="btn go" onClick={closeScene}><Icon n="check" s={15} />{t(['Bitti', 'Done'])}</button></header>
    <ol className="strip">
      <li className={'when' + (u.m === 'when' || u.pick === 'when' ? ' now' : '')}><button onClick={() => { set({ tool: { k: 'select' } }); ui({ m: 'when', rest: [] }) }}><small>{t(['Ne zaman?', 'When?'])}</small><b>{sc.when.t ? whenText(sc.when, t) : t(['Seç', 'Choose'])}</b></button></li>
      <li className={'need' + (sc.need.length ? '' : ' none') + (u.m === 'need' || u.pick === 'need' ? ' now' : '')}><button onClick={() => { set({ tool: { k: 'select' } }); ui({ m: 'need', rest: [] }) }}><small>{t(['Ama önce', 'But first'])}</small><b>{sc.need.length ? sc.need.map(c => needText(c, t)).join(' + ') : t(['Şart yok', 'No condition'])}</b></button></li>
      {sc.steps.map((s, i) => <li key={i} className={'do' + (u.m === 'ask' && u.i === i && !u.pick ? ' now' : '')}><button onClick={() => { const o = s.a.o ?? s.a.m ?? s.a.w ?? s.a.p ?? s.a.v ?? s.a.u; if (o) set({ sel: [String(o).split(':')[0]] }) }}><small>{i + 1}{i > 0 && ' · ' + (sc.steps[i - 1].bg ? t(['aynı anda', 'at the same time']) : t(['sonra', 'then']))}</small><b>{t(STEPS[s.t].s(nameOf, s.a))}</b></button><span className="tools">{i < sc.steps.length - 1 && <button title={t(sc.steps[i].bg ? ['Bu iş bitince sıradakine geç', 'Go on when this is done'] : ['Beklemeden sıradakine geç', 'Go on without waiting'])} className={s.bg ? 'on' : ''} onClick={() => patch({ steps: sc.steps.map((q, j) => j === i ? { ...q, bg: !q.bg } : q) })}><Icon n="time" s={13} /></button>}{i > 0 && <button title={t(['Öne al', 'Earlier'])} onClick={() => { const l = [...sc.steps];[l[i - 1], l[i]] = [l[i], l[i - 1]]; patch({ steps: l }) }}><Icon n="undo" s={13} /></button>}<button title={t(['Çıkar', 'Remove'])} onClick={() => { patch({ steps: sc.steps.filter((_, j) => j !== i) }); set({ tool: { k: 'select' } }); ui({ m: 'next' }) }}><Icon n="x" s={13} /></button></span></li>)}
      {sc.when.t && <li className={'plus' + (['next', 'team', 'car'].includes(u.m) ? ' now' : '')}><button onClick={() => { set({ tool: { k: 'select' } }); ui({ m: 'next', rest: [] }) }}><Icon n="plus" s={16} /><b>{sc.steps.length ? t(['Sonra?', 'Then?']) : t(['Ne olsun?', 'What happens?'])}</b></button></li>}
    </ol>
    <div className="qa">
      {u.m === 'when' && <><h4>{t(['Bu sahne ne zaman başlasın?', 'When does this scene start?'])}</h4><div className="tiles">{u.pick && others.some(q => q.steps.some(s => s.a.u === u.pick)) && (() => { const q = others.filter(q => q.steps.some(s => s.a.u === u.pick)).at(-1)!; return <Tile icon="check" l={t(['Önceki işi bitince', 'When his last job is done'])} s={q.name} on={() => { patch({ when: afterScene(q.id) }); goOn() }} /> })()}<Tile icon="flag" l={t(['Oyuncu bir yere gelince', 'The player gets somewhere'])} on={() => askWhenZone(u.rest)} /><Tile icon="play" l={t(['Oyun başlayınca', 'The game starts'])} on={() => { patch({ when: { t: 'start', a: {} } }); goOn() }} /><Tile icon="time" l={t(['Biraz sonra', 'A little later'])} on={() => ui({ m: 'time' })} /><Tile icon="fx" l={t(['Bir şey yok edilince, açılınca ya da alınınca', 'Something is destroyed, opened or taken'])} on={() => askThing('when')} />{others.filter(q => !u.pick || q !== others.filter(z => z.steps.some(s => s.a.u === u.pick)).at(-1)).map(q => <Tile key={q.id} icon="story" l={t([`“${q.name}” bitince`, `“${q.name}” is over`])} on={() => { patch({ when: afterScene(q.id) }); goOn() }} />)}</div>
        {!sc.steps.length && !sc.when.t && <><h4>{t(['Ya da hazır bir tarifle başla', 'Or start from a recipe'])}</h4><div className="tiles recs">{RECIPES.map(r => <Tile key={r.id} icon={r.icon} l={t(r.l)} s={t(r.s)} on={() => recipe(r)} />)}</div></>}</>}
      {u.m === 'time' && <><h4>{t(['Oyun başladıktan kaç saniye sonra?', 'How many seconds after the start?'])}</h4><div className="ansf">{[5, 10, 20, 30, 60, 120].map(n => <button key={n} className="btn" onClick={() => { patch({ when: { t: 'time', a: { sec: n } } }); goOn() }}>{n} {t(['saniye', 'seconds'])}</button>)}{back}</div></>}
      {u.m === 'need' && <><h4>{t(['Önce ne yapılmış olsun? Yapılmadan oraya gidilirse hiçbir şey olmaz.', 'What has to be done first? Without it nothing happens there.'])}</h4><div className="tiles"><Tile icon="pick" l={t(['Haritadan göster', 'Show it on the map'])} s={t(['Tank yok edilsin, kapı açılsın, eşya alınsın…', 'Tank destroyed, door opened, item taken…'])} on={() => askThing('need')} />{objs.map(o => <Tile key={o.n} icon="mission" l={t([`${o.n}. görev tamamlansın`, `Objective ${o.n} is done`])} s={o.text} on={() => addNeed({ t: 'objis', a: { n: o.n, how: 'done' } })} />)}{others.filter(q => q.when.a.name !== afterScene(sc.id).a.name).map(q => <Tile key={q.id} icon="story" l={t([`“${q.name}” bitsin`, `“${q.name}” is over`])} on={() => addNeed({ t: 'wassig', a: afterScene(q.id).a })} />)}</div>
        {!!sc.need.length && <div className="needs">{sc.need.map((c, i) => <span key={i} className="chip">{needText(c, t)}<button title={t(['Kaldır', 'Remove'])} onClick={() => patch({ need: sc.need.filter((_, j) => j !== i) })}><Icon n="x" s={12} /></button></span>)}<label><span>{t(['Erken gelirse ekranda yazsın', 'Text for who comes too early'])}</span><input value={sc.warn} placeholder={t(['Boş bırakırsan yazı çıkmaz', 'Leave empty for no text'])} onChange={e => { const v = e.target.value; edit(q => putScene(q, { ...cur()!, warn: v }), 'warn') }} /></label></div>}{back}</>}
      {u.m === 'team' && <><h4>{t(['Kim gelsin?', 'Who comes?'])}</h4><div className="tiles">{TEAMS.map(x => <Tile key={x.id} icon="soldier" l={t(x.l)} on={() => addStep('come', { team: x.id })} k={'tm-' + (x.id === 'axis' ? 'axis' : 'ally')} />)}</div>{back}</>}
      {u.m === 'car' && <><h4>{t(['Hangi araç?', 'Which vehicle?'])}</h4><div className="tiles">{CARS.map(x => <Tile key={x.id} icon="vehicle" l={t(x.l)} on={() => addStep('car', { car: x.id })} />)}</div>{back}</>}
      {u.m === 'next' && sc.when.t && <>{!!O.own.length && <><h4>{t([`${whoN} ne yapsın?`, `What does ${whoN} do?`])}</h4><div className="tiles">{O.own.map(step)}</div></>}{(!O.own.length || all) ? <><h4>{t(O.own.length ? ['Başka ne olsun?', 'What else happens?'] : ['Ne olsun?', 'What happens?'])}</h4><div className="tiles">{O.free.map(step)}</div></> : <button className="more" onClick={() => sa(true)}><Icon n="plus" s={14} />{t(['Başka bir şey olsun: yeni asker, araç, patlama, görev…', 'Something else: more soldiers, a vehicle, an explosion, an objective…'])}</button>}</>}
      {u.m === 'ask' && u.ask && <><h4 className="big">{t(u.ask.q)}</h4><Answer ask={u.ask} /><button className="btn s" onClick={() => { if (tool.k === 'ask') set({ tool: { k: 'select' } }); else { patch({ steps: sc.steps.filter(doneStep) }); ui({ m: 'next', ask: undefined, rest: [] }) } }}><Icon n="x" s={14} />{t(['Vazgeç', 'Cancel'])}</button></>}
    </div></section>
}
/** a scene in which this soldier or vehicle appears; only the moment is asked */
export function comeLater(o: Obj) { const id = openScene('', { alone: true }), s = cur(); if (!s) return; write({ ...s, name: T([`${objName(o)} gelsin`, `${objName(o)} comes`]), steps: [{ t: o.t === 'vehicle' ? 'car' : 'come', a: { u: o.id, ...(o.t === 'vehicle' ? { to: o.d.route || '-' } : {}) } }] }); set({ scn: { id, m: 'when', rest: [] } }) }
/** what happens with the selected thing, and a short way to add something */
export function InScenes({ o }: { o: Obj }) {
  const t = useT(), p = useS(s => s.p), L = (p.scenes ?? []).filter(s => JSON.stringify([s.when, s.steps, s.need]).includes(`"${o.id}`)), zone = o.t === 'zone', unit = o.t === 'soldier' || o.t === 'vehicle'; if (!zone && !unit && !L.length) return null
  return <section><h3>{t(['Sahneler', 'Scenes'])}</h3>{L.map(s => <button key={s.id} className="btn s scl" onClick={() => openScene(s.id)}><Icon n="story" s={15} />{s.name}</button>)}{zone && <button className="btn" onClick={() => { openScene(); const s = cur(); if (s) write({ ...s, when: whenOf(o)! }); ui({ m: 'next' }) }}><Icon n="plus" s={15} />{t(['Girince ne olsun?', 'What happens on entering?'])}</button>}{unit && !L.some(s => s.steps.some(q => ['come', 'car'].includes(q.t) && q.a.u === o.id)) && <button className="btn" onClick={() => comeLater(o)}><Icon n="time" s={15} />{t(['Sonradan gelsin…', 'Comes later…'])}</button>}</section>
}
/** everything that is drawn by hand, in one place */
const DRAW: { l: L; s: L; icon: string; tool: any }[] = [
  { l: ['Bölge', 'Zone'], s: ['Basılı tut, köşeden köşeye çek', 'Hold and drag from corner to corner'], icon: 'zone', tool: { k: 'place', t: 'zone', d: {} } },
  { l: ['Yol', 'Road'], s: ['Tıkla tıkla ilerle ya da kalem gibi çiz', 'Click along, or draw like with a pen'], icon: 'road', tool: { k: 'line', t: 'road', d: { line: 'dirtroad', w: 220 }, pts: [] } },
  { l: ['Duvar', 'Wall'], s: ['Tıkla tıkla ilerle, çift tık bitirir', 'Click along, double click ends it'], icon: 'wall', tool: { k: 'line', t: 'wall', d: { line: 'stone' }, pts: [] } },
  { l: ['Nehir', 'River'], s: ['Yatağı kendiliğinden kazılır', 'Its bed is dug by itself'], icon: 'river', tool: { k: 'line', t: 'river', d: { tex: 'sfx/stalingradwater', w: 480, deep: 96, bank: 180, bend: 100 }, pts: [] } },
  { l: ['Görünmez duvar', 'Invisible wall'], s: ['Oyuncu ya da askerler geçemez', 'Stops the player or the soldiers'], icon: 'border', tool: { k: 'line', t: 'border', d: {}, pts: [] } },
  { l: ['Caulk boya', 'Paint caulk'], s: ['Görünmeyecek yüzeyin üstünden geç', 'Brush over faces nobody sees'], icon: 'pen', tool: { k: 'caulk' } },
  { l: ['Caulk blok', 'Caulk block'], s: ['Basılı tutup çiz: boyanmaz, arkasını kapatır', 'Hold and draw: not drawn, hides what is behind'], icon: 'prop', tool: { k: 'place', t: 'block', d: { look: 'caulk' } } }]
export function DrawButton() {
  const t = useT(), scn = useS(s => s.scn), tool = useS(s => s.tool), [m, sm] = useState(false); useEffect(() => { if (!m) return; const f = () => sm(false); addEventListener('click', f); return () => removeEventListener('click', f) }, [m]); if (scn) return null
  const on = DRAW.find(d => d.tool.k === tool.k && d.tool.t === (tool as any).t && (tool.k !== 'place' || d.tool.d.look === tool.d.look))
  return <div className="mw">{on ? <button className="btn drawb lit" onClick={() => set({ tool: { k: 'select' } })}><Icon n={on.icon} />{t(on.l)}<Icon n="x" s={14} /></button> : <button className="btn drawb" onClick={e => { e.stopPropagation(); sm(!m) }}><Icon n="pen" />{t(['Çiz', 'Draw'])}<Icon n="down" s={13} /></button>}{m && <div className="menu">{DRAW.map(d => <button key={d.l[1]} onClick={() => set({ tool: structuredClone(d.tool), sel: [] })}><Icon n={d.icon} s={19} /><span>{t(d.l)}<small>{t(d.s)}</small></span></button>)}</div>}</div>
}
/** button on the map: a new scene, or one of those that are there */
export function SceneButton() {
  const t = useT(), S = useS(s => s.p.scenes), scn = useS(s => s.scn), [m, sm] = useState(false); useEffect(() => { if (!m) return; const f = () => sm(false); addEventListener('click', f); return () => removeEventListener('click', f) }, [m]); if (scn) return null; const L = S?.filter(s => s.steps.length) ?? []
  return <div className="scnb mw"><button className="btn go" onClick={() => openScene()}><Icon n="story" />{t(['Sahne kur', 'Make a scene'])}</button>{!!L.length && <button className="btn go dd" aria-label={t(['Kurduğun sahneler', 'Your scenes'])} onClick={e => { e.stopPropagation(); sm(!m) }}>{L.length}<Icon n="down" s={13} /></button>}{m && <div className="menu">{L.map(s => <button key={s.id} onClick={() => openScene(s.id)}><Icon n="story" s={17} /><span>{s.name}<small>{whenText(s.when, t)}</small></span></button>)}</div>}</div>
}
