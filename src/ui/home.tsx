/** The start screen: the jobs on the left, the missions with their pictures on the right. */
import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { sketchSvg } from '../core/sketch.ts'
import type { Sketch } from '../core/sketch.ts'
import { Fresh } from './fresh.tsx'
import { openLearn } from './guide.tsx'
import { openPacks } from './packs.tsx'
import { Icon, Logo } from './icons.tsx'
import { call, load, set, useS, useT } from './store.ts'
import { TASKS, startTour, tourSeen } from './tour.tsx'
import { UpBar } from './update.tsx'
type LL = [string, string]
type Mission = { f: string; title: string | LL; at: number; s: Sketch; pic?: string; sample?: boolean }
type Page = '' | 'new' | 'game' | 'out'
/** a picture of the map; before there is one, the level shot of the game or a plan of what stands where */
function Pic({ m }: { m: Mission }) {
  const [u, su] = useState(m.pic ?? ''), plan = useMemo(() => 'data:image/svg+xml,' + encodeURIComponent(sketchSvg(m.s)), [m])
  useEffect(() => { let on = true; if (m.pic) su(m.pic); else if (m.s.base) call('levelshot', m.s.base).then((r: string) => { if (r && on) su(r) }); else su(''); return () => { on = false } }, [m])
  const bare = !u && !m.s.houses.length && !m.s.roads.length && !m.s.walls.length
  return bare ? <span className="nopic"><Icon n="map" s={34} /></span> : <img src={u || plan} alt="" draggable={false} />
}
export function Home({ open, Originals, Outside }: { open: (f?: string) => void; Originals: (q: { done: () => void }) => ReactNode; Outside: (q: { done: () => void }) => ReactNode }) {
  const t = useT(), s = useS(q => q.settings), up = useS(q => q.up), [page, sp] = useState<Page>(''), [first, sf] = useState(!tourSeen()), [L, sl] = useState<Mission[] | null>(null), [ex, se] = useState<Mission[]>([]), [au, sa] = useState<any>(null), [q, sq] = useState(''), [del, sd] = useState(false)
  useEffect(() => { call('library').then(sl); call('samples').then((l: any[]) => se(l.map(x => ({ f: x.f, title: x.p === 'Köyü kurtar' ? ['Köyü kurtar', 'Save the village'] : x.p, at: 0, s: x.s, sample: true })))); call('autoLoad').then(sa) }, [])
  const name = (m: Mission) => Array.isArray(m.title) ? t(m.title) : m.title, home = () => sp('')
  const when = (at: number) => { const d = new Date(at), day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), n = Math.round((day(new Date()) - day(d)) / 864e5), h = d.toLocaleTimeString(s.lang, { hour: '2-digit', minute: '2-digit' }); return n < 1 ? t([`Bugün ${h}`, `Today ${h}`]) : n === 1 ? t([`Dün ${h}`, `Yesterday ${h}`]) : d.toLocaleDateString(s.lang, { day: 'numeric', month: 'long', ...(d.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' }) }) }
  const many = (m: Mission) => { const c = m.s.n, w = (n: number, tr: string, one: string, en: string) => n ? [t([`${n} ${tr}`, `${n} ${n === 1 ? one : en}`])] : []; return [...w(c.house, 'bina', 'building', 'buildings'), ...w(c.men, 'asker', 'soldier', 'soldiers'), ...w(c.car, 'araç', 'vehicle', 'vehicles'), ...w(c.ev, 'olay', 'event', 'events')].join(', ') }
  const go = async (m: Mission) => { if (!m.sample) return open(m.f); const p = await call('sample', m.f); load(p); set({ modal: '' }) }
  const all = L ?? [], top = all[0], low = (x: string) => x.toLocaleLowerCase('tr'), rest = q ? all.filter(m => low(name(m)).includes(low(q)) || low(m.f).includes(low(q))) : all.slice(1), show = [...rest, ...(q ? [] : ex)]
  const nav = (k: Page, icon: string, l: LL, sub: LL) => <button className={'bigb' + (page === k && k ? ' on' : '')} aria-current={page === k && k ? 'page' : undefined} onClick={() => sp(k)}><Icon n={icon} s={20} /><b>{t(l)}</b><small>{t(sub)}</small></button>
  return <div className="shade solid homew"><div className="start home">
    <aside><button className="hlogo" onClick={home} aria-label={t(['Görevlerime dön', 'Back to my missions'])}><Logo s={40} /><b>Frontline Editor</b></button>
      <nav aria-label={t(['Ne yapmak istiyorsun?', 'What would you like to do?'])}>{nav('new', 'plus', ['Yeni görev', 'New mission'], ['Boş arazi ya da 16 hazır harita', 'Empty ground or 16 ready maps'])}
        <button className={'bigb' + (page ? '' : ' on')} aria-current={page ? undefined : 'page'} onClick={home}><Icon n="map" s={20} /><b>{t(['Görevlerim', 'My missions'])}</b><small>{t(['Kaldığın yerden devam et', 'Go on where you stopped'])}</small></button>
        <button className="bigb" onClick={() => open()}><Icon n="open" s={20} /><b>{t(['Dosya aç', 'Open a file'])}</b><small>{t(['Bilgisayarındaki bir .femap', 'A .femap on your computer'])}</small></button>
        <button className="bigb" onClick={() => openPacks('start')}><Icon n="folder" s={20} /><b>{t(['Harita paketleri', 'Map packs'])}</b><small>{t(['Haritaları sırala, GitHub’a gönder', 'Put maps in order, send them to GitHub'])}</small></button>
        {nav('game', 'flag', ['Orijinal görevi düzenle', 'Edit an original mission'], ['Oyunun 27 görevi', 'The 27 missions of the game'])}{nav('out', 'get', ['Dışarıdan harita aç', 'Open a map from outside'], ['Eski bir .bsp, .map ya da .pk3', 'An old .bsp, .map or .pk3'])}
        <button className="bigb" onClick={openLearn}><Icon n="help" s={20} /><b>{t(['Öğretici', 'Guide'])}</b><small>{t(['Her düğme anlatılır', 'Every button explained'])}</small></button></nav>
      <footer>{up?.now && t([`Sürüm ${up.now}`, `Version ${up.now}`])}</footer></aside>
    <main key={page}>
      <UpBar start />{au && <div className="rec"><Icon n="time" /><span>{t(['Kaydedilmemiş çalışma bulundu: ', 'Unsaved work was found: '])}<b>{au.p.title}</b>, {when(au.t)}</span><button className="btn go s" onClick={() => { load(au.p, au.f); set({ dirty: true, modal: '' }) }}>{t(['Geri getir', 'Restore'])}</button><button className={'btn s' + (del ? ' bad' : '')} onClick={() => { if (!del) { sd(true); return } call('autoClear'); sa(null) }}>{t(del ? ['Silinsin, geri gelmez', 'Delete it for good'] : ['Sil', 'Discard'])}</button></div>}
      {page === 'new' && <><h1>{t(['Yeni görev', 'New mission'])}</h1><Fresh /></>}{page === 'game' && <><h1>{t(['Orijinal görevi düzenle', 'Edit an original mission'])}</h1><Originals done={home} /></>}{page === 'out' && <><h1>{t(['Dışarıdan harita aç', 'Open a map from outside'])}</h1><Outside done={home} /></>}
      {!page && <>
        {first ? <section className="hero firstrun">{ex[0] && <Pic m={ex[0]} />}<div><h1>{t(['İlk görevini birlikte yapalım', "Let's make your first mission together"])}</h1><p>{t([TASKS.length + ' kısa görev: gez, bina koy, emir ver, sahne kur, oyna. Yaptıkça tik atılır, okumaya gerek yok.', TASKS.length + ' short tasks: move around, place a building, give an order, make a scene, play. Each one is ticked as you do it.'])}</p><p className="btns"><button className="btn go" onClick={startTour}><Icon n="play" />{t(['Başlayalım', 'Start'])}</button><button className="btn" onClick={() => { localStorage.setItem('fe_tour', '1'); sf(false) }}>{t(['Kendim bakarım', 'I will look around'])}</button></p></div></section>
          : top ? <section className="hero"><Pic m={top} /><div><h1>{name(top)}</h1><p>{when(top.at)}{many(top) && <><br />{many(top)}</>}</p><p className="btns"><button className="btn go" autoFocus onClick={() => go(top)}><Icon n="map" />{t(['Devam et', 'Continue'])}</button></p></div></section>
          : L && <section className="hero">{ex[0] && <Pic m={ex[0]} />}<div><h1>{t(['İlk haritanı yap', 'Make your first map'])}</h1><p>{t(['Boş araziyle ya da hazır bir köyle başla. Kod yazmak yok.', 'Start with empty ground or a ready village. No code to write.'])}</p><p className="btns"><button className="btn go" autoFocus onClick={() => sp('new')}><Icon n="plus" />{t(['Yeni görev', 'New mission'])}</button></p></div></section>}
        <div className="hhead"><h2>{t(top && first ? ['Görevlerin', 'Your missions'] : all.length > 1 ? ['Öbür görevlerin', 'Your other missions'] : ['Örnek görev', 'Sample mission'])}</h2>{all.length > 6 && <input type="search" value={q} onChange={e => sq(e.target.value)} placeholder={t(['Görev ara', 'Search missions'])} aria-label={t(['Görev ara', 'Search missions'])} />}</div>
        <div className="hgrid">{(first && !q ? [...all.slice(0, 1), ...show] : show).map(m => <button key={m.f} className="hcard" onClick={() => go(m)} title={m.sample ? undefined : m.f}><i><Pic m={m} />{m.sample && <em>{t(['Örnek', 'Sample'])}</em>}</i><b>{name(m)}</b><small>{m.sample ? many(m) : when(m.at)}{!m.sample && all.some(x => x !== m && name(x) === name(m)) && ', ' + m.f.replace(/^.*[\\/]/, '')}</small></button>)}{q && !show.length && <p className="dim">{t(['Bulunamadı. Daha kısa bir sözcük dene.', 'Nothing found. Try a shorter word.'])}</p>}</div></>}
    </main></div></div>
}
