/** The settings of an area: what it will do in plain words, what is still missing, and its steps one below the other. */
import { LOOKSET, seen } from '../core/kit.ts'
import { useState } from 'react'
import { HARD, asked, missing, partsOf, saysOf, storyOf } from '../core/areas.ts'
import type { Part, Tell } from '../core/areas.ts'
import { looksFor } from '../core/looks.ts'
import { KINDS, defaults } from '../core/schema.ts'
import type { L, Obj } from '../core/schema.ts'
import { FieldRow, Thumb, objName, refName } from './fields.tsx'
import { Icon } from './icons.tsx'
import { JobSet } from './jobset.tsx'
import { newEvent, newObj } from '../core/defaults.ts'
import { edit, get, set, setD, setObj, t2, toast, useExpert, useS, useT } from './store.ts'

const tell = (o: Obj): Tell => ({ p: get().p, o, n: refName, ai: id => (get().ix?.ai.find(a => a.id === id)?.name ?? [id, id]) as L })
export function AreaSet({ o }: { o: Obj }) {
  useS(s => s.p); const t = useT(), T = tell(o), P = partsOf(o), M = missing(T), [open, so] = useState<string | null>(M[0]?.part ?? null), jump = (id: string) => { so(id); setTimeout(() => document.getElementById('ap_' + id)?.scrollIntoView({ block: 'nearest' }), 30) }
  return <div className="areaset"><section className="astory"><h3 data-open>{t(['Oyunda ne olacak?', 'What happens in the game?'])}</h3>{storyOf(T).map((l, i) => <p key={i}>{t(l)}</p>)}</section>
    {M.map(m => <button key={m.part} className="amiss" onClick={() => jump(m.part)}><Icon n="warn" s={17} /><span>{t(m.l)}</span><Icon n="down" s={14} /></button>)}
    {P.map((x, i) => <div key={x.id} id={'ap_' + x.id} className={'apart' + (open === x.id ? ' open' : '') + (M.some(m => m.part === x.id) ? ' miss' : '')}><button className="aph" aria-expanded={open === x.id} onClick={() => so(open === x.id ? null : x.id)}><i>{i + 1}</i><span><b>{t(x.l)}</b><small>{t(saysOf(x, T))}</small></span><Icon n={open === x.id ? 'up' : 'down'} s={15} /></button>{open === x.id && <PartSet o={o} x={x} />}</div>)}</div>
}
function PartSet({ o, x }: { o: Obj; x: Part }) {
  const t = useT(), ex = useExpert(), [more, sm] = useState(ex), d: Record<string, any> = { ...defaults(KINDS[o.t].fields), ...o.d }, Q = asked(o, x), F = Q.filter(q => q.q.fine), put = (c: Record<string, any>, k?: string) => setD([o.id], c, k), at = x.hard?.findIndex(h => Object.entries(h).every(([k, v]) => d[k] === v)) ?? -1
  const row = ({ q, f }: typeof Q[0]) => ((window as any).feSeen?.add(q.k), <div key={q.k} className="aq">{q.c ? <><h4>{t(f.l)}</h4><div className="achoice" role="radiogroup" aria-label={t(f.l)}>{q.c.map(c => <button key={String(c[0])} role="radio" aria-checked={d[q.k] === c[0]} className={d[q.k] === c[0] ? 'on' : ''} onClick={() => put({ [q.k]: c[0] })}><i /><span><b>{t(c[1])}</b><small>{t(c[2])}</small></span></button>)}</div></> : <FieldRow f={f} v={d[q.k]} all={d} on={(v, k) => put({ [q.k]: v }, k)} put={c => put(c)} />}{q.s && <p className="ahint">{t(q.s)}</p>}</div>)
  return <div className="apb">{x.own === 'job' && <JobSet o={o} />}{x.own === 'look' && <LookSet o={o} d={d} />}{x.own === 'high' && <HighSet o={o} d={d} />}{x.own === 'onoff' && <OnOffSet o={o} d={d} />}{Q.filter(q => !q.q.fine && !q.q.pic).map(row)}{x.hard && <div className="aq"><h4>{t(o.t === 'relief' ? ['Ne kadar güçlü olsunlar?', 'How strong are they?'] : ['Ne kadar zor olsunlar?', 'How hard are they to beat?'])}</h4><div className="seg full">{x.hard.map((h, i) => <button key={i} className={at === i ? 'on' : ''} onClick={() => put(h)}>{t(o.t === 'relief' ? ([['Zayıf', 'Weak'], ['Normal', 'Normal'], ['Güçlü', 'Strong']] as L[])[i] : HARD[i])}</button>)}</div>{at < 0 && <p className="ahint">{t(['İnce ayardan özel değer verilmiş.', 'Custom values are set in the details.'])}</p>}</div>}
    {F.length > 0 && <button className="more" aria-expanded={more} onClick={() => sm(!more)}><Icon n={more ? 'up' : 'down'} s={14} />{t(['İnce ayar', 'Details'])}</button>}{more && F.map(row)}</div>
}
/** pictures of what the player reaches for */
function LookSet({ o, d }: { o: Obj; d: Record<string, any> }) {
  const t = useT(), ix = useS(s => s.ix), k = ['bomb', 'defuse'].includes(d.mode) ? 'pack' : 'model', L = looksFor(d.mode).filter(q => !ix || ix.models.some(m => m.n.toLowerCase() === q.m.toLowerCase())); if (d.obj || !L.length) return null
  return <div className="aq"><h4>{t(k === 'pack' ? ['Hangi bomba?', 'Which bomb?'] : ['Görünümünü seç', 'Choose its look'])}</h4><div className="cards c2 looks2">{L.map(q => <button key={q.m} className={'card' + (d[k] === q.m ? ' on' : '')} aria-pressed={d[k] === q.m} onClick={() => setD([o.id], k === 'pack' ? { pack: q.m } : { model: q.m, after: '', ...(LOOKSET[d.model] ? { snd: '', loop: '', reach: 90 } : {}), ...LOOKSET[q.m] })}><Thumb k={'m:' + seen(q.m)} /><span>{t(q.l)}</span></button>)}</div></div>
}
/** an invisible wall that comes and goes: how it starts, and the events that bring or remove it */
function OnOffSet({ o, d }: { o: Obj; d: Record<string, any> }) {
  const t = useT(), evs = useS(s => s.p.events), of = (on: boolean) => evs.filter(e => e.acts.some(a => a.t === 'wallon' && a.a.o === o.id && (a.a.on !== false) === on))
  const make = (on: boolean, z?: string, add: Obj[] = [], next = 0) => { let id = ''; edit(p => { const q = { ...p, next: Math.max(p.next, next) }, e = newEvent(q, z ? 'enter' : 'called', z ? { u: '@player', z, n: 1 } : {}, t2(on ? 'Görünmez duvar gelsin' : 'Görünmez duvar kalksın', on ? 'Invisible wall appears' : 'Invisible wall goes')); e.acts = [{ t: 'wallon', a: { o: o.id, on } }]; id = e.id; return { ...q, objs: [...p.objs.map(x => x.id === o.id && !of(!on).length ? { ...x, d: { ...x.d, off: on } } : x), ...add], events: [...p.events, e] } }); return id }
  const zone = (on: boolean) => { set({ tool: { k: 'ask', to: ['zone'], ghost: { t: 'zone', d: { w: 320, l: 320 } }, done: r => { if (r.id) make(on, r.id); else if (r.at) { const q = { ...get().p }, z = newObj(q, 'zone', r.at, 0, { w: r.w ?? 320, l: r.l ?? 320 }); make(on, z.id, [z], q.next) } set({ tool: { k: 'select' }, sel: [o.id] }); toast(on ? 'Oyuncu oraya girince duvar gelir' : 'Oyuncu oraya girince duvar kalkar', on ? 'The wall appears when the player gets there' : 'The wall goes when the player gets there') } } }); toast('Haritada bir bölgeye tıkla ya da köşeden köşeye çizerek yeni bir bölge yap.', 'Click a zone, or draw a new one from corner to corner.') }
  const row = (on: boolean) => <div className="aq"><h4>{t(on ? ['Duvarı ne getirsin?', 'What brings the wall?'] : ['Duvarı ne kaldırsın?', 'What removes the wall?'])}</h4>{of(on).map(e => <button key={e.id} className="btn" onClick={() => set({ view: 'story', ev: e.id })}><Icon n="story" s={15} />{e.name || e.id}</button>)}<div className="btns"><button className="btn" onClick={() => zone(on)}><Icon n="zone" s={15} />{t(['Oyuncu bir yere gelince', 'The player gets somewhere'])}</button><button className="btn" onClick={() => { const e = make(on); set({ view: 'story', ev: e }) }}><Icon n="story" s={15} />{t(['Başka bir şey (Senaryo)', 'Something else (Scenario)'])}</button></div></div>
  return <><div className="aq"><h4>{t(['Oyun başında', 'At the start of the game'])}</h4><div className="seg full"><button className={d.off ? '' : 'on'} aria-pressed={!d.off} onClick={() => setD([o.id], { off: false })}>{t(['Duvar olsun', 'The wall is there'])}</button><button className={d.off ? 'on' : ''} aria-pressed={!!d.off} onClick={() => setD([o.id], { off: true })}>{t(['Olmasın', 'No wall'])}</button></div></div>{row(true)}{row(false)}</>
}
/** how high an invisible wall starts: a storey of its building, a number, or the opening of a door */
function HighSet({ o, d }: { o: Obj; d: Record<string, any> }) {
  const t = useT(), tool = useS(s => s.tool), S = (window as any).feScene, base = !!get().p.base, near = d.flat && S ? S.levelsAt(o) as number[] : [], fit = tool.k === 'place' && tool.t === 'border', z = (v: number) => setObj(o.id, { p: [o.p[0], o.p[1], v] }, 'z')
  return <><div className="aq"><button className={'btn' + (fit ? ' lit' : '')} onClick={() => set({ tool: fit ? { k: 'select' } : { k: 'place', t: 'border', d: { id: o.id } } })}><Icon n="door" s={16} />{t(['Bir kapıya ya da pencereye oturt', 'Fit it into a door or window'])}</button><p className="ahint">{t(['Düğmeye bas, haritada parlayan yerlerden birine tıkla. Boyu ve yüksekliği kendiliğinden ayarlanır.', 'Press the button and click one of the shining places on the map. Its size and height are set by themselves.'])}</p></div>
    {d.flat && near.length > 1 && <div className="aq"><h4>{t(['Hangi katta?', 'On which storey?'])}</h4><div className="seg full">{near.map((v, i) => <button key={i} className={Math.abs(o.p[2] - v) < 9 ? 'on' : ''} onClick={() => z(v)}>{t(i ? [`${i}. kat`, `Storey ${i + 1}`] : ['Zemin kat', 'Ground floor'])}</button>)}</div></div>}
    {d.flat && <div className="aq"><FieldRow f={{ k: 'z', l: base ? ['Alt kenarın yüksekliği (Z)', 'Height of the lower edge (Z)'] : ['Zeminden ne kadar yukarıda başlasın?', 'How far above the ground does it start?'], f: base ? 'num' : 'range', def: 0, min: base ? -20000 : 0, max: base ? 20000 : 800, step: 1 }} v={o.p[2]} all={d} on={v => z(+v)} /></div>}</>
}
/** who uses this point */
export function PointUses({ o }: { o: Obj }) {
  const t = useT(), p = useS(s => s.p), L = p.objs.filter(q => ['battle', 'siege', 'relief'].includes(q.t) && [...(q.d.from ?? []), ...(Array.isArray(q.d.to) ? q.d.to : [])].includes(o.id)); if (!L.length && o.t !== 'spawnpt') return null
  return <section><h3>{t(['Buradan kim gelir?', 'Who comes from here?'])}</h3>{L.map(q => <button key={q.id} className="btn" onClick={() => set({ sel: [q.id] })}><Icon n={KINDS[q.t].icon} s={16} />{objName(q)}</button>)}{!L.length && <p className="tip">{t(['Henüz kimse. Bir Savaş bölgesi, Savunma ya da Dost takviyesi seç, “Nereden gelsinler?” adımında bu noktaya tıkla.', 'Nobody yet. Select a battle zone, a defence or reinforcements and click this point in the step “Where do they come from?”.'])}</p>}</section>
}
