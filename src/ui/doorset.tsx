/** Doors one by one: does it open, does it break; empty doorways can get a door. */
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { LIDS } from '../core/hatch.ts'
import { breaks, freshKind, keptShut, kindFor, kindName, listDoors, opens, putDoor, putKeep, putUp, putWay } from '../core/doors.ts'
import type { DoorInfo } from '../core/doors.ts'
import type { Way } from '../core/doorside.ts'
import { DKEEP, DWAY, DWAY2 } from '../core/schema.ts'
import type { Obj } from '../core/schema.ts'
import { getBuilding } from './assets3d.ts'
import { Icon } from './icons.tsx'
import { Choice, objName } from './fields.tsx'
import { edit, get, useS, useT } from './store.ts'

const scene = () => (window as any).feScene, change = (id: string, key: string, kind: string) => edit(p => putDoor(p, id, key, kind))
/** how many doors a building of the game has */
function useCount(o?: Obj) { const [n, sn] = useState(0); useEffect(() => { let on = true; if (o?.t === 'building') getBuilding(o.d.b).then(b => { if (on) sn(b?.doors ?? 0) }); return () => { on = false } }, [o?.d.b, o?.t]); return n }
/** the two switches of a door */
function Two({ id, d }: { id: string; d: DoorInfo }) {
  const t = useT(), o = useS(s => s.p.objs).find(q => q.id === id), a = opens(d.kind), b = breaks(d.kind), T = (on: boolean, l: [string, string], go: () => void) => <Choice f={{ l: l }} v={on} on={go} />
  if (d.lid) return <label className="f"><select value={d.lid} onChange={e => change(id, d.key, e.target.value)}>{LIDS.map(q => <option key={q[0]} value={q[0]}>{t(q[1])}</option>)}</select></label>
  return <div className="two">{!['bomb', 'blocked'].includes(d.kind) && T(!!d.up, ['Kapı oyun başında açık dursun', 'The door stands open at the start'], () => edit(p => putUp(p, id, d.key, !d.up)))}{!['bomb', 'blocked'].includes(d.kind) && (d.up || a) && <label className="f"><span>{t(DWAY.l)}</span><select value={d.way ?? ''} title={t(DWAY.help!)} onChange={e => edit(p => putWay(p, id, d.key, e.target.value as Way))}>{(d.outer ? DWAY : DWAY2).opts!.map(q => <option key={q[0]} value={q[0]}>{t(q[1])}</option>)}</select></label>}{T(a, ['Açılsın', 'Opens'], () => change(id, d.key, kindFor(!a, b)))}{T(b, ['Kırılsın', 'Breaks'], () => change(id, d.key, kindFor(a, !b)))}{d.kind === 'locked' && o && ['house', 'building'].includes(o.t) && <Choice f={DKEEP} v={keptShut(o, d.key)} on={() => edit(p => putKeep(p, id, d.key, !keptShut(o, d.key)))} />}{['kick', 'bomb', 'blocked'].includes(d.kind) && <small>{t(kindName(d.kind))}</small>}</div>
}
/** in the panel of a building: every door, and every doorway that has none */
export function DoorList({ o, more }: { o: Obj; more?: (key: string) => ReactNode }) {
  const t = useT(), n = useCount(o), L = listDoors(o, n), [op, so] = useState(''); useEffect(() => () => scene()?.showDoor('', ''), []); if (!L.length) return null
  return <section><h3>{t(['Kapılar', 'Doors'])}</h3><p className="tip">{t(['Üstüne gelince haritada parlar. Kapalı ve kırılmaz kapıyı yalnız senaryo açar ya da kırar.', 'Point at one and it shines on the map. A door that neither opens nor breaks is left to the scenario.'])}</p>
    {L.map(d => <div key={d.key} className={'drow' + (d.gap ? ' gap' : '')} onMouseEnter={() => scene()?.showDoor(o.id, d.key)} onMouseLeave={() => scene()?.showDoor('', '')}><header><Icon n="door" s={16} /><b>{t(d.l)}</b>{d.gap ? <button className="btn s" onClick={() => change(o.id, d.key, freshKind(o))}><Icon n="plus" s={14} />{t(['Kapı ekle', 'Add a door'])}</button> : <>{more && <button className="ib" title={t(['Bütün kapı ayarları', 'All door settings'])} aria-expanded={op === d.key} onClick={() => so(op === d.key ? '-' : d.key)}><Icon n={op === d.key ? 'up' : 'down'} s={15} /></button>}{o.t !== 'door' && o.t !== 'gate' && !d.lid && <button className="ib bad" title={t(['Kapıyı kaldır, boşluk kalsın', 'Take the door out, leave the doorway'])} onClick={() => change(o.id, d.key, 'none')}><Icon n="x" s={15} /></button>}</>}</header>{!d.gap && <Two id={o.id} d={d} />}{!d.gap && more && op === d.key && more(d.key)}</div>)}</section>
}
/** right click on a door */
export function DoorMenu({ id, dkey, close }: { id: string; dkey: string; close: () => void }) {
  const t = useT(), o = useS(s => s.p.objs).find(q => q.id === id), n = useCount(o); if (!o || !dkey && o.t !== 'door' && o.t !== 'gate') return null; const key = dkey.replace(/[lr]$/, ''), d = listDoors(o, n).find(q => q.key === key); if (!d) return null
  return <div className="here"><h4>{t(d.l)}</h4>{d.gap ? <button onClick={() => { change(id, key, freshKind(o)); close() }}><Icon n="plus" s={17} /><span>{t(['Buraya kapı ekle', 'Add a door here'])}</span></button> : <><Two id={id} d={d} />{o.t !== 'door' && o.t !== 'gate' && !d.lid && <button onClick={() => { change(id, key, 'none'); close() }}><Icon n="x" s={17} /><span>{t(['Kapıyı kaldır', 'Take the door out'])}</span></button>}</>}<hr /></div>
}
/** both leaves of a double door are one door */
const bareKey = (p: { objs: Obj[] }, d: { id: string; key: string }) => p.objs.find(o => o.id === d.id)?.t === 'house' ? d.key.replace(/[lr]$/, '') : d.key
/** while a scene asks for a door: the doors near the middle of the view by name */
export function DoorPick() {
  const t = useT(), p = useS(s => s.p), [L, sl] = useState<{ id: string; key: string; gap: boolean }[]>([])
  useEffect(() => { const f = () => { const s = scene(); if (!s) return; const seen = new Set<string>(), D = [...s.doorL].sort((a: any, b: any) => a.p.distanceTo(s.tgt) - b.p.distanceTo(s.tgt)), H = [...new Set(D.map((d: any) => d.id))].slice(0, 3); sl(D.filter((d: any) => H.includes(d.id) && !seen.has(d.id + ':' + bareKey(p, d)) && seen.add(d.id + ':' + bareKey(p, d))).slice(0, 18).map((d: any) => ({ id: d.id, key: d.key, gap: d.gap }))) }; f(); const k = setInterval(f, 700); return () => { clearInterval(k); scene()?.showDoor('', '') } }, [])
  const take = (d: { id: string; key: string }) => { const tl = get().tool; if (tl.k !== 'ask') return; scene().fillGap(d.id, d.key); tl.done({ id: d.id, key: bareKey(p, d) }) }, H = [...new Set(L.map(d => d.id))]
  return <div className="dpick">{!L.length && <p className="dim">{t(['Haritada kapı yok. Yapı › Duvar, blok içinden kapı ekleyebilirsin.', 'There is no door on the map. Add one from Build › Walls, blocks.'])}</p>}{H.map(h => { const o = p.objs.find(q => q.id === h); if (!o) return null; const N = listDoors(o, 99); return <div key={h}><b>{objName(o)}</b>{L.filter(d => d.id === h).map(d => { const l = N.find(q => q.key === d.key.replace(/[lr]$/, ''))?.l ?? ['Kapı', 'Door']; return <button key={d.key} className={'btn' + (d.gap ? ' gap' : '')} onMouseEnter={() => scene().showDoor(d.id, d.key.replace(/[lr]$/, ''), false)} onMouseLeave={() => scene().showDoor('', '')} onClick={() => take(d)}><Icon n={d.gap ? 'plus' : 'door'} s={15} />{t(l as [string, string])}</button> })}</div> })}</div>
}
