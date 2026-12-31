/** The scenario as a window over the map: events are read and changed while the place they happen at stays in sight. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { thingsOf } from '../core/evrefs.ts'
import type { Ev } from '../core/schema.ts'
import { Icon } from './icons.tsx'
import type { Scene } from './scene.ts'
import { Story } from './story.tsx'
import { get, set, useS, useT } from './store.ts'

interface Box { x: number; y: number; w: number; h: number; dock: boolean }
const KEY = 'fe_pane', MINW = 380, MINH = 260, SLIM = 720
const kept = (): Box => { try { return { x: 330, y: 70, w: 820, h: 460, dock: true, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch { return { x: 330, y: 70, w: 820, h: 460, dock: true } } }
export const togglePane = () => { const s = get(); set(s.pane && s.view === 'map' ? { pane: false } : { pane: true, view: 'map', tool: { k: 'select' } }) }
/** selects what the event is about and brings it into sight */
export function showThings(e: Ev) { const l = thingsOf(get().p, e); if (!l.length) return; set({ view: 'map', tool: { k: 'select' }, sel: l }); setTimeout(() => ((window as any).feScene as Scene | undefined)?.focus(l[0]), 60) }
export function PaneButton() {
  const t = useT(), on = useS(s => s.pane && s.view === 'map')
  return <button className={'paneb' + (on ? ' on' : '')} aria-pressed={on} title={t(['Senaryoyu haritanın üstünde panel olarak aç (F2)', 'Open the scenario as a panel over the map (F2)'])} onClick={togglePane}><Icon n="pane" s={18} /></button>
}
export function StoryPane() {
  const on = useS(s => s.pane), scn = useS(s => s.scn), shop = useS(s => s.shop), choosing = useS(s => s.tool.k !== 'select'); if (!on || shop) return null
  // while a place is being chosen on the map the window makes room
  return <Pane away={choosing || !!scn} />
}
function Pane({ away }: { away: boolean }) {
  const t = useT(), n = useS(s => s.p.events.length), box = useRef<HTMLElement>(null), list = useS(s => s.open && !s.pin ? 320 : 0), side = useS(s => s.sel.length ? 320 : 0), [b, sb] = useState(kept), [area0, sa] = useState({ w: 1280, h: 660, l: 0, r: 0 }), held = useRef<{ x: number; y: number; b: Box; k: string } | null>(null)
  useLayoutEffect(() => { const m = box.current?.parentElement; if (!m) return; const f = () => { const q = m.getBoundingClientRect(), v = m.querySelector('.mapwrap canvas')?.getBoundingClientRect(); sa({ w: q.width, h: q.height, l: v ? Math.max(0, v.left - q.left) : 0, r: v ? Math.max(0, q.right - v.right) : 0 }) }; f(); const o = new ResizeObserver(f); o.observe(m); const c = m.querySelector('.mapwrap canvas'); if (c) o.observe(c); return () => o.disconnect() }, [])
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(b)) }, [b])
  const area = { ...area0, l: area0.l + list, r: area0.r + side }
  const w = b.dock ? area.w - area.l - area.r : Math.min(Math.max(MINW, b.w), area.w), h = Math.min(Math.max(MINH, b.h), b.dock ? Math.max(MINH, area.h * .62) : area.h), x = b.dock ? area.l : Math.min(Math.max(0, b.x), area.w - w), y = b.dock ? area.h - h : Math.min(Math.max(0, b.y), area.h - h)
  const grab = (k: string) => ({ onPointerDown: (e: PointerEvent) => { if (e.button || (e.target as HTMLElement).closest('button')) return; (e.currentTarget as Element).setPointerCapture(e.pointerId); held.current = { x: e.clientX, y: e.clientY, b: { ...b, x, y, w: b.dock ? b.w : w, h }, k } },
    onPointerMove: (e: PointerEvent) => { const q = held.current; if (!q || q.k !== k) return; const dx = e.clientX - q.x, dy = e.clientY - q.y; if (k === 'move') { if (q.b.dock) { if (Math.hypot(dx, dy) < 14) return; const W = Math.min(q.b.w, area.w); held.current = { x: e.clientX, y: e.clientY, k, b: { ...q.b, dock: false, w: W, x: Math.max(0, x + Math.min(e.clientX - box.current!.getBoundingClientRect().left, W - 120) - Math.min(e.clientX - box.current!.getBoundingClientRect().left, W - 120)), y } }; sb(held.current.b); return } sb({ ...q.b, x: q.b.x + dx, y: q.b.y + dy }) } else if (k === 'top') sb({ ...q.b, h: Math.max(MINH, q.b.h - dy) }); else sb({ ...q.b, w: Math.max(MINW, q.b.w + dx), h: Math.max(MINH, q.b.h + dy) }) },
    onPointerUp: () => { const q = held.current; held.current = null; if (q?.k === 'move' && !b.dock && b.y + h > area.h + 60) sb({ ...b, dock: true }) } })
  return <section ref={box} tabIndex={-1} aria-label={t(['Senaryo paneli', 'Scenario panel'])} className={'spane' + (b.dock ? ' low' : '') + (away ? ' away' : '')} style={{ left: x, top: y, width: w, height: h }}
    // the button that was pressed may be gone: the keys still belong to the window and not to the map (Delete)
    onClick={() => setTimeout(() => { if (document.activeElement === document.body) box.current?.focus({ preventScroll: true }) }, 30)}
    onKeyDown={e => { if (!e.ctrlKey && !/^F\d/.test(e.key)) e.stopPropagation() }}>
    {b.dock && <i className="ptop" {...grab('top')} title={t(['Yüksekliğini değiştir', 'Change the height'])} />}
    <header {...grab('move')} onDoubleClick={() => sb({ ...b, x, y, dock: !b.dock })}><Icon n="story" s={17} /><b>{t(['Senaryo', 'Scenario'])}</b><em>{t([`${n} olay`, `${n} events`])}</em><span className="grow" />
      <button className="ib s" title={t(b.dock ? ['Serbest pencere yap', 'Make it a free window'] : ['Alta yerleştir', 'Dock at the bottom'])} onClick={() => sb({ ...b, dock: !b.dock })}><Icon n={b.dock ? 'copy' : 'pane'} s={15} /></button>
      <button className="ib s" title={t(['Tam sayfa aç', 'Open as a full page'])} onClick={() => set({ pane: false, view: 'story' })}><Icon n="zone" s={15} /></button>
      <button className="ib s" title={t(['Paneli kapat (F2)', 'Close the panel (F2)'])} onClick={() => set({ pane: false })}><Icon n="x" s={15} /></button></header>
    <div className="pbody"><Story pane={w < SLIM ? 'slim' : 'wide'} /></div>{!b.dock && <i className="pcorner" {...grab('size')} />}</section>
}
