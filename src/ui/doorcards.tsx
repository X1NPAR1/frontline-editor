/** Doors on the page of the zones: a card says what a door does, then the door is clicked. The lower cards also ask what makes it happen. */
import { ACTS, EVENTS } from '../core/blocks.ts'
import { newEvent, newObj } from '../core/defaults.ts'
import { kindTo } from '../core/doors.ts'
import { KINDS, defaults } from '../core/schema.ts'
import type { Act, L, Obj, Project, Vec } from '../core/schema.ts'
import { Icon } from './icons.tsx'
import { edit, get, set, t2, toast, useS, useT } from './store.ts'

const stop = () => set({ tool: { k: 'select' } })
const named = (id: string) => { const o = get().p.objs.find(q => q.id === id); return o?.name || t2('Kapı', 'Door') }
type R = { id?: string; key?: string; at?: number[]; w?: number; l?: number }
/** the way a door is written in an action */
const refOf = (r: R) => r.id + (r.key ? ':' + r.key : '')
const askDoor = (q: L, done: (r: R) => void) => set({ view: 'map', sel: [], tool: { k: 'ask', to: ['door'], q, done: (r: R) => { if (r.id) done(r) } } })

const KIND: { k: string; l: L; s: L; i: string; q: L; d: L }[] = [
  { k: 'kick', l: ['F ile kırıp açsın', 'F breaks it open'], s: ['F’ye basınca kapı kırılıp açılır, bir daha kapanmaz', 'Pressing F breaks the door open and it stays open'], i: 'door', q: ['F ile kırılıp açılacak kapıya tıkla', 'Click the door that F breaks open'], d: ['F’ye basınca bu kapı kırılıp açılır', 'Pressing F now breaks this door open'] },
  { k: 'open', l: ['F ile açılıp kapansın', 'F opens and closes it'], s: ['Normal kapı: F açar, bir daha F kapatır', 'A normal door: F opens it, F again closes it'], i: 'door', q: ['F ile açılıp kapanacak kapıya tıkla', 'Click the door that opens with F'], d: ['Bu kapı artık F ile açılıp kapanır', 'This door now opens with F'] },
  { k: 'break', l: ['Ateşle kırılsın', 'Breaks when shot'], s: ['Ateş edince ya da bomba atınca kırılır', 'Shots or a grenade break it'], i: 'target', q: ['Ateşle kırılacak kapıya tıkla', 'Click the door that breaks when shot'], d: ['Bu kapı artık ateşle kırılır', 'This door now breaks when shot'] },
  { k: 'bomb', l: ['Bombayla patlasın', 'Blown open with a bomb'], s: ['F ile bomba kurulur, süre dolunca uçar', 'A bomb is planted with F, then it flies off'], i: 'tnt', q: ['Bomba kurulacak kapıya tıkla', 'Click the door that takes the bomb'], d: ['Bu kapıya artık bomba kurulur', 'A bomb can now be planted on this door'] },
  { k: 'locked', l: ['Kilitli dursun', 'Stays locked'], s: ['Oyuncu açamaz; bir olay ya da asker açabilir', 'The player cannot open it; an event or a soldier can'], i: 'lock', q: ['Kilitlenecek kapıya tıkla', 'Click the door to lock'], d: ['Bu kapı artık kilitli', 'This door is now locked'] }]

/** an area that is on the map already or one that is drawn now */
const askZone = (q: L, then: (p: Project, z: string, add: Obj[]) => void) => set({ tool: { k: 'ask', to: ['zone'], q, ghost: { t: 'zone', d: { w: 320, l: 320 } }, done: (r: R) => { const p = { ...get().p }; if (r.id) then(p, r.id, []); else if (r.at) { const z = newObj(p, 'zone', r.at as Vec, 0, { w: r.w ?? 320, l: r.l ?? 320 }, t2('Kapı bölgesi', 'Door area')); then(p, z.id, [z]) } } } })
const act = (t: string, a: Record<string, any>): Act => ({ t, a: { ...defaults(ACTS[t].f), ...a } })
const ZONEQ: L = ['Şimdi oyuncunun gireceği bölgeye tıkla ya da köşeden köşeye çizerek yeni bir bölge yap', 'Now click the area the player walks into, or draw a new one from corner to corner']
const enter = (p: Project, z: string, add: Obj[], name: string, acts: Act[], lock?: R) => { const e = newEvent(p, 'enter', { ...defaults(EVENTS.enter.f), u: '@player', z, n: 1 }, name); e.acts = acts; e.y = Math.max(0, ...p.events.map(q => q.y + 260)); edit(q0 => { const q = lock ? kindTo(q0, lock, 'locked') : q0; return { ...q, next: Math.max(q.next, p.next), objs: [...q.objs, ...add], events: [...q.events, e] } }); set({ tool: { k: 'select' }, sel: [z], ev: e.id }) }
const doing = (brk: boolean, o: string) => brk ? act('breakdoor', { o, how: 'smash' }) : act('door', { o, on: true })
const lever = (brk: boolean) => askDoor(brk ? ['Kolun kıracağı kapıya tıkla', 'Click the door the lever breaks'] : ['Kolun açacağı kapıya tıkla', 'Click the door the lever opens'], d => {
  const D = { mode: 'press', model: 'switch_objective_incomplete' }
  set({ tool: { k: 'ask', to: [], q: ['Şimdi kolu nereye koyacaksan oraya tıkla', 'Now click where the lever goes'], ghost: { t: 'use', d: D }, done: (r: R) => { if (!r.at) return; const p = { ...get().p }, u = newObj(p, 'use', r.at as Vec, 0, { ...D, acts: [doing(brk, refOf(d))] }, t2(brk ? 'Kapıyı kıran kol' : 'Kapıyı açan kol', brk ? 'Lever that breaks the door' : 'Lever that opens the door')); edit(q0 => { const q = kindTo(q0, d, 'locked'); return { ...q, next: Math.max(q.next, p.next), objs: [...q.objs, u] } }); set({ tool: { k: 'select' }, sel: [u.id] }); toast(brk ? 'Kapı kilitlendi. Kola F ile basınca kırılır' : 'Kapı kilitlendi. Kola F ile basınca açılır', brk ? 'The door is locked. The lever breaks it with F' : 'The door is locked. The lever opens it with F') } } }) })
const area = (brk: boolean) => askDoor(brk ? ['Kırılacak kapıya tıkla', 'Click the door that breaks'] : ['Açılacak kapıya tıkla', 'Click the door that opens'], d => askZone(ZONEQ, (p, z, add) => { enter(p, z, add, `${named(d.id!)}: ${t2(brk ? 'kapı kırılsın' : 'kapı açılsın', brk ? 'the door breaks' : 'the door opens')}`, [doing(brk, refOf(d))], d); toast(brk ? 'Oyuncu oraya girince kapı kırılır' : 'Oyuncu oraya girince kapı açılır', brk ? 'The door breaks when the player gets there' : 'The door opens when the player gets there') }))
const soldier = () => { if (!get().p.objs.some(o => o.t === 'soldier')) return toast('Önce haritaya bir asker koy.', 'Place a soldier on the map first.', true)
  set({ view: 'map', sel: [], tool: { k: 'ask', to: ['soldier'], q: ['Kapıyı kıracak askere tıkla', 'Click the soldier who breaks the door'], done: (m: R) => { if (!m.id) return; askDoor(['Kıracağı kapıya tıkla', 'Click the door he breaks'], d => askZone(ZONEQ, (p, z, add) => { enter(p, z, add, `${named(m.id!)}: ${t2('kapıyı kırsın', 'breaks the door')}`, [act('kick', { u: m.id, o: refOf(d) })], d); toast('Oyuncu oraya girince asker kapıyı kırar', 'The soldier breaks the door when the player gets there') })) } } }) }
const DO: { l: L; s: L; i: string; go: () => void }[] = [
  { l: ['Kol kapıyı açsın', 'A lever opens a door'], s: ['Önce kapıya, sonra kolun yerine tıkla', 'Click the door, then the place of the lever'], i: 'lever', go: () => lever(false) },
  { l: ['Kol kapıyı kırsın', 'A lever breaks a door'], s: ['Kola F ile basınca kapı kırılır', 'The door breaks when the lever is used'], i: 'lever', go: () => lever(true) },
  { l: ['Bölgeye girince açılsın', 'Opens when I walk in'], s: ['Önce kapıya, sonra bölgeye tıkla', 'Click the door, then the area'], i: 'zone', go: () => area(false) },
  { l: ['Bölgeye girince kırılsın', 'Breaks when I walk in'], s: ['Önce kapıya, sonra bölgeye tıkla', 'Click the door, then the area'], i: 'zone', go: () => area(true) },
  { l: ['Asker gelip kırsın', 'A soldier breaks it'], s: ['Askere, kapıya ve bölgeye sırayla tıkla', 'Click the soldier, the door and the area'], i: 'soldier', go: soldier }]

export function DoorCards() {
  const t = useT(), now = useS(s => s.tool.k === 'ask' ? (s.tool.q as L | undefined)?.[0] : ''), card = (l: L, s: L, i: string, on: boolean, go: () => void) => <button key={l[0]} className={'kind' + (on ? ' on' : '')} aria-pressed={on} onClick={on ? stop : go}><i style={{ color: KINDS.door.color }}><Icon n={i} s={22} /></i><span><b>{t(l)}</b><small>{t(s)}</small></span></button>
  return <><h3 data-g="use">{t(['Kapılar: aç, kır, kilitle', 'Doors: open, break, lock'])}</h3><p className="tip">{t(['Birini seç, haritadaki kapıya tıkla. Bina kapısıysa önce binaya tıkla, içi açılır.', 'Choose one and click a door on the map. For a door of a building click the building first, it opens up.'])}</p>
    {KIND.map(k => card(k.l, k.s, k.i, now === k.q[0], () => askDoor(k.q, r => { edit(p => kindTo(p, r, k.k)); toast(...k.d) })))}
    <h3 data-g="use">{t(['Kapıyı ne açsın, ne kırsın?', 'What opens or breaks the door?'])}</h3>{DO.map(d => card(d.l, d.s, d.i, false, d.go))}</>
}
