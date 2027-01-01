/** One search for everything: things on the map, everything that can be placed, scenario cards and places in the program. */
import { useMine } from './house.tsx'
import { useMemo, useRef, useState } from 'react'
import { PRESET_HOUSES } from '../core/presets.ts'
import { KINDS, LINES, VEH } from '../core/schema.ts'
import { modelName } from '../core/names.ts'
import { SHELLS, SPEEDS, BARLINES, MINES, obstacleOf } from '../core/obstacles.ts'
import type { L } from '../core/schema.ts'
import { SCN } from '../core/scenes.ts'
import { Modal } from './fields.tsx'
import { Icon } from './icons.tsx'
import { get, set, useS, useT } from './store.ts'
import { plain, seek, seekOf } from '../core/seek.ts'
import { ACTS, EVENTS } from '../core/blocks.ts'
export { plain }
interface Row { l: string; g: L; icon: string; s: string; go: () => void }
/** opens the window for a new event with the card in it */
const wiz = (w: { on?: string; act?: string }) => { const s = get(); set({ modal: '', wiz: w, tool: { k: 'select' }, ...(s.pane && s.view === 'map' ? {} : { view: 'story' as const }) }) }
export function Find() {
  const t = useT(), p = useS(s => s.p), ix = useS(s => s.ix), [q, sq] = useState(''), [at, sat] = useState(0), box = useRef<HTMLDivElement>(null)
  const mine = useMine(), rows = useMemo(() => {
    const o: Row[] = [], add = (l: string, g: L, icon: string, go: () => void, more = '') => o.push({ l, g, icon, go, s: plain(l + ' ' + more) }), place = (k: string, d: any, tab: string, name = '') => () => set({ modal: '', view: 'map', tab: tab as any, sel: [], tool: { k: 'place', t: k, d, name } }), on: L = ['Haritada', 'On the map'], put: L = ['Yerleştir', 'Place']
    for (const x of p.objs) add(x.name || t(KINDS[x.t].l) + ' ' + x.id.replace(/\D/g, ''), on, KINDS[x.t].icon, () => { set({ modal: '', view: 'map', tool: { k: 'select' }, sel: [x.id] }); setTimeout(() => (window as any).feScene?.focus(x.id), 80) }, [t(KINDS[x.t].l), x.d.group, x.d.model, x.d.ai].join(' '))
    for (const e of p.events) add(e.name || e.id, ['Senaryo', 'Scenario'], 'story', () => set({ modal: '', view: 'story', ev: e.id }))
    add(t(['Ev yap', 'Make a house']), put, 'pen', () => set({ modal: '', view: 'map', open: true, tab: 'home', sel: [], tool: { k: 'select' } }), 'ev atölyesi iç duvar oda çatı eşya benim evlerim house workshop inner wall room my houses')
    for (const h of mine) add(h.name, put, 'house', place('house', { ...h.d, kept: h.id }, 'home', h.name), 'benim evim bina my house building')
    for (const h of PRESET_HOUSES) add(t(h.l), put, 'house', place('house', h.d, 'build', t(h.l)), h.l.join(' ') + ' bina building')
    for (const [k, v] of Object.entries(VEH)) add(t(v.l), put, KINDS.vehicle.icon, place('vehicle', { veh: k }, 'vehicle'), v.l.join(' ') + ' ' + k)
    for (const s of SCN) add(t(s.l), put, KINDS.live.icon, place('live', { scn: s.id }, 'soldier'), s.l.join(' ') + ' sahne scene')
    for (const a of ix?.ai ?? []) add(t(a.name), put, KINDS.soldier.icon, place('soldier', { ai: a.id }, 'soldier'), a.id)
    add(t(['Kırık yer çiz', 'Draw a broken place']), put, 'breach', () => set({ modal: '', view: 'map', tab: 'build', sel: [], tool: { k: 'breach', shape: 'pen', w: 112, h: 96, pre: true } }), 'kırık delik yıkık duvar hasar broken hole damaged wall')
    add(t(['Kırık tahtalı duvar', 'Torn wall with its wooden frame']), put, 'frame', () => set({ modal: '', view: 'map', tab: 'build', sel: [], tool: { k: 'breach', shape: 'pen', w: 112, h: 96, pre: true, stud: 'close' } }), 'kırık delik dikme tahta iskelet sıva normandiya carride studs broken planks')
    for (const [k, K] of Object.entries(KINDS)) if (!['part', 'cut', 'player', 'building', 'house', 'soldier', 'vehicle', 'live', 'prop'].includes(k)) add(t(K.l), put, K.icon, K.poly ? () => set({ modal: '', view: 'map', tab: K.tool as any, sel: [], tool: { k: 'line', t: k, d: {}, pts: [] } }) : k === 'brk' ? () => set({ modal: '', view: 'map', tab: 'build', sel: [], tool: { k: 'breach', shape: 'pen', w: 112, h: 96 } }) : place(k, {}, K.tool), K.l.join(' ') + ' ' + t(K.desc))
    for (const m of ix?.models ?? []) if (m.cat !== 'hidden') { const o = obstacleOf(m.n), l = modelName(m.n); add(t(l), ['Eşya', 'Object'], 'prop', place('prop', { model: m.n, ...(o?.z ? { z: o.z } : {}) }, 'prop'), m.n + ' ' + l.join(' ') + (o ? ' ' + o.l.join(' ') + ' ' + o.more : '')) }
    for (const k of BARLINES) add(t(LINES[k].l), put, 'cover', () => set({ modal: '', view: 'map', tab: 'prop', sel: [], tool: { k: 'line', t: 'wall', d: { line: k }, pts: [] } }), LINES[k].l.join(' ') + ' barikat engel barricade obstacle')
    add(t(SPEEDS.l), put, 'vehicle', place('zone', SPEEDS.d, 'zone', t(SPEEDS.l)), SPEEDS.l.join(' ') + ' hız yavaşlat hızlandır speed slow')
    add(t(SHELLS.l), put, 'fx', place('zone', SHELLS.d, 'zone', t(SHELLS.l)), SHELLS.l.join(' ') + ' havan mortar bombardıman topçu')
    add(t(MINES.l), put, 'zone', place('zone', MINES.d, 'zone', t(MINES.l)), MINES.l.join(' ') + ' mayın bölgesi mines')
    for (const [l, k] of [[['Görev ayarları, silahlar, ışık ve hava', 'Mission, weapons, light and weather'], 'mission'], [['Konuşmalar', 'Dialogue'], 'talk'], [['Fikirler, görev planı ve harita tasarımı dersleri', 'Ideas, mission plan and lessons in map design'], 'ideas'], [['Senaryo ve hazır sahneler', 'Scenario and ready scenes'], 'story']] as [L, any][]) add(t(l), ['Bölüm', 'Page'], k, () => set({ modal: '', view: k }))
    add(t(['Dostlar pusulada görünsün / görünmesin', 'Friends on the compass: shown or hidden']), ['Bölüm', 'Page'], 'mission', () => { set({ modal: '', view: 'mission' }); setTimeout(() => document.querySelector('.compset')?.scrollIntoView({ block: 'center' }), 80) }, 'pusula harita dost asker gizle radar compass hide friends'); add(t(['Yardım ve kısayollar', 'Help and shortcuts']), ['Bölüm', 'Page'], 'help', () => set({ modal: 'help' })); add(t(['Ayarlar', 'Settings']), ['Bölüm', 'Page'], 'settings', () => set({ modal: 'settings' })); return o
  }, [p, ix, mine])
  const W = plain(q).split(/\s+/).filter(Boolean), cards = useMemo<Row[]>(() => q.trim().length < 3 ? [] : [...seek(Object.entries(EVENTS), q, ([k, b]) => seekOf(k, b)).slice(0, 6).map(([k, b]): Row => ({ l: t(b.l), g: ['Olay ekle', 'Add an event'], icon: 'time', s: '', go: () => wiz({ on: k }) })), ...seek(Object.entries(ACTS), q, ([k, b]) => seekOf(k, b)).slice(0, 10).map(([k, b]): Row => ({ l: t(b.l), g: ['Senaryoya ekle', 'Add to the scenario'], icon: 'story', s: '', go: () => wiz({ act: k }) }))], [q, t]), hit = W.length ? [...rows.filter(r => W.every(w => r.s.includes(w))).slice(0, 60), ...cards] : rows.slice(0, 12), i = Math.min(at, hit.length - 1)
  return <Modal title={t(['Ara', 'Search'])} onClose={() => set({ modal: '' })}><input autoFocus className="findq" value={q} placeholder={t(['Bina, asker, araç, eşya, sahne, haritadaki bir şey…', 'Building, soldier, vehicle, object, scene, anything on the map…'])} onChange={e => { sq(e.target.value); sat(0) }} onKeyDown={e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = Math.max(0, Math.min(hit.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))); sat(n); box.current?.children[n]?.scrollIntoView({ block: 'nearest' }) } else if (e.key === 'Enter') hit[i]?.go() }} />
    <div className="findl" ref={box}>{hit.map((r, k) => <button key={k} className={k === i ? 'on' : ''} onMouseEnter={() => sat(k)} onClick={r.go}><Icon n={r.icon} s={17} /><span>{r.l}</span><small>{t(r.g)}</small></button>)}{!hit.length && <p className="dim">{t(['Bulunamadı. Daha kısa bir sözcük dene.', 'Nothing found. Try a shorter word.'])}</p>}</div></Modal>
}
