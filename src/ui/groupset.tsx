/** Groups: soldiers with the same tag get one order together and stay hidden until they are called. */
import { useState } from 'react'
import { homeAt } from '../core/world.ts'
import { coverGroups, setTag, squad, squads } from '../core/quick.ts'
import { tagsOf } from '../core/schema.ts'
import type { Obj } from '../core/schema.ts'
import { Icon } from './icons.tsx'
import { orderSquad } from './scenebar.tsx'
import { edit, set, setD, toast, useS, useT } from './store.ts'
export function GroupSet({ O }: { O: Obj[] }) {
  const t = useT(), p = useS(s => s.p), [v, sv] = useState(''), ids = O.map(o => o.id), T = tagsOf(O[0].d).filter(g => O.every(o => tagsOf(o.d).includes(g))), hid = O.every(o => o.d.start === 'event'), old = squads(p).filter(g => !T.includes(g.tag)), men = O.reduce((s, o) => s + (o.d.count ?? 1), 0)
  const put = (g: string) => { if (!g.trim()) return; edit(q => setTag(q, ids, g)); sv(''); toast(`${men} asker “${g.trim()}” grubunda`, `${men} men are in group “${g.trim()}”`) }
  return <section className="grp"><h3>{t(['Grup', 'Group'])}</h3>
    {T.map(g => { const M = squad(p, '#' + g); return <div key={g} className="gtag"><b><Icon n="group" s={16} />{g}</b><small>{t([`${M.reduce((s, o) => s + (o.d.count ?? 1), 0)} kişi`, `${M.reduce((s, o) => s + (o.d.count ?? 1), 0)} men`])}</small><button className="ib s" title={t(['Bu gruptan çıkar', 'Take out of this group'])} onClick={() => edit(q => setTag(q, ids, g, false))}><Icon n="x" s={14} /></button>
      <div className="btns"><button className="btn go" onClick={() => orderSquad(g)}><Icon n="story" s={15} />{t(['Gruba görev ver', 'Give the group an order'])}</button>{M.length > O.length && <button className="btn" onClick={() => set({ sel: M.map(o => o.id) })}><Icon n="pick" s={15} />{t(['Hepsini seç', 'Select all'])}</button>}</div></div> })}
    <form className="ansf" onSubmit={e => { e.preventDefault(); put(v) }}><input value={v} maxLength={24} list="groups" onChange={e => sv(e.target.value)} placeholder={t(T.length ? ['Başka bir grup adı', 'Another group name'] : ['Gruba ad ver, örnek: ev', 'Name the group, for example: house'])} aria-label={t(['Grup adı', 'Name of the group'])} /><button className="btn" disabled={!v.trim()}>{t(['Gruba al', 'Add'])}</button></form>
    {!T.length && !!old.length && <div className="btns">{old.slice(0, 6).map(g => <button key={g.tag} className="btn s" onClick={() => put(g.tag)}><Icon n="plus" s={13} />{g.tag}</button>)}</div>}
    {(O.length > 1 || !!T.length) && <button className={'tog' + (hid ? ' on' : '')} role="switch" aria-checked={hid} onClick={() => setD(ids, { start: hid ? 'begin' : 'event' })}><i />{t(['Çağrılana kadar görünmesinler', 'Hidden until they are called'])}</button>}</section>
}
/** cover points with a name: soldiers are sent to all of them with one order */
export function CoverGroup({ O }: { O: Obj[] }) {
  const t = useT(), p = useS(s => s.p), [v, sv] = useState(''), ids = O.map(o => o.id), T = tagsOf(O[0].d).filter(g => O.every(o => tagsOf(o.d).includes(g))), G = coverGroups(p), old = G.filter(g => !T.includes(g.tag))
  const put = (g: string) => { if (!g.trim()) return; edit(q => setTag(q, ids, g)); sv(''); toast(`${ids.length} siper “${g.trim()}” grubunda`, `${ids.length} cover points are in group “${g.trim()}”`) }
  return <section className="grp"><h3>{t(['Siper grubu', 'Group of cover points'])}</h3>
    {T.map(g => { const M = G.find(q => q.tag === g)?.ids ?? ids; return <div key={g} className="gtag"><b><Icon n="cover" s={16} />{g}</b><small>{t([`${M.length} siper`, `${M.length} places`])}</small><button className="ib s" title={t(['Bu gruptan çıkar', 'Take out of this group'])} onClick={() => edit(q => setTag(q, ids, g, false))}><Icon n="x" s={14} /></button>{M.length > O.length && <div className="btns"><button className="btn" onClick={() => set({ sel: M })}><Icon n="pick" s={15} />{t(['Hepsini seç', 'Select all'])}</button></div>}</div> })}
    <form className="ansf" onSubmit={e => { e.preventDefault(); put(v) }}><input value={v} maxLength={24} onChange={e => sv(e.target.value)} placeholder={t(T.length ? ['Başka bir grup adı', 'Another group name'] : ['Gruba ad ver, örnek: sol taraf', 'Name the group, for example: left side'])} aria-label={t(['Siper grubunun adı', 'Name of the group of cover points'])} /><button className="btn" disabled={!v.trim()}>{t(['Gruba al', 'Add'])}</button></form>
    {!T.length && !!old.length && <div className="btns">{old.slice(0, 6).map(g => <button key={g.tag} className="btn s" onClick={() => put(g.tag)}><Icon n="plus" s={13} />{g.tag}</button>)}</div>}
    <p className="tip">{t(['Bu adı üç yerde seçersin: kamyonda “İnince ne yapsınlar?”, Savunmada “Bizim askerler ne yapsın?”, Senaryoda “Siperlere geçsinler”.', 'You choose this name in three places: “What do they do after getting out?” of a truck, “What do our men do?” of a defence, and “Go to cover points” in the scenario.'])}</p></section>
}
/** in the list of everything on the map */
export function Groups() {
  const t = useT(), G = squads(useS(s => s.p)); if (!G.length) return null
  return <div className="og"><h4 className="gh">{t(['Gruplar', 'Groups'])}</h4>{G.map(g => <div key={g.tag} className="orow"><button className="oi" onClick={() => set({ sel: g.ids })}>{g.tag}<em>{t([`${g.men} kişi`, `${g.men} men`])}</em></button><button className="ib s" title={t(['Gruba görev ver', 'Give the group an order'])} onClick={() => orderSquad(g.tag)}><Icon n="story" s={15} /></button></div>)}</div>
}
/** the soldiers standing in a house, selected with one click */
export function HouseMen({ o }: { o: Obj }) {
  const t = useT(), p = useS(s => s.p), M = p.objs.filter(q => q.t === 'soldier' && !q.hidden && homeAt(p, q.p) === o.id), n = M.reduce((s, q) => s + (q.d.count ?? 1), 0); if (!n) return null
  return <section><h3>{t(['İçindeki askerler', 'Soldiers inside'])}</h3><button className="btn" onClick={() => set({ sel: M.map(q => q.id) })}><Icon n="group" s={15} />{t([`İçindeki ${n} askeri seç`, `Select the ${n} men inside`])}</button><p className="tip">{t(['Seçince sağda “Grup” kutusuna ad ver, sonra hepsine birden görev ver.', 'Then name them under “Group” and give them all one order.'])}</p></section>
}
