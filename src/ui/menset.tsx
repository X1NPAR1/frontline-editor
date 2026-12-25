/** Who is in a group: a card for every man, as with the places in a truck. */
import { useState } from 'react'
import { manAi } from '../core/schema.ts'
import type { Obj } from '../core/schema.ts'
import { AiGrid, Pop, Thumb, aiKey } from './fields.tsx'
import { Icon } from './icons.tsx'
import { edit, useS, useT } from './store.ts'
export const MENMAX = 12
export function MenSet({ o }: { o: Obj }) {
  const t = useT(), ix = useS(s => s.ix), [open, so] = useState(-1), n: number = Math.max(1, o.d.count ?? 1), M = Array.from({ length: n }, (_, i) => manAi(o.d, i)), side = String(o.d.ai).startsWith('ally') ? 'allies' : 'axis', own: string[] = Array.from({ length: n }, (_, i) => o.d.men?.[i] ?? '')
  const put = (c: Record<string, any>) => edit(p => ({ ...p, objs: p.objs.map(q => q.id === o.id ? { ...q, d: { ...q.d, ...c } } : q) })), pick = (a: string) => { if (open === 99) put({ ai: a, men: undefined, arm: '' }); else put({ men: own.map((q, i) => i === open ? a : q) }); so(-1) }
  // the landing place of a man goes with him
  const out = (i: number) => { put({ count: n - 1, men: own.filter((_, j) => j !== i), ...(o.d.cland?.length === n ? { cland: o.d.cland.filter((_: string, j: number) => j !== i) } : {}) }); so(-1) }
  const kinds = [...M.reduce((m, a) => m.set(a, (m.get(a) ?? 0) + 1), new Map<string, number>())]
  return <section className="menset"><h3>{t(o.d.chute ? ['Kimler insin', 'Who jumps'] : ['Kimler var', 'Who is in it'])}<em>{n}</em></h3><div className="seats">{M.map((id, i) => { const a = ix?.ai.find(x => x.id === id); return <button key={i} className="seat" onClick={() => so(i)} title={a ? t(a.name) : id}>{a ? <Thumb k={'a:' + aiKey(a)} /> : <i><Icon n="soldier" s={18} /></i>}<span>{o.d.lead && !i && !own[0] ? t(['Komutan', 'Leader']) : `${i + 1}. ${t(['asker', 'man'])}`}</span></button> })}{n < MENMAX && <button className="seat none" onClick={() => put({ count: n + 1, men: [...own, own[n - 1]] })}><i><Icon n="plus" s={18} /></i><span>{t(['Asker ekle', 'Add a man'])}</span></button>}</div>
    <div className="chips wrap"><button onClick={() => so(99)}>{t(['Hepsine aynı asker', 'Same soldier for all'])}</button></div><small className="note">{kinds.map(([id, c]) => `${c} × ${t(ix?.ai.find(x => x.id === id)?.name ?? [id, id])}`).join(', ')}</small>
    {open >= 0 && <Pop title={open === 99 ? t(['Hepsi kim olsun?', 'Who are they all?']) : t([`${open + 1}. asker kim olsun?`, `Who is man ${open + 1}?`])} close={() => so(-1)}>{open !== 99 && n > 1 && <button className="btn" onClick={() => out(open)}><Icon n="x" />{t(['Bu askeri çıkar', 'Take this man out'])}</button>}<AiGrid key={open} cols={6} lock={open !== 99} team={side} v={M[open === 99 ? 0 : open]} on={pick} /></Pop>}</section>
}
