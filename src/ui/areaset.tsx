/** The settings of an area: what it will do in plain words, what is still missing, and its steps one below the other. */
import { useState } from 'react'
import { HARD, asked, missing, partsOf, saysOf, storyOf } from '../core/areas.ts'
import type { Part, Tell } from '../core/areas.ts'
import { KINDS, defaults } from '../core/schema.ts'
import type { L, Obj } from '../core/schema.ts'
import { FieldRow, objName, refName } from './fields.tsx'
import { Icon } from './icons.tsx'
import { get, set, setD, useExpert, useS, useT } from './store.ts'

const tell = (o: Obj): Tell => ({ p: get().p, o, n: refName, ai: id => (get().ix?.ai.find(a => a.id === id)?.name ?? [id, id]) as L })
export function AreaSet({ o }: { o: Obj }) {
  useS(s => s.p); const t = useT(), T = tell(o), P = partsOf(o), M = missing(T), [open, so] = useState<string | null>(M[0]?.part ?? null), jump = (id: string) => { so(id); setTimeout(() => document.getElementById('ap_' + id)?.scrollIntoView({ block: 'nearest' }), 30) }
  return <div className="areaset"><section className="astory"><h3>{t(['Oyunda ne olacak?', 'What happens in the game?'])}</h3>{storyOf(T).map((l, i) => <p key={i}>{t(l)}</p>)}</section>
    {M.map(m => <button key={m.part} className="amiss" onClick={() => jump(m.part)}><Icon n="warn" s={17} /><span>{t(m.l)}</span><Icon n="down" s={14} /></button>)}
    {P.map((x, i) => <div key={x.id} id={'ap_' + x.id} className={'apart' + (open === x.id ? ' open' : '') + (M.some(m => m.part === x.id) ? ' miss' : '')}><button className="aph" aria-expanded={open === x.id} onClick={() => so(open === x.id ? null : x.id)}><i>{i + 1}</i><span><b>{t(x.l)}</b><small>{t(saysOf(x, T))}</small></span><Icon n={open === x.id ? 'up' : 'down'} s={15} /></button>{open === x.id && <PartSet o={o} x={x} />}</div>)}</div>
}
function PartSet({ o, x }: { o: Obj; x: Part }) {
  const t = useT(), ex = useExpert(), [more, sm] = useState(ex), d: Record<string, any> = { ...defaults(KINDS[o.t].fields), ...o.d }, Q = asked(o, x), F = Q.filter(q => q.q.fine), put = (c: Record<string, any>, k?: string) => setD([o.id], c, k), at = x.hard?.findIndex(h => Object.entries(h).every(([k, v]) => d[k] === v)) ?? -1
  const row = ({ q, f }: typeof Q[0]) => <div key={q.k} className="aq">{q.c ? <><h4>{t(f.l)}</h4><div className="achoice" role="radiogroup" aria-label={t(f.l)}>{q.c.map(c => <button key={String(c[0])} role="radio" aria-checked={d[q.k] === c[0]} className={d[q.k] === c[0] ? 'on' : ''} onClick={() => put({ [q.k]: c[0] })}><i /><span><b>{t(c[1])}</b><small>{t(c[2])}</small></span></button>)}</div></> : <FieldRow f={f} v={d[q.k]} all={d} on={(v, k) => put({ [q.k]: v }, k)} put={c => put(c)} />}{q.s && <p className="ahint">{t(q.s)}</p>}</div>
  return <div className="apb">{Q.filter(q => !q.q.fine).map(row)}{x.hard && <div className="aq"><h4>{t(o.t === 'relief' ? ['Ne kadar güçlü olsunlar?', 'How strong are they?'] : ['Ne kadar zor olsunlar?', 'How hard are they to beat?'])}</h4><div className="seg full">{x.hard.map((h, i) => <button key={i} className={at === i ? 'on' : ''} onClick={() => put(h)}>{t(o.t === 'relief' ? ([['Zayıf', 'Weak'], ['Normal', 'Normal'], ['Güçlü', 'Strong']] as L[])[i] : HARD[i])}</button>)}</div>{at < 0 && <p className="ahint">{t(['İnce ayardan özel değer verilmiş.', 'Custom values are set in the details.'])}</p>}</div>}
    {F.length > 0 && <button className="more" aria-expanded={more} onClick={() => sm(!more)}><Icon n={more ? 'up' : 'down'} s={14} />{t(['İnce ayar', 'Details'])}</button>}{more && F.map(row)}</div>
}
/** who uses this point */
export function PointUses({ o }: { o: Obj }) {
  const t = useT(), p = useS(s => s.p), L = p.objs.filter(q => ['battle', 'siege', 'relief'].includes(q.t) && [...(q.d.from ?? []), ...(Array.isArray(q.d.to) ? q.d.to : [])].includes(o.id)); if (!L.length && o.t !== 'spawnpt') return null
  return <section><h3>{t(['Buradan kim gelir?', 'Who comes from here?'])}</h3>{L.map(q => <button key={q.id} className="btn" onClick={() => set({ sel: [q.id] })}><Icon n={KINDS[q.t].icon} s={16} />{objName(q)}</button>)}{!L.length && <p className="tip">{t(['Henüz kimse. Bir Savaş bölgesi, Savunma ya da Dost takviyesi seç, “Nereden gelsinler?” adımında bu noktaya tıkla.', 'Nobody yet. Select a battle zone, a defence or reinforcements and click this point in the step “Where do they come from?”.'])}</p>}</section>
}
