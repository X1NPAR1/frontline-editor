/** Scenes put together on the map: "when this happens, he comes and does that". A scene is only a short description;
 *  apply() turns it into ordinary events, so the scenario page and the game know nothing new. */
import { ACTS } from './blocks.ts'
import { newObj } from './defaults.ts'
import { BLASTKEYS } from './blast.ts'
import { climbSnap } from './world.ts'
import { MOVES, PLANES, VEH, defaults, tagsOf } from './schema.ts'
import type { Act, Cond, Ev, L, Obj, Project, Scene, Vec } from './schema.ts'
export type AskMode = 'zone' | 'man' | 'veh' | 'to' | 'tank' | 'door' | 'mg' | 'place' | 'wp' | 'climb' | 'car' | 'foe' | 'thing' | 'mark' | 'text' | 'sec' | 'objn' | 'air' | 'home' | 'grp'
/** the soldiers behind a reference: one, or everybody with a tag (#house) */
export const squad = (p: Project, u: string): Obj[] => p.objs.filter(o => o.t === 'soldier' && (u.startsWith('#') ? tagsOf(o.d).includes(u.slice(1)) : o.id === u))
/** every tag soldiers carry, with the number of men */
export const squads = (p: Project): { tag: string; men: number; ids: string[] }[] => { const m = new Map<string, Obj[]>(); for (const o of p.objs) if (o.t === 'soldier') for (const g of tagsOf(o.d)) (m.get(g) ?? m.set(g, []).get(g)!).push(o); return [...m].map(([tag, L]) => ({ tag, men: L.reduce((s, o) => s + (o.d.count ?? 1), 0), ids: L.map(o => o.id) })) }
/** puts a tag on things or takes it off */
export const setTag = (p: Project, ids: string[], tag: string, on = true): Project => { const g = tag.replace(/[",#\\]/g, '').trim(); return !g ? p : { ...p, objs: p.objs.map(o => { if (!ids.includes(o.id)) return o; const L = tagsOf(o.d).filter(q => q !== g); if (on) L.push(g); return { ...o, d: { ...o.d, group: L.join(', ') } } }) } }
/** one question of the strip: which setting of the step it fills and how it is answered on the map */
export interface Ask { k: string; q: L; m: AskMode }
export interface StepKind { l: L; icon: string; for: 'none' | 'man' | 'veh'; ask: Ask[]; s: (n: (id: string) => string, a: Record<string, any>) => L; acts: (a: Record<string, any>, p: Project) => Act[]; easy?: boolean; /** answered without a question on the map */ ok?: (a: Record<string, any>) => boolean }
const A = (t: string, a: Record<string, any> = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...a }, ...(bg ? { bg } : {}) })
const until = (u: string, sec = 60) => A('until', { u, sec }), S = (tr: string, en: string): L => [tr, en]
const loops = (p: Project, w: string) => { const seen = new Set<string>(), by = new Map(p.objs.map(o => [o.id, o])); let bad = false; const go = (i: string) => { if (bad || !i) return; if (seen.has(i)) { bad = true; return } seen.add(i); for (const l of by.get(i)?.d.links ?? []) go(l.to) }; go(w); return bad }
const WHERE: Ask = { k: 'p', q: ['Nereye? Haritada bir yere tıkla.', 'Where? Click a place on the map.'], m: 'place' }
/** steps that bring somebody */
export const COMES = ['come', 'car', 'drop', 'squad']
export const STEPS: Record<string, StepKind> = {
  come: { l: ['Asker gelsin', 'Soldiers come'], icon: 'soldier', for: 'none', easy: true, ask: [{ k: 'u', q: ['Nereden gelsin? Haritada bir yere tıkla.', 'Where does he come from? Click the map.'], m: 'man' }], s: (n, a) => S(`${n(a.u)} gelsin`, `${n(a.u)} comes`), acts: (a, p) => [A('spawn', { u: a.u }), until(a.u, p.objs.find(o => o.id === a.u)?.d.chute ? 60 : 20)] },
  drop: { l: ['Paraşütçüler insin', 'Paratroopers land'], icon: 'chute', for: 'none', easy: true, ask: [{ k: 'u', q: ['Nereye insinler? Haritada bir yere tıkla.', 'Where do they land? Click the map.'], m: 'man' }, { k: 'from', q: ['Uçak nereden gelsin? Haritada tıkla, uçak o yandan gelir.', 'Where does the plane come from? Click the map, it comes from that side.'], m: 'air' }, { k: 'to', q: ['Uçak nereye gitsin? Haritada tıkla.', 'Where does the plane fly to? Click the map.'], m: 'air' }], s: (n, a) => S(`${n(a.u)} paraşütle insin`, `${n(a.u)} land by parachute`), acts: a => [A('spawn', { u: a.u }), until(a.u, 60)] },
  squad: { l: ['Grup göreve başlasın', 'A group goes into action'], icon: 'group', for: 'none', easy: true, ask: [{ k: 'u', q: ['Hangi grup?', 'Which group?'], m: 'grp' }, { k: 'o', q: ['Nerede mevzi alsınlar? Bir eve, binaya ya da bölgeye tıkla.', 'Where do they take position? Click a house, a building or an area.'], m: 'home' }], s: (n, a) => S(`${n(a.u)}, ${n(a.o)} içinde mevzi alsın${a.gun ? ', biri MG’ye geçsin' : ''}${a.dr ? ', biri kapıyı açsın' : ''}`, `${n(a.u)} take position in ${n(a.o)}${a.gun ? ', one at the machine gun' : ''}${a.dr ? ', one opens the door' : ''}`), acts: a => [A('garrison', { u: a.u, o: a.o, plan: a.plan ?? {}, m: a.gun ?? '', relief: a.relief ?? true, fix: a.fix ?? false, call: true, dr: a.dr ?? '', dhow: a.dhow ?? 'kick', dw: a.dw ?? '' })] },
  car: { l: ['Araç gelsin', 'A vehicle comes'], icon: 'vehicle', for: 'none', easy: true, ask: [{ k: 'u', q: ['Nereden gelsin? Haritada bir yere tıkla.', 'Where does it come from? Click the map.'], m: 'veh' }, { k: 'to', q: ['Nereye kadar gitsin? Haritada bir yere tıkla.', 'How far does it drive? Click the map.'], m: 'to' }], s: (n, a) => S(`${n(a.u)} gelsin`, `${n(a.u)} comes`), acts: (a, p) => [A('spawn', { u: a.u }), until(a.u, loops(p, p.objs.find(o => o.id === a.u)?.d.route ?? '') ? 5 : 90)] },
  go: { l: ['Bir yere gitsin', 'Goes somewhere'], icon: 'wp', for: 'man', easy: true, ask: [{ k: 'w', q: ['Nereye gitsin? Haritada bir yere tıkla.', 'Where does he go? Click the map.'], m: 'wp' }], s: (n, a) => S(`${n(a.u)} yerine gitsin`, `${n(a.u)} goes to his place`), acts: (a, p) => [A('go', { u: a.u, w: a.w }), until(a.u, loops(p, a.w) ? 5 : 60)] },
  kick: { l: ['Kapıyı kırsın', 'Breaks a door in'], icon: 'door', for: 'man', easy: true, ask: [{ k: 'o', q: ['Hangi kapı? Parlayan kapılardan birine tıkla.', 'Which door? Click one of the shining doors.'], m: 'door' }], s: (n, a) => S(`${n(a.u)} kapıyı kırsın`, `${n(a.u)} breaks the door in`), acts: a => [A('kick', { u: a.u, o: a.o, call: true, safe: !!a.safe })] },
  mg: { l: ["MG'nin başına geçsin", 'Takes a machine gun'], icon: 'mg', for: 'man', easy: true, ask: [{ k: 'm', q: ['Hangi MG? Parlayan bir MG’ye tıkla ya da boş yere tıklayıp yeni koy.', 'Which gun? Click a shining one, or an empty place for a new one.'], m: 'mg' }], s: (n, a) => S(`${n(a.u)} MG’nin başına geçsin`, `${n(a.u)} takes the machine gun`), acts: a => [A('mg', { u: a.u, m: a.m })] },
  attack: { l: ['Saldırsın', 'Attacks'], icon: 'warn', for: 'man', easy: true, ask: [], s: (n, a) => S(`${n(a.u)} saldırsın`, `${n(a.u)} attacks`), acts: (a, p) => [A('attack', { u: a.u, t: a.t || (String(p.objs.find(o => o.id === a.u)?.d.ai).startsWith('ally') ? '@axis' : '@player') })] },
  guard: { l: ['Bir yeri korusun', 'Guards a place'], icon: 'zone', for: 'man', easy: true, ask: [{ ...WHERE, q: ['Nereyi korusun? Haritada bir yere tıkla.', 'What does he guard? Click the map.'] }], s: n => S('Orayı korusun', 'Guards the place'), acts: a => [A('defend', { u: a.u, p: a.p })] },
  garrison: { l: ['Evde mevzi alsınlar', 'Take position in a house'], icon: 'house', for: 'man', easy: true, ask: [{ k: 'o', q: ['Nerede mevzi alsınlar? Bir eve, binaya ya da bölgeye tıkla.', 'Where do they take position? Click a house, a building or an area.'], m: 'home' }], s: (n, a) => S(`${n(a.u)}, ${n(a.o)} içinde mevzi alsın`, `${n(a.u)} take position in ${n(a.o)}`), acts: a => [A('garrison', { u: a.u, o: a.o, plan: a.plan ?? {}, m: a.gun ?? '', relief: a.relief ?? true, fix: a.fix ?? false })] },
  follow: { l: ['Beni takip etsin', 'Follows me'], icon: 'pick', for: 'man', easy: true, ask: [], s: (n, a) => (a.dist ?? 280) < 200 ? S(`${n(a.u)} hemen yanımda gelsin`, `${n(a.u)} stays right beside me`) : (a.dist ?? 280) > 450 ? S(`${n(a.u)} beni uzaktan takip etsin`, `${n(a.u)} follows me at a distance`) : S(`${n(a.u)} beni takip etsin`, `${n(a.u)} follows me`), acts: a => [A('follow', { u: a.u, dist: a.dist ?? 280 })] },
  say: { l: ['Konuşsun', 'Speaks'], icon: 'talk', for: 'man', easy: true, ask: [{ k: 'text', q: ['Ne desin?', 'What does he say?'], m: 'text' }], s: (n, a) => S(`${n(a.u)}: “${a.text ?? ''}”`, `${n(a.u)}: “${a.text ?? ''}”`), acts: a => [A('say', { u: a.u, text: a.text, snd: a.snd ?? '' })] },
  nade: { l: ['Bomba atsın', 'Throws a grenade'], icon: 'fx', for: 'man', easy: true, ask: [WHERE], s: (n, a) => S(`${n(a.u)} bomba atsın`, `${n(a.u)} throws a grenade`), acts: a => [A('nade', { u: a.u, p: a.p })] },
  hop: { l: ['Duvardan atlasın', 'Jumps a wall'], icon: 'up', for: 'man', easy: true, ask: [{ k: 'o', q: ['Hangi duvar ya da çit? Atlayacakları yere tıkla.', 'Which wall or fence? Click where they jump.'], m: 'climb' }], s: (n, a) => a.more?.length ? S(`${n(a.u)} ${a.more.length + 1} yerden atlasın${a.gap ? `, ${a.gap} saniye arayla` : ', hepsi birden'}`, `${n(a.u)} jump in ${a.more.length + 1} places${a.gap ? `, ${a.gap} seconds apart` : ', all at once'}`) : S(`${n(a.u)} üstünden atlasın`, `${n(a.u)} jumps over`), acts: a => [A('hop', { u: a.u, o: a.o, call: false, gap: a.gap ?? 1.2, more: a.more ?? [] })] },
  board: { l: ['Araca binsin', 'Gets in a vehicle'], icon: 'vehicle', for: 'man', easy: true, ask: [{ k: 'v', q: ['Hangi araç? Parlayan birine tıkla.', 'Which vehicle? Click a shining one.'], m: 'car' }], s: (n, a) => S(`${n(a.u)} araca binsin`, `${n(a.u)} gets in the vehicle`), acts: a => [A('board', { u: a.u, v: a.v })] },
  unload: { l: ['Askerleri indirsin', 'Men get out'], icon: 'soldier', for: 'veh', easy: true, ask: [], s: () => S('Askerler insin', 'The men get out'), acts: a => [A('unload', { v: a.u })] },
  fire: { l: ['Ateşe başlasın', 'Opens fire'], icon: 'fx', for: 'veh', easy: true, ask: [], s: (n, a) => a.with === 'gun' ? S(`${n(a.u)} topuyla ateşe başlasın`, `${n(a.u)} opens fire with the main gun`) : a.with === 'mg' ? S(`${n(a.u)} makinelisiyle ateşe başlasın`, `${n(a.u)} opens fire with the machine gun`) : S(`${n(a.u)} ateşe başlasın`, `${n(a.u)} opens fire`), acts: a => [A('vfire', { v: a.u, on: a.with !== 'mg' }), A('vmg', { v: a.u, on: a.with !== 'gun' })] },
  aim: { l: ['Topunu buna çevirsin', 'Aims at this'], icon: 'target', for: 'veh', easy: true, ask: [{ k: 'p', q: ['Topuyla neye ateş etsin? Haritada bir şeye ya da bir yere tıkla.', 'What does the main gun fire at? Click a thing or a place.'], m: 'mark' }], s: (n, a) => S(`${n(a.u)} topunu ${n(a.p)} hedefine çevirsin`, `${n(a.u)} aims at ${n(a.p)}`), acts: a => [A('vtarget', { v: a.u, p: a.p })] },
  shot: { l: ['Bir top atışı yapsın', 'Fires one shell'], icon: 'fx', for: 'veh', easy: true, ask: [{ k: 'p', q: ['Top mermisi nereye gitsin? Haritada bir şeye ya da bir yere tıkla.', 'Where does the shell go? Click a thing or a place.'], m: 'mark' }], s: (n, a) => S(`${n(a.u)} buraya bir top mermisi atsın: ${n(a.p)}`, `${n(a.u)} fires one shell at ${n(a.p)}`), acts: a => [A('vshot', { v: a.u, p: a.p, ...Object.fromEntries(BLASTKEYS.filter(k => a[k] !== undefined).map(k => [k, a[k]])) })] },
  hold: { l: ['Ateşi kessin', 'Ceases fire'], icon: 'x', for: 'veh', easy: true, ask: [], s: (n, a) => S(`${n(a.u)} ateşi kessin`, `${n(a.u)} ceases fire`), acts: a => [A('vfire', { v: a.u, on: false }), A('vmg', { v: a.u, on: false })] },
  drive: { l: ['Yola devam etsin', 'Drives on'], icon: 'vwp', for: 'veh', ask: [], s: (n, a) => S(`${n(a.u)} yola devam etsin`, `${n(a.u)} drives on`), acts: a => [A('vgo', { v: a.u }), until(a.u, 90)] },
  plane: { l: ['Uçak gelsin', 'A plane comes'], icon: 'plane', for: 'none', easy: true, ask: [{ ...WHERE, q: ['Nerenin üstüne gelsin? Haritada bir yere tıkla.', 'Over which place? Click the map.'] }], s: (_n, a) => { const m = MOVES.find(q => q[0] === (a.mv ?? 'dive'))?.[1] ?? MOVES[0][1], k = PLANES.find(q => q[0] === (a.kind ?? 'stuka'))?.[1] as L ?? ['Uçak', 'Plane']; return S(`${k[0]}: ${m[0]}`, `${k[1]}: ${m[1]}`) }, acts: a => [A('fly', { q: a.p, m: a.mv ?? 'dive', kind: a.kind ?? 'stuka' })] },
  boom: { l: ['Patlama olsun', 'Something explodes'], icon: 'fx', for: 'none', easy: true, ask: [{ ...WHERE, q: ['Nerede patlasın? Haritada bir yere tıkla.', 'Where? Click the map.'] }], s: () => S('Patlama olsun', 'An explosion'), acts: a => [A('boom', { p: a.p })] },
  blast: { l: ['Kapı patlasın', 'A door blows up'], icon: 'breach', for: 'none', easy: true, ask: [{ k: 'o', q: ['Hangi kapı? Parlayan kapılardan birine tıkla.', 'Which door? Click one of the shining doors.'], m: 'door' }], s: () => S('Kapı patlasın', 'The door blows up'), acts: a => [A('breakdoor', { o: a.o, how: 'blast' })] },
  obj: { l: ['Görev verilsin', 'New objective'], icon: 'mission', for: 'none', easy: true, ask: [{ k: 'text', q: ['Görev ne? Örnek: Tankı yok et', 'What is the objective? For example: Destroy the tank'], m: 'text' }, { k: 'p', q: ['Hedef nerede? Haritada tıkla: tank, bomba yeri ya da bir yer.', 'Where is it? Click a tank, a bomb spot or a place.'], m: 'thing' }], s: (n, a) => S(`Görev: ${a.text ?? ''}`, `Objective: ${a.text ?? ''}`), acts: a => [A('obj', { n: a.n ?? 1, text: a.text, p: a.p })] },
  objdone: { l: ['Görev tamamlansın', 'Objective done'], icon: 'check', for: 'none', easy: true, ask: [{ k: 'n', q: ['Hangi görev?', 'Which objective?'], m: 'objn' }], s: (n, a) => S(`${a.n}. görev tamam`, `Objective ${a.n} done`), acts: a => [A('objdone', { n: a.n })] },
  text: { l: ['Ekranda yazı çıksın', 'Text on screen'], icon: 'info', for: 'none', easy: true, ask: [{ k: 'text', q: ['Ne yazsın?', 'What does it say?'], m: 'text' }], s: (n, a) => S(`Yazı: “${a.text ?? ''}”`, `Text: “${a.text ?? ''}”`), acts: a => [A('hint', { text: a.text })] },
  wait: { l: ['Zamanlayıcı', 'Timer'], icon: 'time', for: 'none', easy: true, ask: [{ k: 'sec', q: ['Sıradaki şey kaç saniye sonra olsun?', 'How many seconds until the next thing happens?'], m: 'sec' }], s: (n, a) => S(`${a.sec} saniye geçsin`, `${a.sec} seconds go by`), acts: a => [A('wait', { sec: a.sec, rnd: 0 })] },
  hunt: { l: ['Tank ekibi tankı patlatsın', 'Tank hunters blow up a tank'], icon: 'breach', for: 'none', easy: true, ask: [{ k: 'u', q: ['Tank ekibi (2 asker) nereden gelsin? Haritada bir yere ya da bir askere tıkla.', 'Where do the two tank hunters come from? Click the map or a soldier.'], m: 'man' }, { k: 'v', q: ['Hangi tankı patlatsınlar? Parlayan bir tanka tıkla ya da boş yere yeni tank koy.', 'Which tank? Click a shining one, or an empty place for a new one.'], m: 'tank' }, { k: 'w', q: ['Tanktan inince nereye gitsinler? Haritada bir yere tıkla.', 'Where do they go when they are off the tank? Click the map.'], m: 'wp' }], s: (n, a) => S(`${n(a.v)}: tank ekibi patlatsın`, `${n(a.v)}: blown up by tank hunters`), acts: a => [A('tankhunt', { u: a.u, v: a.v, w: a.w, sec: 3, call: true }), until(a.u, 40)] },
  waves: { l: ['Dalga dalga gelsinler', 'Attack in waves'], icon: 'vehicle', for: 'none', easy: true, ask: [], ok: a => !!a.l?.length, s: (n, a) => S(`${a.n} dalga ${a.kind === 'men' ? 'asker' : a.kind === 'truck' ? 'kamyon' : 'tank'}, ${a.l?.length ?? 0} yoldan`, `${a.n} waves of ${a.kind === 'men' ? 'soldiers' : a.kind === 'truck' ? 'trucks' : 'tanks'} from ${a.l?.length ?? 0} sides`), acts: a => [A('vwaves', { l: a.l, n: a.n, order: a.order ?? 'turn', hold: a.hold, gap: a.gap, most: a.most ?? 4, o: a.o ?? 0, text: a.text ?? '', star: a.star })] },
  ready: { l: ['Hazır sahne ekle', 'Add a ready scene'], icon: 'story', for: 'none', easy: true, ask: [], ok: a => !!a.acts?.length, s: (n, a) => S(`Hazır sahne: ${a.name}`, `Ready scene: ${a.name}`), acts: a => a.acts },
  save: { l: ['Oyun kaydedilsin', 'Save the game'], icon: 'save', for: 'none', easy: true, ask: [], s: () => S('Oyun kaydedilsin', 'The game is saved'), acts: () => [A('save')] },
  win: { l: ['Bölüm bitsin', 'Mission complete'], icon: 'flag', for: 'none', easy: true, ask: [], s: () => S('Bölüm bitsin', 'The mission is won'), acts: () => [A('win')] },
}
/** the steps offered next: what the one who came last can do, then what needs nobody */
export const offer = (p: Project, sc: Scene): { who: string; own: string[]; free: string[] } => { const who = [...sc.steps].reverse().find(s => s.a.u)?.a.u ?? '', o = p.objs.find(q => q.id === who), f = o?.t === 'vehicle' ? 'veh' : o || who.startsWith('#') ? 'man' : ''; return { who, own: Object.keys(STEPS).filter(k => STEPS[k].for === f && fitsStep(k, o)), free: Object.keys(STEPS).filter(k => STEPS[k].for === 'none') } }
export const fitsStep = (k: string, o?: Obj) => !o || !(k === 'unload' && !['truck', 'sovtruck', 'halftrack', 'kubel'].includes(o.d.veh) || (k === 'fire' || k === 'hold') && !VEH[o.d.veh]?.gun && !VEH[o.d.veh]?.mg || (k === 'aim' || k === 'shot') && !VEH[o.d.veh]?.gun)
export const doneStep = (s: Act) => { const K = STEPS[s.t]; return !!K && (!K.ok || K.ok(s.a)) && K.ask.every(q => s.a[q.k] !== undefined && s.a[q.k] !== '') }
export const missing = (s: Act): Ask | undefined => STEPS[s.t]?.ask.find(q => s.a[q.k] === undefined || s.a[q.k] === '')

/** the thing somebody clicks says what has to happen to it */
export function whenOf(o: Obj, key = ''): Scene['when'] | null {
  switch (o.t) { case 'zone': return { t: 'enter', a: { u: '@player', z: o.id, n: 1 } }; case 'soldier': case 'vehicle': return { t: 'dead', a: { u: o.id } }; case 'flak': return { t: 'blown', a: { o: o.id } }; case 'use': return { t: o.d.mode === 'bomb' ? 'blown' : 'used', a: { o: o.id } }; case 'item': return { t: 'used', a: { o: o.id } }; case 'house': case 'building': case 'part': case 'door': return { t: 'dooropen', a: { o: key ? o.id + ':' + key : o.id } } } return null
}
export function needOf(o: Obj, key = ''): Cond | null { const w = whenOf(o, key); return !w || w.t === 'enter' ? null : { t: ({ dead: 'wiped', blown: 'wasblown', used: 'wasused', dooropen: 'wasopen' } as Record<string, string>)[w.t], a: w.a } }
/** what the player reads who comes too early */
export function warnOf(c: Cond, p: Project): L {
  const o = p.objs.find(q => q.id === String(c.a.u ?? c.a.o ?? '').split(':')[0]), n = o?.name ?? ''
  if (c.t === 'objis') { const t = objectives(p).find(q => q.n === c.a.n)?.text; return t ? S(`Önce görevi tamamla: ${t}`, `Finish this first: ${t}`) : S('Önce görevi tamamla.', 'Finish the objective first.') }
  if (c.t === 'wiped') return o?.t === 'vehicle' ? VEH[o.d.veh]?.gun ? S('Önce tankı yok et.', 'Destroy the tank first.') : S('Önce aracı yok et.', 'Destroy the vehicle first.') : S('Önce düşmanları temizle.', 'Clear the enemies first.')
  if (c.t === 'wasblown') return S('Önce bombayı patlat.', 'Blow it up first.'); if (c.t === 'wasopen') return S('Önce kapıyı aç.', 'Open the door first.'); if (c.t === 'wasused') return n ? S(`Önce şunu yap: ${n}`, `Do this first: ${n}`) : S('Önce gerekli şeyi yap ya da al.', 'Do or take what is needed first.')
  return S('Daha zamanı değil.', 'Not yet.')
}
/** a new step gets its sensible start: tank hunters carry Thompsons and have a leader, a tank fires with the weapons it was given */
export function settle(p: Project): Project {
  const kit = new Set<string>(), old = new Set<string>(), arms = (u: string) => { const o = p.objs.find(q => q.id === u); return ['gun', 'mg'].includes(o?.d.arms) ? o!.d.arms : 'both' }; let hit = false
  const scenes = p.scenes?.map(s => ({ ...s, steps: s.steps.map(x => { if (x.t === 'hunt' && x.a.u && !x.a.kit) { hit = true; kit.add(x.a.u); return { ...x, a: { ...x.a, kit: 1 } } } if (x.t === 'fire' && x.a.u && !x.a.with) { hit = true; return { ...x, a: { ...x.a, with: arms(x.a.u) } } } return x }) }))
  const walk = (l: Act[]) => l?.forEach(x => { if (x.t === 'tankhunt' && x.a.u) old.add(x.a.u); if (Array.isArray(x.a?.acts)) walk(x.a.acts) }); p.events.forEach(e => walk(e.acts)); p.scenes?.forEach(s => s.steps.forEach(x => { if (Array.isArray(x.a.acts)) walk(x.a.acts) }))
  const men = (u: string) => squad(p, u).map(o => o.id), K = new Set([...kit].flatMap(men)), D = new Set([...old].flatMap(men)), fresh = (o: Obj) => K.has(o.id) && !o.d.arm && !o.d.lead || D.has(o.id) && o.d.arm === undefined && o.d.lead === undefined
  if (!hit && !p.objs.some(fresh)) return p
  return { ...p, scenes, objs: p.objs.map(o => fresh(o) ? { ...o, d: { ...o.d, arm: 'smg', lead: 'Lt.' } } : o) }
}
/** earlier versions wrote this text by themselves: the player only reads what the author typed */
export function hush(p: Project): Project { const old = (s: Scene) => !!s.warn && !!s.need.length && s.need.some(c => (warnOf(c, p) as readonly string[]).includes(s.warn)); return p.scenes?.some(old) ? apply({ ...p, scenes: p.scenes.map(s => old(s) ? { ...s, warn: '' } : s) }) : p }
/** every objective the project gives, also inside other actions */
export function objectives(p: Project): { n: number; text: string }[] { const o = new Map<number, string>(), walk = (l: Act[]) => l?.forEach(a => { if (a.t === 'obj' && !a.off && !o.has(a.a.n)) o.set(a.a.n, a.a.text ?? ''); if (a.t === 'vwaves' && !a.off && a.a.o > 0 && !o.has(a.a.o)) o.set(a.a.o, a.a.text ?? ''); if (Array.isArray(a.a.acts)) walk(a.a.acts) }); p.events.forEach(e => walk(e.acts)); p.objs.forEach(q => { if (Array.isArray(q.d.acts)) walk(q.d.acts) }); p.scenes?.forEach(s => walk(s.steps)); return [...o].map(([n, text]) => ({ n, text })).sort((a, b) => a.n - b.n) }
export const freeObjective = (p: Project) => { const u = new Set(objectives(p).map(q => q.n)); let n = 1; while (u.has(n) && n < 15) n++; return n }

const sig = (id: string) => 'sahne_' + id, STATE = new Set(['enter', 'near', 'dead', 'dooropen', 'left'])
/** the events of one scene */
export function eventsOf(sc: Scene, p: Project): Ev[] {
  if (!sc.when.t) return []
  const mk = (id: string, name: string, on: Ev['on'], acts: Act[], x: Partial<Ev> = {}): Ev => ({ id, name, on, repeat: false, enabled: true, delay: 0, any: false, conds: [], acts, x: 0, y: 0, scene: sc.id, ...x }), out: Ev[] = [], steps = sc.steps.filter(doneStep), acts: Act[] = [], here = new Set<string>()
  if (sc.truce) { if (sc.when.t !== 'start') out.push(mk(sc.id + 'a', sc.name + ' · ateş yasağı', { t: 'start', a: {} }, [A('truce', { u: '', on: true, back: sc.truce.back })])); acts.push(A('truce', { u: '', on: false })) }
  const by = new Map(p.objs.map(o => [o.id, o])), early = new Set(sc.steps.filter(s => COMES.includes(s.t)).map(s => s.a.u))
  for (const s of steps) {
    const o = by.get(s.a.u); if (COMES.includes(s.t)) here.add(s.a.u); else if (String(s.a.u ?? '').startsWith('#')) { const u = s.a.u; if (!here.has(u) && !early.has(u) && !cameElse(p, sc, u) && squad(p, u).some(q => q.d.start === 'event')) acts.push(A('spawn', { u }), until(u, 20)); here.add(u) } else if (o && o.d.start === 'event' && !here.has(o.id) && !early.has(o.id) && !cameElse(p, sc, o.id)) { acts.push(A('spawn', { u: o.id }), until(o.id, o.d.chute ? 60 : 20)); here.add(o.id) }
    const L = STEPS[s.t].acts(s.a, p); acts.push(...(s.bg && s.t === 'ready' ? [A('loop', { n: 1, acts: L }, true)] : s.bg ? L.filter(a => a.t !== 'until').map(a => a.t === 'spawn' ? a : { ...a, bg: true }) : L))
  }
  if (p.scenes?.some(q => q.when.t === 'signal' && q.when.a.name === sig(sc.id) || q.need.some(c => c.t === 'wassig' && c.a.name === sig(sc.id)))) acts.push(A('signal', { name: sig(sc.id) }))
  for (const e of sc.runs ?? []) if (e !== sc.id && (p.events.some(q => q.id === e) || p.scenes?.some(q => q.id === e))) acts.push(A('runev', { e }))
  if (acts.length) out.push(mk(sc.id, sc.name, sc.when, acts, { conds: sc.need, ...(sc.need.length && !STATE.has(sc.when.t) ? { keep: true } : {}) }))
  if (sc.need.length && sc.warn.trim() && sc.when.t === 'enter') out.push(mk(sc.id + 'w', sc.name + ' · uyarı', sc.when, [A('hint', { text: sc.warn })], { repeat: true, any: true, conds: sc.need.map(c => ({ ...c, not: !c.not })) }))
  return out
}
const cameElse = (p: Project, sc: Scene, u: string) => p.events.some(e => e.scene !== sc.id && JSON.stringify(e.acts).includes(`"t":"spawn","a":{"u":"${u}"`)) || !!p.scenes?.some(q => q.id !== sc.id && q.steps.some(s => COMES.includes(s.t) && s.a.u === u))
export const afterScene = (id: string): Scene['when'] => ({ t: 'signal', a: { name: sig(id) } })
export const sceneOf = (name: string) => name.replace(/^sahne_/, '')

/** settings a scene needs from the things it uses */
function wants(sc: Scene, p: Project): { o: string; k: string; b: any }[] { const r: { o: string; k: string; b: any }[] = [], by = new Map(p.objs.map(o => [o.id, o])); for (const s of sc.steps) { if (s.t === 'squad') { if (s.a.u && s.a.hide !== false) for (const o of squad(p, s.a.u)) r.push({ o: o.id, k: 'start', b: 'event' }) } else if (COMES.includes(s.t) && s.a.u) r.push({ o: s.a.u, k: 'start', b: 'event' }); if (s.t === 'waves') for (const u of s.a.l ?? []) r.push({ o: u, k: 'start', b: 'event' }); const m = s.t === 'mg' ? s.a.m : s.a.gun; if (m && by.get(m)?.d.manned) r.push({ o: m, k: 'manned', b: false }) } return r }
const eq = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b)
/** writes all scenes into the events again; what the user made by hand stays as it is */
export function apply(p: Project): Project {
  let objs = p.objs; const put = (id: string, k: string, v: any) => { objs = objs.map(o => o.id === id && !eq(o.d[k], v) ? { ...o, d: { ...o.d, [k]: v } } : o) }
  for (const s of p.scenes ?? []) for (const w of [...s.was].reverse()) if (eq(objs.find(o => o.id === w.o)?.d[w.k], w.b)) put(w.o, w.k, w.a)
  const ids = new Set(objs.map(o => o.id)), scenes = (p.scenes ?? []).map(s => { const was = wants(s, { ...p, objs }).filter(w => ids.has(w.o) && !eq(objs.find(o => o.id === w.o)!.d[w.k], w.b)).map(w => { const a = objs.find(o => o.id === w.o)!.d[w.k]; put(w.o, w.k, w.b); return { ...w, a } }); return { ...s, was } })
  const q = { ...p, objs, scenes }, made = new Map(scenes.map(s => [s.id, eventsOf(s, q)])), left = new Set(scenes.map(s => s.id)), events: Ev[] = []
  for (const e of p.events) { if (!e.scene) { events.push(e); continue } if (left.delete(e.scene)) events.push(...made.get(e.scene)!.map(n => { const old = p.events.find(x => x.id === n.id); return old ? { ...n, x: old.x, y: old.y, enabled: old.enabled, ...(old.group ? { group: old.group } : {}) } : n })) }
  for (const id of left) events.push(...made.get(id)!); return { ...q, events }
}
export const newScene = (p: Project, name: string): Scene => ({ id: 'q' + p.next++, name, when: { t: '', a: {} }, need: [], warn: '', truce: null, steps: [], made: [], was: [] })
export const putScene = (p: Project, sc: Scene): Project => apply({ ...p, scenes: (p.scenes ?? []).some(s => s.id === sc.id) ? p.scenes!.map(s => s.id === sc.id ? sc : s) : [...(p.scenes ?? []), sc] })
/** takes a scene away with the things it had put on the map, unless something else uses them */
export function dropScene(p: Project, id: string): Project {
  const s = p.scenes?.find(q => q.id === id); if (!s) return p
  let q = apply({ ...p, scenes: p.scenes!.map(x => x.id === id ? { ...x, steps: [], when: { t: '', a: {} }, need: [], truce: null } : x.need.some(c => c.t === 'wassig' && c.a.name === sig(id)) || x.when.a.name === sig(id) ? { ...x, when: x.when.a.name === sig(id) ? { t: '', a: {} } : x.when, need: x.need.filter(c => c.a.name !== sig(id)) } : x) }); q = dropKids({ ...q, scenes: q.scenes!.filter(x => x.id !== id), events: q.events.filter(e => e.scene !== id) }, s.steps); return clean(q, s.made)
}
/** events and talks that came with ready scenes */
const dropKids = (p: Project, steps: Act[]): Project => { const g = new Set(steps.flatMap(s => s.t === 'ready' ? [...s.a.evs, ...s.a.talks] : [])); return g.size ? { ...p, events: p.events.filter(e => !g.has(e.id)), talks: p.talks.filter(t => !g.has(t.id)) } : p }
/** a timer in front of step i: what follows happens that many seconds later */
export const putTimer = (sc: Scene, i: number, sec = 5): Scene => ({ ...sc, steps: [...sc.steps.slice(0, i), { t: 'wait', a: { sec } }, ...sc.steps.slice(i)] })
/** takes one step out, with what only it needed */
export function dropStep(p: Project, id: string, i: number): Project { const s = p.scenes?.find(q => q.id === id), x = s?.steps[i]; if (!s || !x) return p; const q = dropKids(putScene(p, { ...s, steps: s.steps.filter((_, j) => j !== i) }), [x]); return x.t === 'ready' || x.t === 'waves' ? clean(q, x.t === 'ready' ? x.a.objs : (x.a.l ?? []).flatMap((u: string) => [u, ...ways(p, p.objs.find(o => o.id === u)?.d.route ?? '')])) : q }
const ways = (p: Project, w: string) => { const o = new Set<string>(), go = (i: string) => { if (!i || o.has(i)) return; o.add(i); for (const l of p.objs.find(q => q.id === i)?.d.links ?? []) go(l.to) }; go(w); return [...o] }
/** another start: the area the scene had put there for the old one goes */
export function setWhen(p: Project, id: string, when: Scene['when']): Project { const s = p.scenes?.find(q => q.id === id); if (!s) return p; const old = s.when.a.z, q = putScene(p, { ...s, when }); return old && old !== when.a.z && s.made.includes(old) ? clean(q, [old]) : q }
/** removes these things unless something else uses them */
function clean(q: Project, made: string[]): Project {
  let gone = new Set(made); for (let i = 0; i < 4; i++) { const rest = JSON.stringify([q.events, q.scenes?.map(s => ({ ...s, made: 0, was: 0, steps: s.steps.map(x => x.t === 'ready' ? { ...x, a: { ...x.a, objs: 0 } } : x) })), q.talks, q.objs.filter(o => !gone.has(o.id)).map(o => o.d)]), next = new Set([...gone].filter(k => !rest.includes(`"${k}"`) && !rest.includes(`"${k}:`))); if (next.size === gone.size) break; gone = next }
  return { ...q, objs: q.objs.filter(o => !gone.has(o.id)) }
}
/** an event changed by hand no longer belongs to its scene: it becomes an ordinary one */
export const freeScene = (p: Project, id: string): Project => ({ ...p, scenes: p.scenes?.filter(s => s.id !== id), events: p.events.map(e => e.scene === id ? (({ scene: _s, ...x }) => x)(e) : e) })
/** when things are deleted the steps that need them go too */
export function mend(p: Project): Project {
  if (!p.scenes?.length) return p; const ids = new Set(p.objs.map(o => o.id)), ok = (v: any) => typeof v !== 'string' || !v || v.startsWith('@') || ids.has(v.split(':')[0]); let ch = false
  const evs = new Set(p.events.map(e => e.id)), sent = JSON.stringify([p.events.filter(e => !e.scene).map(e => e.acts), p.objs.map(o => o.d.acts)]), good = (a: Act): boolean => ACTS[a.t].f.every(f => f.f !== 'ref' || a.a[f.k] === undefined || (a.a[f.k] ? String(a.a[f.k]).startsWith('#') || p.talks.some(t => t.id === a.a[f.k]) || evs.has(a.a[f.k]) || ok(a.a[f.k]) : f.opt || !ACTS[a.t].f.length || a.a[f.k] === f.def)) && !(a.t === 'waitsig' && !sent.includes(`"name":"${a.a.name}"`) && String(a.a.name).startsWith('hazir_')), some = (l: string[]) => l.every(k => ids.has(k)) ? l : l.filter(k => ids.has(k))
  const trim = (x: Act): Act => { if (x.t === 'waves') { const l = some(x.a.l ?? []); return l === x.a.l ? x : { ...x, a: { ...x.a, l } } } if (x.t !== 'ready') return x; const acts = (x.a.acts as Act[]).map(a => a.t === 'vwaves' ? trimL(a) : a).filter(a => good(a) && !(a.t === 'vwaves' && !a.a.l.length)), e = x.a.evs.filter((k: string) => evs.has(k)); return acts.length === x.a.acts.length && acts.every((a, i) => a === x.a.acts[i]) && e.length === x.a.evs.length ? x : { ...x, a: { ...x.a, acts, evs: e } } }, trimL = (a: Act): Act => { const l = some(a.a.l); return l === a.a.l ? a : { ...a, a: { ...a.a, l } } }
  const scenes = p.scenes.map(s0 => { const S1 = s0.steps.map(trim), s = S1.every((x, i) => x === s0.steps[i]) ? s0 : { ...s0, steps: S1 }; if (s !== s0) ch = true; const steps = s.steps.filter(x => (!STEPS[x.t]?.ok || STEPS[x.t].ok!(x.a))).filter(x => ['u', 'o', 'm', 'w', 'v', 'p'].every(k => ok(x.a[k]) && (x.a[k] !== '' || k === 't'))), need = s.need.filter(c => ok(c.a.u) && ok(c.a.o) && c.a.u !== '' && c.a.o !== ''), w = s.when.a, when = s.when.t && (!ok(w.z) || !ok(w.u) || !ok(w.o) || w.z === '' || w.o === '' || w.u === '') ? { t: '', a: {} } : s.when; if (steps.length !== s.steps.length || need.length !== s.need.length || when !== s.when) { ch = true; return { ...s, steps, need, when } } return s })
  return ch ? apply({ ...p, scenes }) : p
}

const RUS = 'ally_russianarmy_mosin', GER = 'axis_wehrmacht_soldier_kar98k', USA = 'ally_airborne_garand_82nd'
export const TEAMS: { id: string; l: L; ai: string }[] = [{ id: 'axis', l: ['Alman', 'German'], ai: GER }, { id: 'us', l: ['Amerikan', 'American'], ai: USA }, { id: 'uk', l: ['İngiliz', 'British'], ai: 'ally_british_commando_enfield' }, { id: 'ru', l: ['Rus', 'Russian'], ai: 'ally_russianarmy_mosin' }]
export const CARS: { id: string; l: L; d: Record<string, any> }[] = [{ id: 'truck', l: ['Kamyon', 'Truck'], d: { veh: 'truck', men: [GER, GER, GER, GER, GER, GER, '', '', ''] } }, { id: 'sovtruck', l: ['Sovyet kamyonu', 'Soviet truck'], d: { veh: 'sovtruck', men: [RUS, RUS, RUS, RUS, RUS, RUS, '', '', ''] } }, { id: 'halftrack', l: ['Yarım paletli', 'Halftrack'], d: { veh: 'halftrack' } }, { id: 'tiger', l: ['Tiger tankı', 'Tiger tank'], d: { veh: 'tiger', hp: 1500 } }, { id: 'panzer', l: ['Panzer', 'Panzer'], d: { veh: 'panzer', hp: 1200 } }, { id: 't34', l: ['T-34 (Rus)', 'T-34 (Russian)'], d: { veh: 't34' } }]
/** what an answered question puts on the map */
export function answer(p: Project, m: AskMode, at: Vec, o: { ai?: string; car?: string; who?: string; n?: number } = {}): Obj[] {
  const who = p.objs.find(q => q.id === o.who), face = (q?: Obj) => q ? Math.round(Math.atan2(at[1] - q.p[1], at[0] - q.p[0]) * 180 / Math.PI) : 0, pl = p.objs.find(q => q.t === 'player')
  switch (m) {
    case 'home': return [newObj(p, 'zone', at, 0, { w: 480, l: 480 })]
    case 'zone': return [newObj(p, 'zone', at, 0, { w: 320, l: 320 })]
    case 'man': return [newObj(p, 'soldier', at, (face(pl) + 180) % 360, { ai: o.ai ?? GER, count: o.n ?? 1, start: 'event', born: 'any' })]
    case 'tank': return [newObj(p, 'vehicle', at, (face(pl) + 180 + 360) % 360, { ...CARS.find(c => c.id === 'tiger')!.d })]
    case 'veh': return [newObj(p, 'vehicle', at, (face(pl) + 180 + 360) % 360, { ...CARS.find(c => c.id === (o.car ?? 'truck'))!.d, start: 'event', born: 'any' })]
    case 'mg': return [newObj(p, 'mg', at, (face(pl) + 180) % 360, { manned: false })]
    case 'wp': return [newObj(p, 'wp', at, face(who))]
    case 'place': case 'thing': case 'mark': case 'air': return [newObj(p, 'point', at, 0)]
    case 'climb': return [overWall(p, newObj(p, 'climb', at, face(who), {}, 'Atlama yeri'))]
    case 'to': { if (!who) return []; const z = VEH[who.d.veh]?.air ? 900 : 0, yaw = face(who), a = newObj(p, 'vwp', [who.p[0], who.p[1], who.p[2] + z], yaw), b = newObj(p, 'vwp', [at[0], at[1], at[2] + z], yaw); a.d.links = [{ to: b.id, w: 1 }]; return [a, b] }
  } return []
}
/** the place to jump goes to the foot of the wall that was clicked, on the side the man comes from */
export function overWall(p: Project, o: Obj): Obj {
  for (const t of [0, 45, -45, 90, -90]) { const y = (o.yaw + t + 360) % 360, r = y * Math.PI / 180, q = { ...o, yaw: y, p: [o.p[0] - Math.cos(r) * 27, o.p[1] - Math.sin(r) * 27, 0] as Vec }, s = climbSnap(q, p.objs.filter(x => !x.hidden), 54); if (s) return { ...q, p: [Math.round(s[0]), Math.round(s[1]), 0], yaw: Math.round(s[2]) } }
  return o
}
/** men come, jump a wall and attack */
export const OVER = [{ t: 'come', team: 'axis' }, { t: 'hop' }, { t: 'attack' }]
/** ready recipes: the strip only asks what is missing */
export interface Recipe { id: string; l: L; s: L; icon: string; when: 'zone' | 'thing'; whenQ?: L; truce?: boolean; steps: { t: string; team?: string; car?: string; a?: Record<string, any>; text?: L; same?: boolean }[] }
export const RECIPES: Recipe[] = [
  { id: 'breach', icon: 'door', l: ['Kapı kırma baskını', 'Door raid'], s: ['Sen gelince asker gelir, seçtiğin kapıyı kırar ve içeri dalar.', 'When you arrive a soldier comes, breaks your door in and storms the house.'], when: 'zone', steps: [{ t: 'come', team: 'us' }, { t: 'kick' }, { t: 'attack' }] },
  { id: 'over', icon: 'up', l: ['Duvardan atlayan Almanlar', 'Germans over the wall'], s: ['Sen gelince Almanlar seçtiğin duvarın ya da çitin üstünden atlayıp saldırır.', 'When you arrive Germans jump over the wall or fence you choose and attack.'], when: 'zone', steps: OVER },
  { id: 'mgtrap', icon: 'mg', l: ['MG pususu', 'Machine gun trap'], s: ['Kimse ateş etmez. Sen gelince bir Alman koşup MG’nin başına geçer.', 'All is quiet. When you arrive a German runs to a machine gun.'], when: 'zone', truce: true, steps: [{ t: 'come', team: 'axis' }, { t: 'mg' }] },
  { id: 'quiet', icon: 'time', l: ['Sessiz bekleyiş, sonra çatışma', 'Silence, then a fight'], s: ['Herkes bekler. Sen bölgeye girince ateş başlar.', 'Everybody waits. The shooting starts when you enter.'], when: 'zone', truce: true, steps: [{ t: 'text', text: ['Ateş serbest!', 'Open fire!'] }] },
  { id: 'truck', icon: 'vehicle', l: ['Kamyonla takviye', 'Truck with men'], s: ['Sen gelince kamyon gelir, askerler iner ve saldırır.', 'When you arrive a truck comes, the men get out and attack.'], when: 'zone', steps: [{ t: 'car', car: 'truck' }] },
  { id: 'talkgo', icon: 'talk', l: ['Konuş, sonra yürü', 'Talk, then walk'], s: ['Asker bir şey söyler, sonra gösterdiğin yere yürür.', 'A soldier says something and walks to the place you show.'], when: 'zone', steps: [{ t: 'come', team: 'us' }, { t: 'say', text: ['Beni izle!', 'Follow me!'] }, { t: 'go' }] },
  { id: 'tank', icon: 'vehicle', l: ['Tank gelsin', 'A tank comes'], s: ['Sen gelince Tiger gelir, yerine varınca ateşe başlar.', 'When you arrive a Tiger comes and opens fire at its place.'], when: 'zone', steps: [{ t: 'car', car: 'tiger' }, { t: 'fire' }] },
  { id: 'hunt', icon: 'breach', l: ['Tank ekibi', 'Tank hunters'], s: ['Sen gelince iki asker çıkar, tanka tırmanır, içine bomba atar ve gösterdiğin yere kaçar.', 'When you arrive two soldiers climb a tank, drop a grenade inside and run to the place you show.'], when: 'zone', steps: [{ t: 'hunt', team: 'us' }] },
  { id: 'blast', icon: 'breach', l: ['Kapıyı patlat', 'Blow a door'], s: ['Sen gelince seçtiğin kapı havaya uçar.', 'The door you choose blows up when you arrive.'], when: 'zone', steps: [{ t: 'blast' }] },
]
