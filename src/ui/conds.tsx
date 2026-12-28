/** A list of conditions, wherever one is needed: for an event, for “if … else”, for “wait until”. */
import { useState } from 'react'
import { CONDS, EV_CATS } from '../core/blocks.ts'
import { EASYCONDS } from '../core/easy.ts'
import { defaults } from '../core/schema.ts'
import type { Cond } from '../core/schema.ts'
import { Fields, fmt, Modal } from './fields.tsx'
import { Icon } from './icons.tsx'
import { Cards } from './newev.tsx'
import { Say, saidIn } from './say.tsx'
import { T, t2, useT } from './store.ts'

/** the conditions as one sentence */
export function condText(l: Cond[] | undefined, any?: boolean): string {
  const S = (l ?? []).filter(c => CONDS[c.t]).map(c => { const b = CONDS[c.t], d = { ...defaults(b.f), ...c.a }, s = T(b.say?.(d) ?? b.s), x = s.replace(/\{(\w+)\}/g, (_, k) => { const f = b.f.find(q => q.k === k); return f ? fmt(f, d[k], d) : '' }); return c.not ? t2(`“${x}” değil`, `not “${x}”`) : `“${x}”` })
  return S.join(any ? t2(' ya da ', ' or ') : t2(' ve ', ' and ')) || '…'
}
export function Conds({ l, any, on, title, add }: { l: Cond[]; any?: boolean; on: (c: { l?: Cond[]; any?: boolean }, k?: string) => void; title?: string; /** the words of the button while the list is empty */ add: string }) {
  const t = useT(), [pick, sp] = useState(false), [q, sq] = useState('')
  return <>{(!!title || l.length > 1) && l.length > 0 && <h3>{title}{l.length > 1 && <div className="seg"><button className={!any ? 'on' : ''} aria-pressed={!any} onClick={() => on({ any: false })}>{t(['Hepsi doğruysa', 'All are true'])}</button><button className={any ? 'on' : ''} aria-pressed={!!any} onClick={() => on({ any: true })}>{t(['Biri yeterse', 'Any is true'])}</button></div>}</h3>}
    {l.map((c, i) => { const C = CONDS[c.t], up = (n: Partial<Cond>, k?: string) => on({ l: l.map((x, j) => j === i ? { ...x, ...n } : x) }, k); if (!C) return null
      return <div key={i} className="cond"><div className="ch"><button className={'not' + (c.not ? ' on' : '')} onClick={() => up({ not: !c.not })} title={t(['Tersine çevir', 'Invert'])}>{c.not ? t(['DEĞİLSE', 'NOT']) : t(['DOĞRUYSA', 'TRUE'])}</button><span><Say b={C} a={c.a} on={(x, k) => up({ a: { ...c.a, ...x } }, k)} /></span><button className="ib s" title={t(['Şartı sil', 'Remove the condition'])} onClick={() => on({ l: l.filter((_, j) => j !== i) })}><Icon n="x" s={14} /></button></div>{C.f.some(f => !saidIn(C, c.a).has(f.k)) && <div className="grid2"><Fields fs={C.f} skip={saidIn(C, c.a)} d={c.a} on={(x, k) => up({ a: { ...c.a, ...x } }, k)} /></div>}</div> })}
    <button className="addact" onClick={() => { sq(''); sp(true) }}><Icon n="plus" s={16} />{l.length ? t(['Bir şart daha', 'One more condition']) : add}</button>
    {pick && <Modal title={t(['Hangi durumda?', 'Under which condition?'])} onClose={() => sp(false)} wide><label className="search wq"><Icon n="search" s={18} /><input autoFocus value={q} onChange={e => sq(e.target.value)} placeholder={t(['Kendi sözlerinle yaz. Örnek: bölgede kimse yok', 'Use your own words. For example: nobody in the zone'])} /></label><Cards of={CONDS} few={EASYCONDS} cats={EV_CATS} q={q} done={k => { on({ l: [...l, { t: k, a: defaults(CONDS[k].f) }] }); sp(false) }} /></Modal>}</>
}
