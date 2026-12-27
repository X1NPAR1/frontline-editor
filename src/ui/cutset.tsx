/** Changing the original map itself: the tool that chooses a piece of it, and the settings of such a piece. */
import { useEffect, useState } from 'react'
import { athome, cutBox, sameCut } from '../core/cut.ts'
import { KINDS, type Obj } from '../core/schema.ts'
import { Icon } from './icons.tsx'
import { Fields } from './fields.tsx'
import { Tex } from './panels.tsx'
import { call, edit, remove, set, setD, toast, useS, useT } from './store.ts'
type LL = [string, string]
const SIZE: [boolean, LL, LL][] = [[true, ['Bütün bina', 'Whole building'], ['Tıkladığın evin tamamı', 'All of the house you click']], [false, ['Tek parça', 'Single piece'], ['Yalnız tıkladığın duvar, basamak ya da eşya', 'Only the wall, step or thing you click']]]
export function PieceButton() {
  const t = useT(), base = useS(s => s.p.base), scn = useS(s => s.scn), tool = useS(s => s.tool); if (!base || scn) return null; const on = tool.k === 'piece'
  return <button className={'btn drawb' + (on ? ' lit' : '')} aria-pressed={on} title={t(['Haritanın kendi duvarını, evini, çitini seç: sil, taşı, çoğalt, dokusunu değiştir', 'Choose a wall, house or fence of the map itself: delete, move, duplicate, change its textures'])} onClick={() => set({ tool: on ? { k: 'select' } : { k: 'piece', all: true }, sel: [] })}><Icon n="cube" />{t(['Haritadan parça seç', 'Choose a piece of the map'])}{on && <Icon n="x" s={14} />}</button>
}
export function PieceBar() { const t = useT(), tool = useS(s => s.tool); if (tool.k !== 'piece') return null; return <div className="linebar"><b>{t(['Haritadan parça seç', 'Choose a piece of the map'])}</b><div className="seg">{SIZE.map(q => <button key={q[1][1]} title={t(q[2])} className={tool.all === q[0] ? 'on' : ''} onClick={() => set({ tool: { k: 'piece', all: q[0] } })}>{t(q[1])}</button>)}</div></div> }
/** settings of one piece */
export function CutSet({ o }: { o: Obj }) {
  const t = useT(), objs = useS(s => s.p.objs), base = useS(s => s.p.base), [look, sl] = useState<{ sh: string; n: number }[] | null>(null), [every, se] = useState(false), d = o.d, box = cutBox(d), k = box.join() + !!d.earth
  useEffect(() => { let on = true; sl(null); if (base) call('cutLook', base, d).then(l => { if (on) sl(l) }); return () => { on = false } }, [k, base])
  if (d.gone) return <section><p className="note">{t(['Bu parça haritadan silindi. Oyunda yeri boş kalır.', 'This piece is deleted from the map. Its place is empty in the game.'])}</p><Fields fs={KINDS.cut.fields.filter(f => f.k === 'fill')} d={d} on={(c, k) => setD([o.id], c, k)} /><button className="btn go" onClick={() => { remove([o.id]); toast('Parça yerine geri geldi.', 'The piece is back in its place.') }}><Icon n="undo" s={16} />{t(['Geri getir', 'Bring back'])}</button></section>
  const home = athome(o), twin = objs.some(q => q !== o && q.t === 'cut' && sameCut(q, o)), inside = objs.filter(q => q !== o && q.t !== 'cut' && q.t !== 'player' && q.p[0] > box[0] && q.p[1] > box[1] && q.p[2] > box[2] - 24 && q.p[0] < box[3] && q.p[1] < box[4] && q.p[2] < box[5]), list = every ? look ?? [] : (look ?? []).slice(0, 5)
  return <>
    <section><div className="seg full">{SIZE.map(q => <button key={q[1][1]} title={t(q[2])} disabled={!home || !d.hit} className={!!d.all === q[0] ? 'on' : ''} onClick={() => (window as any).feScene?.takePiece(q[0], d.hit, o.id)}>{t(q[1])}</button>)}</div>
      <p className="tip">{home ? t(['Sarı kutunun içindeki her şey seçildi. Az ya da çoksa aşağıdan kutunun boyunu değiştir. Taşı, Döndür, Çoğalt, Sil düğmeleri haritanın altında.', 'Everything in the yellow box is chosen. If that is too much or too little, change the size of the box below. Move, Rotate, Duplicate and Delete are below the map.']) : twin ? t(['Bu bir kopya. Asıl parça yerinde duruyor.', 'This is a copy. The original stays in its place.']) : t(['Bu parça yerinden alındı, eski yeri boş kalır.', 'This piece was taken from its place, which stays empty.'])}</p>
      <div className="btns">{!home && <button className="btn s" onClick={() => edit(p => ({ ...p, objs: p.objs.map(q => q.id === o.id ? { ...q, p: [...q.d.c] as Obj['p'], yaw: 0, d: { ...q.d, pitch: 0, roll: 0, swap: {} } } : q) }))}><Icon n="undo" s={15} />{t(['Özgün hâline döndür', 'Back to the original'])}</button>}{home && inside.length > 0 && <button className="btn s" onClick={() => set({ sel: [o.id, ...inside.map(q => q.id)] })}><Icon n="pick" s={15} />{t([`İçindeki ${inside.length} nesneyi de seç`, `Choose the ${inside.length} objects inside too`])}</button>}</div></section>
    <section><h3>{t(['Dokuları', 'Its textures'])}</h3>{look && !look.length && <p className="note">{t(['Kutunun içinde görünen bir şey yok. Kutuyu büyüt ya da başka yere tıkla.', 'Nothing visible is in the box. Make the box larger or click elsewhere.'])}</p>}
      {list.map(q => <div className="cutlook" key={q.sh}><i><Tex sh={q.sh} /></i><Fields fs={[{ k: q.sh, l: ['Bunun yerine', 'Use instead'], f: 'shader', def: '' } as any]} d={{ [q.sh]: d.swap?.[q.sh] ?? '' }} on={c => setD([o.id], { swap: { ...d.swap, ...c } }, 'swap')} /></div>)}
      {(look?.length ?? 0) > 5 && <button className="more" onClick={() => se(!every)}>{every ? t(['Daha az göster', 'Show fewer']) : t([`Hepsini göster (${look!.length})`, `Show all (${look!.length})`])}</button>}</section></>
}
