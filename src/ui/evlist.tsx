/** The list of events: categories that fold, and rows that are dragged into them. */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { EVENTS } from '../core/blocks.ts'
import { addCat, blocksOf, dropCat, moveBlock, moveCat, setCat } from '../core/evcats.ts'
import type { Block, EvCat } from '../core/evcats.ts'
import { KINDS } from '../core/schema.ts'
import type { Ev } from '../core/schema.ts'
import { Sentence, objName } from './fields.tsx'
import { Icon } from './icons.tsx'
import { hostText } from './ownset.tsx'
import { openScene, whenText } from './scenebar.tsx'
import { edit, get, set, useS, useT } from './store.ts'
import { useSlips, useTwins } from './twins.tsx'
import { WayCat } from './waypts.tsx'

type Drag = { k: 'ev' | 'cat'; id: string } | null
/** `add` opens the choice of a new event for a category */
export function EvList({ on, open, add, only }: { on: string; open: (id: string) => void; add: (cat: string) => void; /** just these, without categories */ only?: Set<string> | null }) {
  const t = useT(), p = useS(s => s.p), twin = useTwins(), slip = useSlips(), B = useMemo(() => blocksOf(p), [p]), C = p.evcats ?? [], [drag, sd] = useState<Drag>(null), [over, so] = useState(''), [name, sn] = useState(''), box = useRef<HTMLDivElement>(null)
  useEffect(() => { box.current?.querySelector('.evi.on')?.scrollIntoView({ block: 'nearest' }) }, [on])
  const end = () => { sd(null); so('') }, hold = (d: Drag) => ({ draggable: true, onDragStart: (e: DragEvent) => { e.stopPropagation(); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', d!.id); setTimeout(() => sd(d)) }, onDragEnd: end })
  /** a place where something can be dropped; `mark` says which one is lit */
  const drop = (mark: string, takes: 'ev' | 'any', f: (d: NonNullable<Drag>) => void) => ({ onDragOver: (e: DragEvent) => { if (!drag || takes === 'ev' && drag.k !== 'ev') return; e.preventDefault(); e.stopPropagation(); if (over !== mark) so(mark) }, onDrop: (e: DragEvent) => { if (!drag || takes === 'ev' && drag.k !== 'ev') return; e.preventDefault(); e.stopPropagation(); f(drag); end() } })
  const make = () => { let id = ''; edit(q => { const [n, i] = addCat(q, t(['Yeni kategori', 'New category'])); id = i; return n }); sn(id) }
  const under = (q: Ev) => q.scene ? whenText(p.scenes?.find(s => s.id === q.scene)?.when ?? { t: '', a: {} }, t) || t(['Sahneden önce', 'Before the scene']) : q.host ? (h => h && t([`${h.n}. ${h.when[0]}`, `${h.n}. ${h.when[1]}`]))(hostText(p, q)) : <Sentence b={EVENTS[q.on.t]} a={q.on.a} />
  const block = (b: Block) => <div key={b.key} className={'evb' + (drag?.id === b.key ? ' held' : '') + (over === 'b' + b.key && drag?.id !== b.key ? ' over' : '')} {...hold({ k: 'ev', id: b.key })} {...drop('b' + b.key, 'ev', d => edit(q => moveBlock(q, d.id, b.cat, b.key)))}>
    {b.o && <button className="evo" onClick={() => set({ view: 'map', sel: [b.o!.id] })} title={t(['Haritada göster', 'Show on the map'])}><Icon n={KINDS[b.o.t].icon} s={15} /><b>{objName(b.o)}</b></button>}
    {b.rows.map(({ e: q, d }) => <button key={q.id} style={d ? { marginLeft: Math.min(d, 5) * 16, width: `calc(100% - ${Math.min(d, 5) * 16}px)` } : undefined} className={'evi' + (d ? ' kid' : '') + (on === q.id ? ' on' : '') + (q.enabled ? '' : ' off')} onClick={() => open(q.id)}><b>{q.name || t(EVENTS[q.on.t].l)}</b><small>{under(q)}</small>{twin.some(w => w.at.some(s => s.ev === q.id)) && <span className="twb" title={t(['Burada bir iş iki kere yaptırılıyor', 'Something here is done twice'])}><Icon n="warn" s={15} /></span>}{slip.some(s => s.ev === q.id && s.k !== 'ring' && s.k !== 'crowd') && !twin.some(w => w.at.some(s => s.ev === q.id)) && <span className="twb" title={t(['Düşündüğün gibi çalışmayabilir. Aç, tek tıkla düzelt', 'It may not work as you think. Open it and fix it with one click'])}><Icon n="warn" s={15} /></span>}<em>{q.acts.length}</em></button>)}</div>
  const cat = (c: EvCat) => { const L = B.filter(b => b.cat === c.id), n = L.reduce((s, b) => s + b.rows.length, 0), here = c.shut && L.some(b => b.rows.some(r => r.e.id === on)), into = drop('c' + c.id, 'any', d => edit(q => d.k === 'cat' ? moveCat(q, d.id, c.id) : moveBlock(q, d.id, c.id)))
    return <section key={c.id} className={'evc' + (c.shut ? ' shut' : '') + (over === 'c' + c.id ? ' over' : '') + (drag?.id === c.id ? ' held' : '')} {...into}>
      <header {...(name === c.id ? {} : hold({ k: 'cat', id: c.id }))}>{name === c.id ? <input autoFocus defaultValue={c.name} maxLength={40} aria-label={t(['Kategorinin adı', 'Name of the category'])} onFocus={e => e.target.select()} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') { e.stopPropagation(); e.currentTarget.value = c.name; e.currentTarget.blur() } }} onBlur={e => { const v = e.target.value.trim(); if (v && v !== c.name) edit(q => setCat(q, c.id, { name: v })); sn('') }} />
        : <button className={'ct' + (here ? ' here' : '')} aria-expanded={!c.shut} onClick={() => edit(q => setCat(q, c.id, { shut: !c.shut }), 'shut' + c.id)} onDoubleClick={() => sn(c.id)}><Icon n={c.shut ? 'folder' : 'open'} s={16} /><b>{c.name}</b><em>{n}</em></button>}
        <button className="ib s" title={t(['Bu kategoriye olay ekle', 'Add an event to this category'])} onClick={() => add(c.id)}><Icon n="plus" s={14} /></button><button className="ib s" title={t(['Adını değiştir', 'Rename'])} onClick={() => sn(c.id)}><Icon n="pen" s={14} /></button><button className="ib s bad" title={t(['Kategoriyi kaldır, olaylar silinmez', 'Remove the category; the events stay'])} onClick={() => edit(q => dropCat(q, c.id))}><Icon n="x" s={14} /></button></header>
      {!c.shut && (L.length ? L.map(block) : <p className="evdrop">{t(['Olayları buraya sürükle', 'Drag events here'])}</p>)}</section> }
  if (only) { const L = p.events.filter(q => only.has(q.id)); return <div className="scroll evlist" ref={box}>{L.map(q => <button key={q.id} className={'evi' + (on === q.id ? ' on' : '') + (q.enabled ? '' : ' off')} onClick={() => open(q.id)}><b>{q.name || t(EVENTS[q.on.t].l)}</b><small>{under(q)}</small></button>)}{!L.length && <div className="empty"><Icon n="search" s={30} /><p>{t(['Buna uyan olay yok.', 'No event fits.'])}</p></div>}</div> }
  const rest = B.filter(b => !b.cat)
  return <div className={'scroll evlist' + (drag ? ' drags' : '')} ref={box}>{C.map(cat)}
    {C.length > 0 ? <section className={'evc none' + (over === 'c' ? ' over' : '')} {...drop('c', 'any', d => edit(q => d.k === 'cat' ? moveCat(q, d.id, '') : moveBlock(q, d.id, '')))}><header><span className="ct"><b>{t(['Kategorisiz', 'No category'])}</b><em>{rest.reduce((s, b) => s + b.rows.length, 0)}</em></span></header>{rest.length ? rest.map(block) : drag && <p className="evdrop">{t(['Kategoriden çıkarmak için buraya bırak', 'Drop here to take it out of its category'])}</p>}</section> : rest.map(block)}
    <WayCat on={on} open={open} />
    {p.events.length > 0 && <button className="addact catnew" onClick={make}><Icon n="folder" s={16} />{t(['Kategori ekle', 'Add a category'])}</button>}
    {!p.events.length && <div className="empty"><Icon n="story" s={34} /><p>{t(['Senaryo, “şu olunca şunları yap” kutularından oluşur. İlkini ekle ya da hazır bir sahneyle başla.', 'A scenario is made of “when this happens, do that” boxes. Add the first one or start from a ready scene.'])}</p><button className="btn" onClick={() => { set({ view: 'map' }); openScene() }}><Icon n="clap" s={17} />{t(['Haritada sahne kur', 'Make a scene on the map'])}</button></div>}</div>
}
/** the same without dragging, in the settings of an event */
export function CatPick({ e }: { e: Ev }) { const t = useT(), p = useS(s => s.p), b = useMemo(() => blocksOf(p).find(q => q.rows.some(r => r.e.id === e.id)), [p, e.id]); return !p.evcats?.length || !b ? null : <label className="catpick"><Icon n="folder" s={15} /><span>{t(['Kategori', 'Category'])}</span><select value={b.cat} onChange={x => edit(q => moveBlock(q, b.key, x.target.value))}><option value="">{t(['Yok', 'None'])}</option>{p.evcats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label> }
/** a new event goes where the player pressed the plus */
export const fileNew = (id: string, cat: string) => { if (cat && get().p.evcats?.some(c => c.id === cat)) edit(q => moveBlock(setCat(q, cat, { shut: false }), id, cat)) }
