/** Sentences that are filled in where they stand: every coloured word is a button that opens just its own question. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Block } from '../core/blocks.ts'
import { KINDS, defaults } from '../core/schema.ts'
import type { Ev, Field } from '../core/schema.ts'
import { fillGap, gapsOf } from '../core/wishes.ts'
import type { Gap } from '../core/wishes.ts'
import { FieldRow, fmt } from './fields.tsx'
import { Icon } from './icons.tsx'
import { edit, get, set, setEv, useS, useT } from './store.ts'

/** a small window at a button; it closes with Esc, Enter or a click elsewhere */
/** a label without what it adds in brackets */
const short = (s: string) => s.replace(/\s*\([^)]*\)\s*$/, '')
export function Bub({ at, close, children, w = 340 }: { at: HTMLElement; close: () => void; children: ReactNode; w?: number }) {
  const box = useRef<HTMLDivElement>(null), [p, sp] = useState({ x: -999, y: 0 }), end = useRef(close); end.current = close
  useLayoutEffect(() => { const f = () => { const a = at.getBoundingClientRect(), b = box.current!.getBoundingClientRect(), y = a.bottom + 6 + b.height > innerHeight - 8 ? Math.max(8, a.top - b.height - 6) : a.bottom + 6; sp({ x: Math.max(8, Math.min(a.left, innerWidth - b.width - 8)), y }) }; f(); const o = new ResizeObserver(f); o.observe(box.current!); return () => o.disconnect() }, [at])
  /** a window opened from here lies over it and does not close it */
  const over = (t: Element) => { const s = t.closest('.shade'); return !!s && !s.contains(at) }
  useEffect(() => { box.current?.querySelector<HTMLElement>('input,textarea,select,button')?.focus()
    const down = (e: Event) => { const t = e.target as Element; if (!box.current?.contains(t) && !at.contains(t) && !over(t)) end.current() }, key = (e: KeyboardEvent) => { if (e.key === 'Escape' && ![...document.querySelectorAll('.shade')].some(over)) { e.stopPropagation(); end.current(); at.focus() } }
    addEventListener('pointerdown', down, true); addEventListener('keydown', key, true); return () => { removeEventListener('pointerdown', down, true); removeEventListener('keydown', key, true) } }, [at])
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation()
  return createPortal(<div ref={box} className="bub" style={{ left: p.x, top: p.y, width: w, ...(at.closest('.shade') ? { zIndex: 600 } : {}) }} role="dialog" onClick={stop} onPointerDown={stop} onDragStart={stop} onKeyDown={e => { if (!e.ctrlKey) e.stopPropagation(); if (e.key === 'Enter' && (e.target as Element).tagName === 'INPUT') { close(); at.focus() } }}>{children}</div>, document.body)
}
/** one answer inside a sentence */
export function Chip({ f, a, on, txt }: { f: Field; a: Record<string, any>; on: (c: Record<string, any>, k?: string) => void; txt?: ReactNode }) {
  const t = useT(), [at, sat] = useState<HTMLElement | null>(null), v = a[f.k] ?? f.def, none = v === '' && !f.opt && f.f === 'ref', two = f.f === 'bool', pick = f.f === 'sel' && f.opts!.length < 9
  const say = txt ?? (none ? short(t(f.l)) + '?' : f.f === 'sel' ? t(f.opts!.find(o => o[0] === String(v))?.[1]).replace(/^./, c => c.toLocaleLowerCase(t(['tr', 'en']))) : fmt(f, v, a))
  return <><button className={'chipv' + (none ? ' none' : '')} title={t(two ? ['Değiştirmek için tıkla', 'Click to change'] : f.l)} aria-haspopup={two ? undefined : 'dialog'} onClick={e => { e.stopPropagation(); if (two) on({ [f.k]: !v }); else sat(at ? null : e.currentTarget) }}>{say}</button>
    {at && <Bub at={at} close={() => sat(null)}>{pick ? <><b className="bubt">{t(f.l)}</b><div className="bubl">{f.opts!.map(o => <button key={o[0]} className={o[0] === String(v) ? 'on' : ''} onClick={() => { on({ [f.k]: o[0] }); sat(null) }}>{t(o[1])}</button>)}</div>{f.help && <p className="tip">{t(f.help)}</p>}</> : <FieldRow f={f} v={v} all={a} on={(x, k) => { on({ [f.k]: x }, k); if (f.f === 'ref') sat(null) }} put={c => on(c, 'hp')} />}</Bub>}</>
}
const KEY = /(\{\w+\})/
/** the fields a sentence already asks for */
export function saidIn(b: Block, a: Record<string, any>): Set<string> { const d = { ...defaults(b.f), ...a }; return new Set([...(b.say?.(d) ?? b.s)[0].matchAll(/\{(\w+)\}/g)].map(m => m[1]).filter(k => b.f.some(f => f.k === k && f.f !== 'conds' && !f.form && (!f.show || f.show(d))))) }
export function Say({ b, a, on }: { b: Block; a: Record<string, any>; on: (c: Record<string, any>, k?: string) => void }) {
  useS(s => s.p); const t = useT(), d = { ...defaults(b.f), ...a }
  return <>{t(b.say?.(d) ?? b.s).split(KEY).map((q, i) => { const f = q[0] === '{' && b.f.find(x => x.k === q.slice(1, -1)); return f && f.f === 'conds' ? <span key={i} className="condt">{fmt(f, d[f.k], d)}</span> : f ? <Chip key={i} f={f} a={d} on={on} /> : <span key={i}>{q}</span> })}</>
}
/** when the event runs: how long it waits and how often */
export function Beat({ e }: { e: Ev }) {
  const t = useT(), F: Field = { k: 'delay', l: ['Kaç saniye sonra', 'How many seconds later'], f: 'num', def: 0, min: 0, max: 3600, unit: 'sn' }
  return <span className="beat"><Chip f={F} a={{ delay: e.delay }} on={(c, k) => setEv(e.id, c, k)} txt={e.delay ? t([`${e.delay} sn sonra`, `${e.delay} s later`]) : t(['hemen', 'at once'])} /><Chip f={{ k: 'repeat', l: ['Kaç kez', 'How often'], f: 'bool', def: false }} a={{ repeat: !!e.repeat }} on={c => setEv(e.id, c)} txt={t(e.repeat ? ['her seferinde', 'every time'] : ['bir kez', 'once'])} /></span>
}
/** which kinds can be clicked on the map for a question */
export const mapKinds = (to: string[]) => to.flatMap(x => x === 'thing' ? ['prop', 'block', 'part', 'fx', 'noise'] : x === 'struct' ? ['house', 'building', 'wall'] : x === 'home' ? ['house', 'building'] : x === 'door' ? ['house', 'building', 'part', 'door', 'gate'] : x === 'win' ? ['house', 'building', 'window'] : x === 'gun' ? ['item', 'prop'] : [x])
const onMap = (g: Gap) => mapKinds(g.f.to ?? []).some(k => KINDS[k]) && !g.f.to!.some(x => x === 'door' || x === 'win')
/** asks for one open place after the other on the map, then goes back to where the author was */
export function fillOnMap(id: string) {
  const s = get(), back = { view: s.view, sel: s.sel }, e0 = s.p.events.find(q => q.id === id), all = e0 ? gapsOf(e0).filter(onMap).length : 0; let n = 0; const next = () => { const e = get().p.events.find(q => q.id === id), g = e && gapsOf(e).find(onMap); if (!g) return set(back)
    set({ view: 'map', tool: { k: 'pick', to: mapKinds(g.f.to!), q: g.f.l, nth: all > 1 ? [++n, Math.max(all, n)] : undefined, done: v => { edit(p => ({ ...p, events: p.events.map(q => q.id === id ? fillGap(q, g, v) : q) })); next() } } }) }
  next()
}
/** says what is still missing and leads there */
export function Gaps({ e }: { e: Ev }) {
  useS(s => s.p); const t = useT(), G = gapsOf(e); if (!G.length) return null
  const map = G.filter(onMap), rest = G.filter(g => !onMap(g))
  return <div className="gaps"><Icon n="warn" s={17} /><b>{t(G.length === 1 ? ['Bir yer seçilmedi', 'One thing is not chosen yet'] : [`${G.length} yer seçilmedi`, `${G.length} things are not chosen yet`])}</b><span>{G.map(g => short(t(g.f.l))).filter((x, i, l) => l.indexOf(x) === i).join(', ')}</span>
    {map.length > 0 && <button className="btn s go" onClick={() => fillOnMap(e.id)}><Icon n="pick" s={15} />{t(['Haritada göster', 'Show me on the map'])}</button>}{rest.map((g, i) => <Chip key={i} f={g.f} a={{ ...defaults(g.b.f), ...g.a }} on={c => edit(p => ({ ...p, events: p.events.map(q => q.id === e.id ? fillGap(q, g, c[g.f.k]) : q) }))} />)}</div>
}
