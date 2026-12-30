/** Sirens, radios and loudspeakers: where a sound comes from, how long it goes on and what makes it stop. Also the pole with the horns. */
import { prism } from './mapfile.ts'
import type { Brush, V3 } from './mapfile.ts'
import type { Field, L, Obj, Project } from './schema.ts'
import type { Placed } from './world.ts'
const TIMED = (d: any) => d.how !== 'once' && ['sec', 'both'].includes(d.stop), SIGNED = (d: any) => d.how !== 'once' && ['sig', 'both'].includes(d.stop)
export const TONE: Field[] = [
  { k: 'snd', l: ['Hangi ses', 'Which sound'], f: 'sound', def: 'Air_raid_siren' },
  { k: 'from', l: ['Ses nereden gelsin', 'Where the sound comes from'], f: 'ref', to: ['horn', 'point', 'thing', 'use', 'zone', 'struct', 'player'], def: '', opt: true, help: ['Megafonlu direk, telsiz, ev ya da haritada bir nokta. Boşsa bu işaretin yerinden gelir; senaryoda oyuncunun yanından.', 'A loudspeaker pole, a radio, a house or a point on the map. Empty: from this marker; in the scenario from beside the player.'] },
  { k: 'how', l: ['Nasıl çalsın', 'How it plays'], f: 'sel', def: 'loop', opts: [['loop', ['Durmadan sürsün (siren, radyo)', 'Without a break (siren, radio)']], ['again', ['Bitince yinelensin (anons)', 'Again and again (announcement)']], ['once', ['Bir kez çalsın', 'Once']]] },
  { k: 'gap', l: ['Yinelemeden önce bekle', 'Pause before it repeats'], f: 'range', def: 6, min: 1, max: 120, unit: 'sn', show: d => d.how === 'again' },
  { k: 'stop', l: ['Ne zaman sussun', 'When it stops'], f: 'sel', def: 'sec', opts: [['sec', ['Süresi dolunca', 'When its time is over']], ['sig', ['Sinyal gelince', 'On a signal']], ['both', ['Süre dolunca ya da sinyal gelince', 'On time or on a signal']], ['never', ['Hiç susmasın', 'Never']]], show: d => d.how !== 'once' },
  { k: 'sec', l: ['Kaç saniye çalsın', 'How many seconds'], f: 'range', def: 20, min: 1, max: 600, unit: 'sn', show: TIMED },
  { k: 'sig', l: ['Hangi sinyal sustursun', 'Which signal stops it'], f: 'text', def: 'sus', show: SIGNED, help: ['Senaryoda bir olaya “Sinyal gönder” ekle ve aynı adı yaz.', 'Add “Send a signal” to an event in the scenario with the same name.'] },
  { k: 'wait', l: ['Kaç saniye sonra başlasın', 'Starts after'], f: 'range', def: 0, min: 0, max: 120, unit: 'sn' },
  { k: 'range', l: ['Ne kadar uzaktan duyulsun', 'Heard from how far'], f: 'range', unit: 'birim', def: 8000, min: 200, max: 15000, step: 100, adv: true },
  { k: 'vol', l: ['Ses gücü', 'Volume'], f: 'range', def: 100, min: 5, max: 100, step: 5, unit: '%', adv: true }]
export type Tone = Record<string, any>
export const toneOf = (a: Tone): Tone => ({ ...Object.fromEntries(TONE.map(f => [f.k, f.def])), ...a })
/** sounds of the original game that fit an alarm */
export const TONESETS: { l: L; d: Tone }[] = [
  { l: ['Hava saldırısı sireni', 'Air raid siren'], d: { snd: 'Air_raid_siren', how: 'loop', range: 12000 } }, { l: ['Klakson', 'Klaxon'], d: { snd: 'Klaxxon_alarm', how: 'loop', range: 8000 } },
  { l: ['Kamp anonsu: saldırı altındayız', 'Camp call: under attack'], d: { snd: 'powcamp_german_PA_underattack', how: 'again', gap: 6, range: 10000 } }, { l: ['Kamp anonsu: savaş yerlerine', 'Camp call: battle stations'], d: { snd: 'powcamp_german_PA_battlestations', how: 'again', gap: 6, range: 10000 } },
  { l: ['Kamp anonsu: kapı kırıldı', 'Camp call: gate breached'], d: { snd: 'powcamp_german_PA_gatebreach', how: 'again', gap: 6, range: 10000 } }, { l: ['Kamp anonsu: düşman doğuda', 'Camp call: enemy in the east'], d: { snd: 'powcamp_german_PA_enemyeast', how: 'again', gap: 6, range: 10000 } },
  { l: ['Alman radyosu', 'German radio'], d: { snd: 'german_radio', how: 'loop', range: 1500 } }, { l: ['Telsiz cızırtısı', 'Radio static'], d: { snd: 'radio_static', how: 'loop', range: 1800 } }]
export const toneName = (snd: string): L => TONESETS.find(q => q.d.snd.toLowerCase() === String(snd).toLowerCase())?.l ?? [String(snd).replace(/^wav:/, '').replace(/_/g, ' '), String(snd).replace(/^wav:/, '').replace(/_/g, ' ')]
/** what a sound does, in words */
export const toneWhen = (a: Tone, n: (id: string) => string): L => { const d = toneOf(a), w = d.from ? n(d.from) : ''; const e: L = d.how === 'once' ? ['bir kez', 'once'] : d.stop === 'never' ? ['hiç susmaz', 'never stops'] : d.stop === 'sig' ? [`“${d.sig}” sinyaline kadar`, `until the signal “${d.sig}”`] : d.stop === 'both' ? [`${d.sec} sn ya da “${d.sig}” sinyaline kadar`, `for ${d.sec} s or until “${d.sig}”`] : [`${d.sec} saniye`, `for ${d.sec} s`]; return [e[0] + (w ? ', ' + w : ''), e[1] + (w ? ', ' + w : '')] }
export const toneSay = (a: Tone, n: (id: string) => string): L => { const x = toneName(toneOf(a).snd), y = toneWhen(a, n); return [`${x[0]} (${y[0]})`, `${x[1]} (${y[1]})`] }
/** the sounds of an alarm; older maps only have the seconds of a siren */
export const alarmTones = (d: Record<string, any>): Tone[] => d.tones?.length ? d.tones.map(toneOf) : d.siren > 0 ? [toneOf({ snd: 'air_raid_siren_pathfinder', sec: d.siren, range: 15000 })] : []
export const manyTones = (p: Project): Project => p.objs.some(o => o.t === 'alarm' && o.d.siren > 0) ? { ...p, objs: p.objs.map(o => { if (o.t !== 'alarm' || !(o.d.siren > 0)) return o; const { siren: _s, ...d } = o.d; return { ...o, d: { ...d, tones: alarmTones(o.d) } } }) } : p
/** a turn like the one of the game: roll, pitch, yaw */
const turn = (v: V3, [p, y, r]: V3): V3 => { const k = Math.PI / 180, a = [v[0], v[1] * Math.cos(r * k) - v[2] * Math.sin(r * k), v[1] * Math.sin(r * k) + v[2] * Math.cos(r * k)], b = [a[0] * Math.cos(p * k) + a[2] * Math.sin(p * k), a[1], a[2] * Math.cos(p * k) - a[0] * Math.sin(p * k)]; return [b[0] * Math.cos(y * k) - b[1] * Math.sin(y * k), b[0] * Math.sin(y * k) + b[1] * Math.cos(y * k), b[2]] }
/** the pole and its horns or speaker boxes, around its foot */
export function hornParts(o: Obj): { prims: Brush[]; props: Placed[] } {
  const h = o.d.h ?? 260, wood = 'normandy/trim/wood@trim_beam1', oct = (r: number): [number, number][] => Array.from({ length: 8 }, (_, i) => [Math.cos((i + .5) * Math.PI / 4) * r, Math.sin((i + .5) * Math.PI / 4) * r]), box = o.d.look === 'box', prims = [prism(oct(box ? 5.5 : 4), -24, h, wood), prism(oct(box ? 8 : 6), -24, 14, wood)], props: Placed[] = [], n = Math.max(1, Math.min(4, +(o.d.n ?? 2)))
  for (let i = 0; i < n; i++) {
    const w = i * 360 / n, c = Math.cos(w * Math.PI / 180), s = Math.sin(w * Math.PI / 180)
    if (box) { props.push({ model: 'ship_speakerbox1', p: [c * 5, s * 5, h - 26], ang: [0, w, 0], scale: 1.6, solid: false }); continue }
    // the megaphone of the game is modelled aslant: turned so that it looks away from the pole and a little down
    const ang: V3 = [0, w + 52, 33], k = 1, q = turn([-4.3 * k, 5 * k, 1.2 * k], ang); props.push({ model: 'stalingrad_megaphone', p: [c * 7.5 - q[0], s * 7.5 - q[1], h - 14 - q[2]], ang, scale: k, solid: false })
    prims.push(prism([[c * 3 - s * 1.5, s * 3 + c * 1.5], [c * 3 + s * 1.5, s * 3 - c * 1.5], [c * 11 + s * 1.5, s * 11 - c * 1.5], [c * 11 - s * 1.5, s * 11 + c * 1.5]], h - 16, h - 13, wood))
  }
  return { prims, props }
}
/** every sound a mission starts that way */
export function tones(p: Project): Tone[] { const R: Tone[] = [], walk = (v: any) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (v.t === 'tone' && v.a && !v.off) R.push(toneOf(v.a)); Object.values(v).forEach(walk) } }; walk(p.events); walk(p.objs.map(o => [o.d.acts, o.d.bacts])); return R }
export const toneKey = (a: Tone) => JSON.stringify(TONE.map(f => toneOf(a)[f.k]))
