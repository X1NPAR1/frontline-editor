/** The events that belong to a thing or to another event: a numbered list for every moment. */
import { Fragment, useState } from 'react'
import type { ReactNode } from 'react'
import { ACTS, EVENTS } from '../core/blocks.ts'
import { newEvent } from '../core/defaults.ts'
import { EVSLOTS, badStage, batches, counts, fallen, free, own, ownedBy, shift, slotsOf, stageAdd, stageSplit, stageText, stagesOf, under } from '../core/owned.ts'
import type { Slot, Stage } from '../core/owned.ts'
import { KINDS, defaults } from '../core/schema.ts'
import type { Act, Ev, L, Obj, Project } from '../core/schema.ts'
import { ActPicker, Acts, FieldRow, Modal, Num, Sentence, objName } from './fields.tsx'
import { Icon } from './icons.tsx'
import { dropEv, edit, obj, set, setEv, T, useS, useT } from './store.ts'

const evName = (e: Ev) => e.name || T(['Adsız olay', 'Unnamed event'])
/** the thing at the very top of a chain */
const root = (p: Project, e: Ev): Obj | undefined => { let h = e.host; for (let n = 0; h && n < 99; n++) { const o = p.objs.find(q => q.id === h!.o); if (o) return o; h = p.events.find(q => q.id === h!.o)?.host } return undefined }
/** true if there is a man or a vehicle that the actions can mean by "the one who does it" */
export const hasSelf = (p: Project, e: Ev) => ['wp', 'vwp'].includes(root(p, e)?.t ?? '')
/** 1, 2a, 2b, 3: a letter for those that run at the same time */
const numbers = (l: Ev[]) => new Map(batches(l).flatMap((b, n) => b.map((e, i) => [e.id, n + 1 + (b.length > 1 ? 'abcdefghijklmnopqrstuvwxyz'[i % 26] : '')] as [string, string])))
/** where an event is tied, in words */
export function hostText(p: Project, e: Ev): { who: string; when: L; n: string } | null { const h = e.host; if (!h) return null; const o = p.objs.find(q => q.id === h.o), v = p.events.find(q => q.id === h.o), s = (o ? slotsOf(o) : EVSLOTS).find(q => q.k === h.k); return { who: o ? objName(o) : v ? evName(v) : '?', when: s?.l ?? ['?', '?'], n: numbers(ownedBy(p, h.o, h.k)).get(e.id) ?? '' } }
const show = (id: string) => set({ ev: id, view: 'story' })

function Card({ e, n, first, last }: { e: Ev; n: string; first: boolean; last: boolean }) {
  const t = useT(), p = useS(s => s.p), [open, so] = useState(false), kids = ownedBy(p, e.id).length
  return <div className={'ocard' + (open ? ' open' : '') + (e.par && !first ? ' par' : '') + (e.enabled ? '' : ' off')}>
    <div className="oh"><i className="n">{n}</i><button className="ot" aria-expanded={open} onClick={() => so(!open)}><b>{evName(e)}</b><small>{e.acts.length ? <>{e.delay > 0 && t([`${e.delay} sn sonra: `, `after ${e.delay} s: `])}{ACTS[e.acts[0].t] && <Sentence b={ACTS[e.acts[0].t]} a={e.acts[0].a} />}{e.acts.length > 1 && t([` +${e.acts.length - 1} iş`, ` +${e.acts.length - 1} more`])}</> : t(['Henüz bir iş yok', 'Nothing to do yet'])}{kids > 0 && t([` · ${kids} bağlı olay`, ` · ${kids} tied events`])}</small></button>
      <button className="ib s" disabled={first} title={t(['Daha önce olsun', 'Earlier'])} onClick={() => edit(q => shift(q, e.id, -1))}><Icon n="up" s={14} /></button><button className="ib s" disabled={last} title={t(['Daha sonra olsun', 'Later'])} onClick={() => edit(q => shift(q, e.id, 1))}><Icon n="down" s={14} /></button></div>
    {!first && <button className={'tog' + (e.par ? ' on' : '')} role="switch" aria-checked={!!e.par} onClick={() => setEv(e.id, { par: !e.par })}><i />{t(['Öncekiyle aynı anda olsun', 'At the same time as the one before'])}</button>}
    {open && <div className="ob"><input className="nm" value={e.name} aria-label={t(['Olayın adı', 'Event name'])} placeholder={t(['Olayın adı', 'Event name'])} onChange={x => setEv(e.id, { name: x.target.value }, 'name')} /><FieldRow f={{ k: 'delay', l: ['Başlamadan önce bekle', 'Wait before it starts'], f: 'num', def: 0, min: 0, max: 3600, unit: 'sn' }} v={e.delay} all={{}} on={(v, k) => setEv(e.id, { delay: v }, k)} />
      <Acts team={!hasSelf(p, e)} list={e.acts} on={(l, k) => setEv(e.id, { acts: l }, k)} />
      <div className="abf"><button className="btn s" onClick={() => show(e.id)}><Icon n="story" s={15} />{t(['Senaryoda aç', 'Open in the scenario'])}</button><button className="btn s" onClick={() => edit(q => free(q, e.id))}><Icon n="unlock" s={15} />{t(['Ayır', 'Untie'])}</button><button className="btn s bad" onClick={() => dropEv(e.id)}><Icon n="trash" s={15} />{t(['Sil', 'Delete'])}</button></div></div>}
  </div>
}
function SlotList({ id, s, self, head }: { id: string; s: Slot; self: boolean; /** instead of the plain title */ head?: ReactNode }) {
  const t = useT(), p = useS(q => q.p), L = ownedBy(p, id, s.k), [add, sa] = useState(false), [tie, st] = useState(false), can = p.events.filter(e => !e.scene && !under(p, e.id, id) && !(e.host?.o === id && e.host.k === s.k))
  const N = numbers(L)
  const make = (k: string) => { const d = defaults(ACTS[k].f); if (self) for (const w of ['u', 'v']) if (w in d && ACTS[k].f.find(f => f.k === w)?.to?.includes('self')) d[w] = '@self'; edit(p0 => { const q = { ...p0 }, e = newEvent(q, 'called', {}, t(ACTS[k].l)); e.acts = [{ t: k, a: d } as Act]; return { ...q, events: [...q.events, { ...e, host: { o: id, k: s.k } }] } }); sa(false) }
  return <div className="oslot">{head ?? <h4>{t(s.l)}</h4>}{L.map((e, i) => <Card key={e.id} e={e} n={N.get(e.id)!} first={!i} last={i === L.length - 1} />)}
    <div className="btns"><button className="btn s" onClick={() => sa(true)}><Icon n="plus" s={15} />{t(['Olay ekle', 'Add an event'])}</button>{can.length > 0 && <button className="btn s" onClick={() => st(true)}><Icon n="branch" s={15} />{t(['Var olanı bağla', 'Tie one that exists'])}</button>}</div>
    {add && <ActPicker close={() => sa(false)} done={make} />}
    {tie && <Modal title={t(['Hangi olay buraya bağlansın?', 'Which event is tied here?'])} onClose={() => st(false)}><div className="hostl">{can.map(e => { const h = hostText(p, e); return <button key={e.id} className="btn" onClick={() => { edit(q => own(q, e.id, id, s.k)); st(false) }}><b>{evName(e)}</b>{h && <small>{t([`Şimdi buna bağlı: ${h.who}`, `Tied to ${h.who} now`])}</small>}</button> })}</div></Modal>}</div>
}
/** the stages of a defence on a line from the first to the last enemy, each with what happens then */
function Stages({ o }: { o: Obj }) {
  const t = useT(), p = useS(s => s.p), d: Record<string, any> = { ...defaults(KINDS.siege.fields), ...o.d }, L = stagesOf(d), fix = counts(d), all: number = fix ? d.n : Math.max(20, ...L.map(s => s.n + 10)), [at, sat] = useState('')
  const put = (steps: Stage[], key = '') => edit(q => ({ ...q, objs: q.objs.map(z => z.id === o.id ? { ...z, d: { ...z.d, steps } } : z) }), key), change = (id: string, c: Partial<Stage>, key = '') => put((d.steps as Stage[]).map(s => s.id === id ? { ...s, ...c } : s), key && key + id)
  const drop = (id: string) => edit(q => ({ ...q, objs: q.objs.map(z => z.id === o.id ? { ...z, d: { ...z.d, steps: (z.d.steps as Stage[]).filter(s => s.id !== id) } } : z), events: q.events.filter(e => !(e.host?.o === o.id && e.host.k === id)) }))
  const slots = slotsOf(o)
  return <div className="stages"><h4>{t(['Aşamalar', 'Stages'])}</h4><p className="tip">{t(fix ? [`Toplam ${d.n} düşman geliyor. Sayı azaldıkça ne olacağını adım adım kur: 60 kalınca tank gelsin, 30 kalınca takviye gelsin.`, `${d.n} enemies come in all. Set up what happens as their number drops: a tank at 60 left, reinforcements at 30 left.`] : ['Kaç düşman ölünce ne olacağını adım adım kur.', 'Set up what happens after so many enemies have fallen.'])}</p>
    {L.length > 0 && <div className="stline" aria-hidden="true"><i />{L.filter(s => !badStage(d, s)).map(s => <button key={s.id} tabIndex={-1} className={at === s.id ? 'on' : ''} style={{ left: Math.min(100, fallen(d, s) / all * 100) + '%' }} onClick={() => { sat(s.id); document.getElementById(`st_${o.id}_${s.id}`)?.scrollIntoView({ block: 'center' }) }}>{s.n}</button>)}<span>{fix ? d.n : 0}</span><span>{fix ? 0 : all}</span></div>}
    {L.map(s => { const n = ownedBy(p, o.id, s.id).length, bad = badStage(d, s); return <div key={s.id} id={`st_${o.id}_${s.id}`} className={'stg' + (at === s.id ? ' on' : '') + (bad ? ' bad' : '')}><SlotList id={o.id} s={slots.find(q => q.k === s.id)!} self={false} head={<div className="sthead"><Num v={s.n} f={{ k: 'n', l: ['Kaç düşman', 'How many enemies'], f: 'num', min: 1, max: 999, step: 1 }} on={v => change(s.id, { n: Math.round(v) }, 'stage')} />
      {fix ? <select value={s.how} aria-label={t(['Neyi sayalım', 'What is counted'])} onChange={e => change(s.id, { how: e.target.value as Stage['how'] })}><option value="left">{t(['düşman kalınca', 'enemies are left'])}</option><option value="dead">{t(['düşman ölünce', 'enemies are dead'])}</option></select> : <b>{t(['düşman ölünce', 'enemies are dead'])}</b>}
      <button className="ib s" title={t(n ? [`Aşamayı ve ${n} olayını sil`, `Delete the stage and its ${n} events`] : ['Aşamayı sil', 'Delete the stage'])} onClick={() => drop(s.id)}><Icon n="trash" s={15} /></button></div>} /><label className="stsig" title={t(['Bu aşamaya gelinince bu adla sinyal gider. Başka bir olayda “Sinyal gelince” seçip aynı adı yaz.', 'This signal is sent when the stage is reached. Use “Signal arrives” with the same name in another event.'])}><span>{t(['Sinyal gönder', 'Send a signal'])}</span><input type="text" list="signals" value={s.sig ?? ''} placeholder={t(['yok, istersen ad yaz', 'none, type a name'])} onChange={e => change(s.id, { sig: e.target.value }, 'sig')} /></label>{bad && <p className="ahint">{t([`Bu aşamaya gelinemez: sayı 1 ile ${d.n - 1} arasında olmalı.`, `This stage cannot be reached: use a number from 1 to ${d.n - 1}.`])}</p>}</div> })}
    <div className="btns"><button className="btn s go" onClick={() => put(stageAdd(d))}><Icon n="plus" s={15} />{t(['Aşama ekle', 'Add a stage'])}</button>{!L.length && fix && d.n >= 8 && [2, 3, 4].map(k => <button key={k} className="btn s" onClick={() => put(stageSplit(d, k))}>{t([`${k} eşit parçaya böl`, `Split into ${k}`])}</button>)}</div></div>
}
/** for the settings of a thing on the map */
export function OwnEvents({ o }: { o: Obj }) {
  const t = useT(), S = slotsOf(o), n = useS(s => ownedBy(s.p, o.id).length); if (!S.length) return null
  return <section className="ownev"><h3>{t(['Olaylar', 'Events'])}{n > 0 && <em>{n}</em>}</h3><p className="tip">{t(['Yalnız buna ait olaylar. Biri bitince sıradaki başlar.', 'Events of this thing only. When one is over the next one starts.'])}</p>{S.filter(s => s.on?.t !== 'siegeleft').map(s => <Fragment key={s.k}><SlotList id={o.id} s={s} self={['wp', 'vwp'].includes(o.t)} />{s.k === 'go' && o.t === 'siege' && <Stages o={o} />}</Fragment>)}</section>
}
/** for the page of an event */
export function NextEvents({ e }: { e: Ev }) { const t = useT(), p = useS(s => s.p); return <section className="stepbox next"><h3>{t(['Buna bağlı olaylar', 'Events tied to this one'])}</h3>{EVSLOTS.map(s => <SlotList key={s.k} id={e.id} s={s} self={hasSelf(p, e)} />)}</section> }

/** choose the thing or event, then its moment */
export function HostPicker({ e, close, pick }: { e?: Ev; close: () => void; /** instead of tying e */ pick?: (o: string, k: string) => void }) {
  const t = useT(), p = useS(s => s.p), [q, sq] = useState(''), [at, sa] = useState<string>(''), low = (s: string) => s.toLocaleLowerCase('tr'), done = (o: string, k: string) => { if (pick) pick(o, k); else edit(x => own(x, e!.id, o, k)); close() }
  const O = p.objs.filter(o => !o.hidden && slotsOf(o).length && low(objName(o) + ' ' + t(KINDS[o.t].l)).includes(low(q))), V = p.events.filter(v => !v.scene && !(e && under(p, e.id, v.id)) && low(evName(v)).includes(low(q))), row = (id: string, name: string, icon: string, S: Slot[]) => <div key={id} className={'hrow' + (at === id ? ' on' : '')}><button className="btn" aria-expanded={at === id} onClick={() => S.length === 1 ? done(id, S[0].k) : sa(at === id ? '' : id)}><Icon n={icon} s={17} /><b>{name}</b>{S.length === 1 && <small>{t(S[0].l)}</small>}</button>{at === id && <div className="hslots">{S.map(s => <button key={s.k} className="btn s go" onClick={() => done(id, s.k)}>{t(s.l)}</button>)}</div>}</div>
  return <Modal title={t(pick ? ['Ne olunca söylensin?', 'When should it be spoken?'] : ['Bu olay neye bağlansın?', 'What is this event tied to?'])} onClose={close}><input className="nm" autoFocus value={q} placeholder={t(['Ara', 'Search'])} aria-label={t(['Ara', 'Search'])} onChange={x => sq(x.target.value)} /><div className="hostl">{pick && !q && <><h4>{t(['En kolayı', 'The easiest'])}</h4><button className="btn" onClick={() => done('', 'start')}><Icon n="flag" s={17} /><b>{t(['Oyun başlayınca', 'When the game starts'])}</b></button></>}{V.length > 0 && <h4>{t(['Başka bir olay', 'Another event'])}</h4>}{V.map(v => row(v.id, evName(v), 'story', EVSLOTS))}{O.length > 0 && <h4>{t(['Haritadaki bir şey', 'Something on the map'])}</h4>}{O.map(o => row(o.id, objName(o), KINDS[o.t].icon, slotsOf(o)))}{!V.length && !O.length && <p className="tip">{t(['Bağlanacak bir şey bulunamadı.', 'Nothing found to tie it to.'])}</p>}</div></Modal>
}
/** when a dialogue is spoken: every event that starts it, and a button for one more */
export function TalkWhen({ id, name }: { id: string; name: string }) {
  const t = useT(), p = useS(s => s.p), [open, so] = useState(false), has = (l: Act[]) => JSON.stringify(l).includes(`"t":"talk","a":{"t":"${id}"`), E = p.events.filter(e => has(e.acts)), onMap = p.objs.filter(o => o.d.acts && has(o.d.acts))
  const add = (o: string, k: string) => edit(p0 => { const q = { ...p0 }, e = newEvent(q, o ? 'called' : 'start', o ? {} : defaults(EVENTS.start.f), t([`${name} söylenir`, `${name} is spoken`])); e.acts = [{ t: 'talk', a: { t: id } } as Act]; e.x = 40; e.y = q.events.length * 190; return { ...q, events: [...q.events, o ? { ...e, host: { o, k } } : e] } })
  return <section className="stepbox when"><h3>{t(['Ne zaman söylensin?', 'When is it spoken?'])}</h3>{!E.length && !onMap.length && <p className="tip">{t(['Henüz seçilmedi, oyunda duyulmaz. Aşağıdaki düğmeye bas: “tank yok olunca”, “şu olay bitince”, “oyuncu bölgeye girince” gibi bir an seç.', 'Not chosen yet, so nobody hears it. Press the button and choose a moment: “when the tank is destroyed”, “when that event is over”, “when the player enters the zone”.'])}</p>}
    {E.map(e => { const h = hostText(p, e), alone = e.acts.length === 1; return <div key={e.id} className="twhen"><div className="hostb"><b>{h ? h.who : evName(e)}</b><span>{h ? t(h.when) : EVENTS[e.on.t] ? <Sentence b={EVENTS[e.on.t]} a={e.on.a} /> : ''}</span></div>{alone && <FieldRow f={{ k: 'delay', l: ['Kaç saniye sonra', 'Seconds later'], f: 'num', def: 0, min: 0, max: 3600, unit: 'sn' }} v={e.delay} all={{}} on={(v, k) => setEv(e.id, { delay: v }, k)} />}<div className="btns"><button className="btn s" onClick={() => show(e.id)}><Icon n="story" s={15} />{t(['Olayı aç', 'Open the event'])}</button><button className="btn s bad" onClick={() => alone ? dropEv(e.id) : setEv(e.id, { acts: e.acts.filter(a => !(a.t === 'talk' && a.a.t === id)) })}><Icon n="x" s={15} />{t(['Bu anı kaldır', 'Remove this moment'])}</button></div></div> })}
    {onMap.map(o => <div key={o.id} className="hostb"><b>{objName(o)}</b><span>{t(['Buraya varan olunca', 'When someone gets here'])}</span></div>)}
    <div className="btns"><button className={'btn' + (E.length || onMap.length ? ' s' : ' go')} onClick={() => so(true)}><Icon n="plus" s={15} />{E.length || onMap.length ? t(['Başka bir an ekle', 'Add another moment']) : t(['Ne olunca söylensin? Seç', 'Choose the moment'])}</button></div>{open && <HostPicker pick={add} close={() => so(false)} />}</section>
}
/** says where the event is tied and lets it go */
export function HostBox({ e, change }: { e: Ev; change: () => void }) {
  const t = useT(), p = useS(s => s.p), h = hostText(p, e), o = obj(e.host!.o); if (!h) return null
  return <section className="stepbox when"><h3>{t(['Bağlı olduğu yer', 'Tied to'])}</h3><div className="hostb"><b>{h.who}</b><span>{t(h.when)}{t([` · ${h.n}. sırada`, ` · number ${h.n}`])}</span></div><div className="btns"><button className="btn s" onClick={() => o ? set({ view: 'map', sel: [o.id] }) : show(e.host!.o)}><Icon n={o ? 'map' : 'story'} s={15} />{o ? t(['Haritada göster', 'Show on the map']) : t(['O olayı aç', 'Open that event'])}</button><button className="btn s" onClick={change}><Icon n="branch" s={15} />{t(['Başka şeye bağla', 'Tie to something else'])}</button><button className="btn s" onClick={() => edit(q => free(q, e.id))}><Icon n="unlock" s={15} />{t(['Ayır', 'Untie'])}</button></div>
    <FieldRow f={{ k: 'delay', l: ['Başlamadan önce bekle', 'Wait before it starts'], f: 'num', def: 0, min: 0, max: 3600, unit: 'sn' }} v={e.delay} all={{}} on={(v, k) => setEv(e.id, { delay: v }, k)} /></section>
}
/** the list on the left as a tree: under every thing and event stands what belongs to it */
export function treeOf(p: Project): { e?: Ev; o?: Obj; d: number }[] {
  const out: { e?: Ev; o?: Obj; d: number }[] = [], seen = new Set<string>(), put = (e: Ev, d: number) => { if (seen.has(e.id)) return; seen.add(e.id); out.push({ e, d }); for (const s of EVSLOTS) for (const c of ownedBy(p, e.id, s.k)) put(c, d + 1) }
  for (const e of p.events) if (!e.host) put(e, 0)
  for (const id of new Set(p.events.filter(e => e.host).map(e => e.host!.o))) { const o = p.objs.find(q => q.id === id); if (!o) continue; out.push({ o, d: 0 }); for (const s of slotsOf(o)) for (const e of ownedBy(p, id, s.k)) put(e, 1) }
  for (const e of p.events) put(e, 0); return out
}
