/** A new mission: empty ground, or one of the ready maps to start from. */
import React, { useMemo, useState } from 'react'
import { firstProject } from '../core/defaults.ts'
import { planSvg } from '../core/mapplan.ts'
import { READYMAPS } from '../core/readymaps.ts'
import type { ReadyMap, Side } from '../core/readymaps.ts'
import type { L as LL } from '../core/schema.ts'
import { Icon } from './icons.tsx'
import { load, set, useT } from './store.ts'

const SIDES: [Side, LL][] = [['us', ['Amerikan', 'American']], ['uk', ['İngiliz', 'British']], ['ru', ['Sovyet', 'Soviet']]]
/** drawn once: the sheet of a map never changes while the program runs */
const drawn = new Map<string, string>()
const sheet = (m: ReadyMap) => drawn.get(m.id) ?? drawn.set(m.id, 'data:image/svg+xml,' + encodeURIComponent(planSvg(m.make(false)))).get(m.id)!
function Plan({ m }: { m: ReadyMap }) { const src = useMemo(() => sheet(m), [m]); return <img src={src} alt="" draggable={false} /> }

export function Fresh() {
  const t = useT(), [side, ss] = useState<Side>('us'), [on, so] = useState(''), m = READYMAPS.find(q => q.id === on), L = READYMAPS.filter(q => q.side === side)
  const go = (id: string) => { const r = READYMAPS.find(q => q.id === id); load(r ? r.make(t(['tr', 'en']) === 'en').p : firstProject(t(['Yeni görev', 'New mission']))); set({ modal: '', tab: r ? 'soldier' : 'build', dirty: !!r }); if (r) setTimeout(() => (window as any).feScene?.fitAll?.(), 500) }
  const card = (q: ReadyMap) => <button key={q.id} className={on === q.id ? 'on' : ''} aria-pressed={on === q.id} onClick={() => so(q.id)} onDoubleClick={() => go(q.id)}><Plan m={q} /><b>{t(q.l)}</b></button>
  const group = (w: boolean, l: LL) => { const G = L.filter(q => !!q.winter === w); return G.length > 0 && <section><h3>{t(l)}</h3><div className={'freshs' + (G.length === 4 ? ' two' : '')}>{G.map(card)}</div></section> }
  return <div className="orig fresh"><div className="fpick">
    <button className={'fbare' + (on ? '' : ' on')} aria-pressed={!on} onClick={() => so('')} onDoubleClick={() => go('')}><Icon n="plus" s={24} /><b>{t(['Boş arazi', 'Empty ground'])}</b><small>{t(['Her şeyi kendin yaparsın', 'You make everything yourself'])}</small></button>
    <h3>{t(['Ya da hazır bir haritayla başla', 'Or start from a ready map'])}</h3>
    <div className="seg">{SIDES.map(x => <button key={x[0]} className={side === x[0] ? 'on' : ''} onClick={() => ss(x[0])}>{t(x[1])}</button>)}</div>
    <div className="fscroll">{group(false, ['Yaz', 'Summer'])}{group(true, ['Kış', 'Winter'])}</div></div>
    <div className="fshow">{m ? <Plan m={m} /> : <div className="fnone"><Icon n="plus" s={40} /></div>}<h2>{m ? t(m.l) : t(['Boş arazi', 'Empty ground'])}</h2><p>{m ? t(m.s) : t(['Dümdüz bir arazi ve üstünde oyuncu.', 'Level ground with the player on it.'])}</p>{m && <p className="dim">{t(['Yalnız harita: asker ve görev yok, onları sen koyarsın. Her evi, ağacı ve yolu değiştirebilirsin.', 'Only the map: no soldiers and no mission, those are up to you. Every house, tree and road can be changed.'])}</p>}
      <button className="btn go" autoFocus onClick={() => go(on)}><Icon n="map" s={17} />{m ? t(['Bu haritayla başla', 'Start with this map']) : t(['Boş araziyle başla', 'Start with empty ground'])}</button></div>
  </div>
}
