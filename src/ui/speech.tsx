/** All spoken lines of the game: by person, with the text, the movement and the sound; one click puts them into a dialogue. */
import { useEffect, useMemo, useState } from 'react'
import { PEOPLE, missionName, subjectOf } from '../core/speech.ts'
import type { Speech } from '../core/speech.ts'
import { HERONAMES, HEROES, defaults } from '../core/schema.ts'
import type { Obj, TalkLine } from '../core/schema.ts'
import { newEvent, newObj } from '../core/defaults.ts'
import { AnimStage, Choice, List, Modal, Search, hear, hush, objName } from './fields.tsx'
import { Icon } from './icons.tsx'
import { edit, get, obj, set, setTalk, toast, useS, useT } from './store.ts'

const flat = (s: string) => s.toLowerCase().replace(/[ıİ]/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const SIDE: Record<string, RegExp> = { british: /^ally_british/, mills: /^ally_british/, evans: /^ally_british/, glider: /^ally_british/, russian: /^ally_russian/, conscript: /^ally_russian/, commissar: /^ally_russian/, spotter: /^ally_russian/, german: /^axis_wehrmacht_soldier/, loud: /^axis_wehrmacht_soldier/ }
const heroOf = (w: string) => HEROES.find(h => h.id === (w === 'commissar' ? 'russianarmycommisar' : w))
export const speechTitle = (s: Speech, t: (l: [string, string]) => string) => s.text || (s.about ? t(s.about) : t(['Yazısı olmayan söz, dinleyince anlaşılır', 'No text, listen to it']))
/** what an English line is about, for those who read Turkish */
const Subj = ({ s }: { s: Speech }) => { const t = useT(), a = t(['tr', 'en']) === 'tr' ? subjectOf(s.text) : ''; return a ? <em className="subj">Konusu: {a}</em> : null }
/** the soldier of the map who looks like that person */
const speakerFor = (w: string) => { const h = heroOf(w); return h && get().p.objs.find(o => o.t === 'soldier' && o.d.hero === h.id) }
const lineOf = (s: Speech, who: string): TalkLine => ({ who, sound: s.snd, text: s.text, anim: s.anim, face: s.face, look: '', pause: .3, secs: 0 })

export function SpeechLib({ close, one, talk, speaker }: { close: () => void; /** give back a single line */ one?: (l: Partial<TalkLine>) => void; /** add to this dialogue */ talk?: string; /** everything is said by this thing */ speaker?: Obj }) {
  const t = useT(), S = useS(s => s.ix)!.speech, ai = useS(s => s.ix)!.ai, H = useS(s => s.ix)!.heroes, p = useS(s => s.p), h0 = speaker?.d.hero && HEROES.some(h => h.id === speaker.d.hero) && S.some(s => s.who === speaker.d.hero) ? speaker.d.hero : '', [who, sw] = useState<string>(h0), [map, sm] = useState(''), [q, sq] = useState(''), [mv, smv] = useState(false), [cur, sc] = useState<Speech | null>(null), [n, sn] = useState(0), [id, sid] = useState(talk ?? '')
  useEffect(() => hush, [])
  const no = useMemo(() => { const c: Record<string, number> = {}, m = new Map<string, number>(); for (const s of S) m.set(s.snd, c[s.who] = (c[s.who] ?? 0) + 1); return m }, [S])
  const name = (w: string) => t(PEOPLE[w]?.l ?? ['Diğer', 'Others']), hit = useMemo(() => { const w = flat(q).split(/\s+/).filter(Boolean); return S.filter(s => (!map || s.map === map) && (!mv || s.anim) && (!w.length || w.every(x => flat(`${s.text} ${s.about?.join(' ') ?? subjectOf(s.text)} ${s.snd} ${PEOPLE[s.who]?.l.join(' ') ?? ''}`).includes(x)))) }, [S, map, q, mv]), l = who ? hit.filter(s => s.who === who) : hit
  const people = [...Object.keys(PEOPLE), 'other'].map(w => ({ w, n: hit.filter(s => s.who === w).length })).filter(x => x.n || x.w === who), maps = useMemo(() => [...new Set(S.map(s => s.map))].sort((a, b) => +(a === 'generic') - +(b === 'generic') || t(missionName(a)).localeCompare(t(missionName(b)))), [S])
  const pick = (s: Speech) => { sc(s); void hear(s.snd) }, hero = cur && heroOf(cur.who), have = cur && (speaker ?? speakerFor(cur.who)), models = cur ? (hero && H.find(h => h.id === hero.id)?.models.length ? H.find(h => h.id === hero.id)!.models : ai.find(a => (SIDE[cur.who] ?? /^ally_airborne/).test(a.id))?.models ?? []) : []
  const put = (s: Speech) => {
    if (one) { const { who: _w, ...x } = lineOf(s, ''); one({ ...x, ...(speakerFor(s.who) ? { who: speakerFor(s.who)!.id } : {}) }); close(); return }
    const L = lineOf(s, speaker?.id ?? speakerFor(s.who)?.id ?? ''); sn(n + 1)
    const k = get().p.talks.find(x => x.id === id); if (k) { setTalk(k.id, { lines: [...k.lines.filter(x => x.sound || x.text), L] }); return }
    // the first line makes the dialogue, and for a thing on the map also the event that starts it
    const c = { ...get().p }, kid = 'k' + c.next++, nm = speaker ? `${objName(speaker)}: ${speechTitle(s, t).slice(0, 24)}` : `${name(s.who)} ${no.get(s.snd)}`, e = speaker ? newEvent(c, 'near', { ...defaultsNear(), u: '@player', p: speaker.id, d: 250 }) : null
    if (e) { e.name = t([`${objName(speaker!)} konuşur`, `${objName(speaker!)} speaks`]); e.acts = [{ t: 'talk', a: { t: kid } }]; e.x = 40; e.y = c.events.length * 190 }
    edit(x => ({ ...x, next: c.next, talks: [...x.talks, { id: kid, name: nm, lines: [L] }], events: e ? [...x.events, e] : x.events })); sid(kid); set({ talk: kid })
    if (e) toast('Yaklaşınca konuşacak. Ne zaman konuşacağını Senaryo sayfasından değiştirebilirsin.', 'Speaks when you come near. Change when on the Scenario page.')
  }
  const place = () => { if (!hero) return; const c = (window as any).feScene?.tgt ?? { x: 0, y: 0 }; edit(x => { const y = { ...x }, o = newObj(y, 'soldier', [Math.round(c.x), Math.round(c.y), 0], 270, { ai: hero.ai, hero: hero.id, uname: HERONAMES[hero.id] ?? '' }, t(hero.l)); return { ...y, objs: [...x.objs, o], talks: x.talks.map(k => k.id === id ? { ...k, lines: k.lines.map(l => !l.who && S.find(s => s.snd === l.sound)?.who === cur!.who ? { ...l, who: o.id } : l) } : k) } }); toast(`${hero.l[0]} haritanın baktığın yerine kondu.`, `${hero.l[1]} was placed where you look at the map.`) }
  return <Modal title={speaker ? t([`Konuştur: ${objName(speaker)}`, `Make it speak: ${objName(speaker)}`]) : t(['Oyundaki bütün konuşmalar', 'All speech of the game'])} onClose={close} wide foot={<><span className="dim grow">{n > 0 && t([`${n} replik eklendi`, `${n} lines added`])}</span><button className="btn go" onClick={close}>{t(['Bitti', 'Done'])}</button></>}>
    <div className="bar"><Search v={q} on={sq} /><select value={map} aria-label={t(['Görev', 'Mission'])} onChange={e => sm(e.target.value)}><option value="">{t(['Bütün görevler', 'All missions'])}</option>{maps.map(m => <option key={m} value={m}>{t(missionName(m))}</option>)}</select><Choice f={{ l: ['Yalnız hareketli olanlar', 'With movement only'] }} v={mv} on={smv} /><span className="dim">{l.length}</span></div>
    <div className="spl"><div className="who scroll"><button className={who ? '' : 'on'} onClick={() => sw('')}><b>{t(['Herkes', 'Everyone'])}</b><em>{hit.length}</em></button>{people.map(x => <button key={x.w} className={who === x.w ? 'on' : ''} onClick={() => sw(x.w)}><b>{name(x.w)}</b><em>{x.n}</em></button>)}</div>
      <List key={who + map + q + mv} items={l} h={54} row={s => <div className={'say' + (cur?.snd === s.snd ? ' on' : '')} onClick={() => pick(s)} onDoubleClick={() => put(s)}><Icon n="play" s={15} /><div><b>{name(s.who)} {no.get(s.snd)}{s.anim && <i title={t(['Beden hareketi var', 'Has a body movement'])}><Icon n="soldier" s={13} /></i>}<small>{t(missionName(s.map))}</small></b><span>{speechTitle(s, t)}</span><Subj s={s} /></div><button className="ib" title={t(['Ekle', 'Add'])} onClick={e => { e.stopPropagation(); put(s) }}><Icon n="plus" /></button></div>} />
      <div className="see">{cur ? <><AnimStage an={cur.anim || 'stand_alert_1'} models={models} /><b>{name(cur.who)} {no.get(cur.snd)}</b><p>{cur.text ? `“${cur.text}”` : speechTitle(cur, t)}</p><Subj s={cur} /><small>{t(missionName(cur.map))} · {cur.anim ? t(['beden hareketi var', 'with body movement']) : t(['ayakta söyler', 'said standing'])}{cur.face ? t([' · yüzü oynar', ' · with face']) : ''}{!cur.text ? t([' · oyunda yazısı yok', ' · no text in the game']) : ''}</small>
        <div className="btns"><button className="btn s" onClick={() => hear(cur.snd)}><Icon n="play" s={15} />{t(['Dinle', 'Listen'])}</button><button className="btn go s" onClick={() => put(cur)}><Icon n="plus" s={15} />{one ? t(['Bunu kullan', 'Use this']) : t(['Konuşmaya ekle', 'Add to the dialogue'])}</button>{!speaker && hero && !have && <button className="btn s" onClick={place}><Icon n="soldier" s={15} />{t([`${hero.l[0]} haritaya gelsin`, `Place ${hero.l[1]}`])}</button>}</div></> : <div className="empty"><Icon n="talk" s={34} /><p>{t(['Bir repliğe tıkla: sesi çalar, hareketini burada görürsün. + ile konuşmaya eklenir.', 'Click a line: it is played and its movement is shown here. + adds it to the dialogue.'])}</p></div>}</div></div>
  </Modal>
}
import { EVENTS } from '../core/blocks.ts'
const defaultsNear = () => defaults(EVENTS.near.f)
/** the button in the panel of soldiers, vehicles, radios and other things */
export function SpeakSet({ o }: { o: Obj }) {
  const t = useT(), p = useS(s => s.p), [on, so] = useState(false), T = p.talks.filter(k => k.lines.some(l => l.who === o.id))
  return <section><h3>{t(['Konuşma', 'Speech'])}</h3>{T.map(k => <div key={k.id} className="lnk"><Icon n="talk" s={16} /><button className="a" onClick={() => set({ view: 'talk', talk: k.id })}>{k.name}</button></div>)}<button className="btn s" onClick={() => so(true)}><Icon n="talk" s={15} />{t(['Konuştur', 'Make it speak'])}</button>{on && <SpeechLib speaker={obj(o.id) ?? o} close={() => so(false)} />}</section>
}
