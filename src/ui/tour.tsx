/** First steps: the program shows how to make, light and build a small mission. */
import { useEffect, useState } from 'react'
import { firstProject } from '../core/defaults.ts'
import type { L } from '../core/schema.ts'
import { Icon } from './icons.tsx'
import { get, load, quick, set, useS, useT } from './store.ts'
/** the five tasks: every line is ticked when it has been done */
interface Do { l: L; ok: () => boolean; /** the button to press next */ mark?: () => Element | null | undefined }
interface Task { t: L; go?: () => void; do: Do[]; end: L }
const P = () => get().p, sc = () => (window as any).feScene, houses = () => P().objs.filter(o => ['house', 'building'].includes(o.t)), men = () => P().objs.filter(o => o.t === 'soldier')
const btn = (css: string, text: string[]) => [...document.querySelectorAll(css)].find(e => text.some(x => e.textContent?.includes(x)))
const inHouse = () => men().some(m => houses().some(h => Math.hypot(m.p[0] - h.p[0], m.p[1] - h.p[1]) < Math.max(h.d.w ?? 400, h.d.l ?? 400) * .5 + 20)), step = (t: string) => !!P().scenes?.some(s => s.steps.some(x => x.t === t))
const view = { x: 0, y: 0, d: 0, a: 0 }, look = () => { const c = sc(); if (c) Object.assign(view, { x: c.tgt.x, y: c.tgt.y, d: c.dist, a: c.az }) }
const tab = (t: any) => () => set({ view: 'map', open: true, tab: t, sel: [], tool: { k: 'select' }, modal: '' })
export const TASKS: Task[] = [
  { t: ['Haritada gez', 'Move around the map'], go: () => { tab('build')(); look() }, end: ['Haritada gezebiliyorsun.', 'You can move around.'], do: [
    { l: ['Sağ tuşu basılı tut ve sürükle: harita kayar', 'Hold the right button and drag: the map slides'], ok: () => !!sc() && Math.hypot(sc().tgt.x - view.x, sc().tgt.y - view.y) > 120 },
    { l: ['Tekerleği çevir: yaklaş ve uzaklaş', 'Turn the wheel: zoom in and out'], ok: () => !!sc() && Math.abs(sc().dist / (view.d || 1) - 1) > .08 },
    { l: ['Orta tuşu (ya da Alt + sol tuş) basılı tutup sürükle: etrafında dön', 'Hold the middle button (or Alt + left) and drag: turn the view'], ok: () => !!sc() && Math.abs(sc().az - view.a) > 12 }] },
  { t: ['Bina koy, içine asker koy', 'Place a building with a soldier inside'], go: () => { tab('build')(); const o = houses()[0]; if (!o && P().objs.length > 1) sc()?.fit(P().objs.map(q => q.id)) }, end: ['İlk binan ve askerin hazır.', 'Your first building and soldier are ready.'], do: [
    { l: ['Soldan bir bina seç, haritaya tıkla', 'Choose a building on the left and click the map'], ok: () => houses().length > 0, mark: () => document.querySelector('.cards .card') },
    { l: ['Binaya tıkla, sonra alttaki “İçine gir” düğmesine bas', 'Click the building, then press “Go inside” below'], ok: () => !!get().inside, mark: () => btn('button', ['İçine gir', 'Go inside']) },
    { l: ['Soldan Asker’i aç, birini seç, odanın içine tıkla', 'Open Soldiers on the left, choose one and click inside the room'], ok: inHouse, mark: () => get().tab === 'soldier' && get().open ? document.querySelector('.cards .card') : btn('.tabs button', ['Asker', 'Soldier']) },
    { l: ['Dışarı çık', 'Go outside again'], ok: () => !get().inside && inHouse(), mark: () => btn('button', ['Dışarı çık', 'Go outside', 'Leave']) }] },
  { t: ['Askere emir ver', 'Give a soldier an order'], go: tab('soldier'), end: ['Askerler emrini dinliyor.', 'Soldiers follow your orders.'], do: [
    { l: ['Haritada askerine tıkla. Göremiyorsan üstteki “Çatıyı aç”a bas', 'Click your soldier on the map. If you cannot see him press “Open roofs” above'], ok: () => get().sel.length === 1 && men().some(m => m.id === get().sel[0]) },
    { l: ['Gideceği yere sağ tıkla, “Buraya gitsin” de', 'Right click where he should go and choose “Go here”'], ok: () => step('go'), mark: () => btn('.ctx button, .menu button', ['Buraya gitsin', 'Go here']) },
    { l: ['“Oyun başlayınca” seçeneğine bas', 'Press “The game starts”'], ok: () => !!P().scenes?.some(s => s.when.t && s.steps.some(x => x.t === 'go')), mark: () => btn('.scn .tile2', ['Oyun başlayınca', 'The game starts']) },
    { l: ['“Bitti” düğmesine bas', 'Press “Done”'], ok: () => !get().scn && step('go'), mark: () => btn('.scn .btn.go', ['Bitti', 'Done']) },
    { l: ['Askere yeniden tıkla. Sonra başka bir yere sağ tıkla, “Burada sipere geçsin” de', 'Click the soldier again. Then right click another place and choose “Take cover here”'], ok: () => step('cover'), mark: () => btn('.ctx button, .menu button', ['Burada sipere geçsin', 'Take cover here']) },
    { l: ['“Oyun başlayınca” de, sonra “Bitti”', 'Choose “The game starts”, then “Done”'], ok: () => !get().scn && step('cover'), mark: () => btn('.scn .tile2', ['Oyun başlayınca', 'The game starts']) ?? btn('.scn .btn.go', ['Bitti', 'Done']) }] },
  { t: ['Sahne kur: sen gelince kapı kırılsın', 'Make a scene: a door is broken in when you arrive'], go: tab('build'), end: ['İlk sahneni kurdun.', 'You made your first scene.'], do: [
    { l: ['Soldaki şeritte “Sahne” düğmesine bas', 'Press “Scene” in the strip on the left'], ok: () => !!get().scn || step('kick'), mark: () => document.querySelector('.scnb button') },
    { l: ['“Oyuncu bir yere gelince” seç, haritada yeri çiz', 'Choose “The player gets somewhere” and draw the area'], ok: () => !!P().scenes?.some(s => s.when.t === 'enter'), mark: () => btn('.scn .tile2', ['Oyuncu bir yere', 'gets somewhere']) },
    { l: ['“Asker gelsin” seç, kim ve nereden geleceğini göster', 'Choose “Soldiers come”, who and from where'], ok: () => !!P().scenes?.some(s => s.steps.some(x => x.t === 'come' && x.a.u)), mark: () => btn('.scn .tile2', ['Asker gelsin', 'Soldiers come', 'Amerikan', 'American']) },
    { l: ['“Kapıyı kırsın” seç, parlayan bir kapıya tıkla', 'Choose “Breaks a door in” and click a shining door'], ok: () => !!P().scenes?.some(s => s.steps.some(x => x.t === 'kick' && x.a.o)), mark: () => btn('.scn .tile2', ['Kapıyı kırsın', 'Breaks a door in']) },
    { l: ['“Bitti” düğmesine bas', 'Press “Done”'], ok: () => !get().scn && step('kick'), mark: () => btn('.scn .btn.go', ['Bitti', 'Done']) }] },
  { t: ['Oyna', 'Play'], go: tab('build'), end: ['Harita kuruluyor. Bitince oyun açılır, kurduğun yere yürü.', 'The map is being built. The game starts when it is ready; walk to the place you set.'], do: [
    { l: ['Sağ üstteki sarı “Oyna” düğmesine bas. Küçük harita 1-2 dakikada hazır olur', 'Press the yellow “Play” at the top right. A small map takes 1-2 minutes'], ok: () => get().modal === 'build' || Date.now() - quick.at < 3000, mark: () => document.querySelector('.btn.play') }] }
]
export const tourSeen = () => localStorage.getItem('fe_tour') === '1'
export const startTour = () => { const p = firstProject(); p.map = 'fe_ilk'; load(p); set({ modal: '', tour: 0 }) }
export function Tour() {
  const t = useT(), i = useS(s => s.tour), modal = useS(s => s.modal), [open, so] = useState(true), [n, sn] = useState(0), S = TASKS[i], end = () => { localStorage.setItem('fe_tour', '1'); set({ tour: -1 }) }, all = !!S && n >= S.do.length
  useEffect(() => { if (!S) return; sn(0); so(true); const k = setTimeout(() => S.go?.(), 80); return () => clearTimeout(k) }, [i])
  // the lines are ticked in their order; the next button to press is framed
  useEffect(() => { if (!S || all) return; let m: Element | null | undefined; const f = () => { const d = S.do[n]; if (d.ok()) { m?.classList.remove('tourmark'); sn(x => x + 1); return } const e = d.mark?.(); if (e !== m) { m?.classList.remove('tourmark'); e?.classList.add('tourmark'); m = e } }, k = setInterval(f, 250); return () => { clearInterval(k); m?.classList.remove('tourmark') } }, [i, n])
  if (!S || modal && !(all && modal === 'build')) return null
  if (!open) return <button className="tourpill" onClick={() => so(true)}>{t(['Görev', 'Task'])} {i + 1}/{TASKS.length}</button>
  const last = i + 1 === TASKS.length
  return <div className="tour" role="dialog" aria-label={t(S.t)}><div className="tdots">{TASKS.map((_, k) => <i key={k} className={k < i || k === i && all ? 'ok' : k === i ? 'on' : ''} />)}<small>{t(['Görev', 'Task'])} {i + 1} / {TASKS.length}</small><button className="ib s" title={t(['Küçült', 'Hide'])} onClick={() => so(false)}><Icon n="down" s={15} /></button></div><h3>{t(S.t)}</h3>
    <ol>{S.do.map((d, k) => <li key={k} className={k < n ? 'ok' : k === n ? 'on' : ''}><i>{k < n ? <Icon n="check" s={14} /> : k + 1}</i>{t(d.l)}</li>)}</ol>{all && <p className="tok"><Icon n="check" s={16} /> {t(S.end)}</p>}
    <div className="trow"><button className="btn s" onClick={end}>{t(['Çık', 'Leave'])}</button><span />{i > 0 && <button className="btn s" onClick={() => set({ tour: i - 1 })}>{t(['Geri', 'Back'])}</button>}{(!last || all) && <button className={'btn' + (all ? ' go' : ' s')} onClick={() => last ? end() : set({ tour: i + 1 })}>{t(last ? ['Tamam', 'Finish'] : all ? ['Sonraki görev', 'Next task'] : ['Bu görevi atla', 'Skip this task'])}</button>}</div></div>
}
