import { useState } from 'react'
import type { Field, L, Obj } from '../core/schema.ts'
import { MIXES, mixed } from '../core/skin.ts'
import { edit, useT } from './store.ts'
import { FieldRow } from './fields.tsx'
import { Tex } from './panels.tsx'
import { Icon } from './icons.tsx'
/** textures of single storeys and sides, outside and inside */
export function SkinSet({ o }: { o: Obj }) {
  const t = useT(), [side, ss] = useState<number | null>(null), S = (o.d.skin ?? {}) as Record<string, string>, con = ['concrete', 'field'].includes(o.d.style)
  const save = (n: Record<string, string>) => edit(p => ({ ...p, objs: p.objs.map(q => q.id === o.id ? { ...q, d: { ...q.d, skin: n } } : q) })), put = (k: string, v: string) => { const n = { ...S }; if (v) n[k] = v; else delete n[k]; save(n) }
  const row = (k: string, l: L) => <FieldRow key={k} f={{ k, l, f: 'shader', def: '' } as Field} v={S[k] ?? ''} on={v => put(k, v)} all={o.d} />, fl = Array.from({ length: o.d.fl }, (_, i) => i), nm = (f: number): L => f ? [`${f}. kat`, `Storey ${f + 1}`] : ['Giriş katı', 'Ground floor'], SIDES: L[] = [['Ön', 'Front'], ['Sağ', 'Right'], ['Arka', 'Back'], ['Sol', 'Left']]
  const now = MIXES.find(m => { const q = mixed(o, m.id); return Object.keys(q).filter(k => !/^i/.test(k)).every(k => S[k] === q[k]) && !Object.keys(S).some(k => !/^i/.test(k) && !(k in q)) })
  return <section className="skins"><h3>{t(['Duvar dokuları', 'Wall textures'])}</h3>
    {!con && <div className="mixes">{MIXES.map(m => <button key={m.id} className={now?.id === m.id ? 'on' : ''} title={t(m.l)} aria-label={t(m.l)} aria-pressed={now?.id === m.id} onClick={() => save(mixed(o, now?.id === m.id ? '' : m.id))}><i><Tex sh={m.gable ?? m.up} /></i><i><Tex sh={m.low} /></i></button>)}</div>}
    <h4>{t(['Dışarıda', 'Outside'])}</h4>{[...fl].reverse().map(f => row('f' + f, nm(f)))}{o.d.annex?.w ? row('af0', ['Ek bina', 'Extension']) : null}{['gable', 'shed'].includes(o.d.roof) && !con && row('gable', ['Çatının üçgen duvarı', 'Pointed end under the roof'])}
    <button className="more" aria-expanded={side !== null} onClick={() => ss(side === null ? 0 : null)}><Icon n={side !== null ? 'up' : 'down'} s={15} />{t(['Yanları tek tek ayarla', 'Set the sides one by one'])}</button>
    {side !== null && <><div className="seg full">{SIDES.map((l, i) => <button key={i} className={side === i ? 'on' : ''} onClick={() => ss(i)}>{t(l)}</button>)}</div>{[...fl].reverse().map(f => row(`f${f}s${side}`, nm(f)))}</>}
    {!o.d.noin && !con && <><h4>{t(['İçeride', 'Inside'])}</h4><p className="tip">{t(['Bütün odalar için geçerli. Tek bir odayı ev atölyesinde odaya tıklayıp ayarlarsın.', 'For all rooms. For a single room open the house workshop and click the room.'])}</p>{row('iw', ['Duvar', 'Wall'])}{row('if', ['Zemin', 'Floor'])}{row('ic', ['Tavan', 'Ceiling'])}{o.d.fl > 1 && fl.map(f => row('iw' + f, [nm(f)[0] + ' duvarı', 'Wall, ' + nm(f)[1].toLowerCase()]))}</>}
  </section>
}
