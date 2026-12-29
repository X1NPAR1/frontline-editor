/** Windows of a building: all at once or one by one; painted panes and shutters. */
import { Choice } from './fields.tsx'
import { useEffect, useState } from 'react'
import { LEAVES, PANES, SHUTS, SMASH, nameWindows, putWin, winOf } from '../core/windows.ts'
import type { WinSet, WinSpot } from '../core/windows.ts'
import type { Obj } from '../core/schema.ts'
import { Icon } from './icons.tsx'
import { Tex } from './panels.tsx'
import { edit, useS, useT } from './store.ts'

const scene = () => (window as any).feScene
/** the windows of a building; those of a ready building are looked for once, that takes a moment */
function useWins(o?: Obj): WinSpot[] | null {
  const [w, sw] = useState<WinSpot[] | null>(null)
  useEffect(() => { sw(null); if (!o) return; let k: ReturnType<typeof setTimeout>, n = 0; const f = () => { const s = scene(), l: WinSpot[] = s?.winsOf(o) ?? []; if (l.length || o.t !== 'building' || s?.bwins.has(o.d.b) || n++ > 80) sw(l); else k = setTimeout(f, 150) }; f(); return () => clearTimeout(k) }, [o?.id, o?.t === 'building' ? o.d.b : JSON.stringify([o?.d.w, o?.d.l, o?.d.fl, o?.d.bays, o?.d.annex, o?.d.style, o?.d.damage])]); return w
}
/** the three questions: which pane, shutters, their colour */
export function WinPick({ v, on, own, small }: { v: WinSet; on: (c: WinSet) => void; /** a window that hangs on a wall has no "as it is" */ own?: boolean; small?: boolean }) {
  const t = useT(), P = [...(own ? [] : [{ id: '', sh: '', l: ['Olduğu gibi', 'As it is'] as [string, string] }]), ...PANES, ...(own ? [{ id: 'none', sh: '', l: ['Cam yok', 'No pane'] as [string, string] }] : [])], sh = v.shut ?? ''
  return <div className={'wpick' + (small ? ' small' : '')}>{!own && <button className={'smash' + (v.pane === SMASH ? ' on' : '')} aria-pressed={v.pane === SMASH} onClick={() => on({ pane: v.pane === SMASH ? '' : SMASH })}><Icon n="window" s={16} />{t(['Ateş edince kırılan cam', 'Glass that breaks when shot'])}</button>}<div className="panes">{P.map(q => <button key={q.id} className={(v.pane ?? '') === q.id ? 'on' : ''} title={t(q.l)} aria-label={t(q.l)} onClick={() => on({ pane: q.id })}>{q.sh ? <Tex sh={q.sh} /> : <Icon n={own ? 'x' : 'house'} s={18} />}</button>)}</div>
    <label>{t(['Panjur', 'Shutters'])}</label><div className="seg full">{[...(own ? [] : [['', ['Aynen', 'As is']] as [string, [string, string]]]), ...SHUTS].map(q => <button key={q[0]} className={sh === q[0] ? 'on' : ''} onClick={() => on({ shut: q[0] })}>{t(q[1])}</button>)}</div>
    {(sh === 'open' || sh === 'closed') && <div className="panes leaves">{LEAVES.map(q => <button key={q.id} className={(v.leaf ?? 'old') === q.id ? 'on' : ''} title={t(q.l)} aria-label={t(q.l)} onClick={() => on({ leaf: q.id })}><Tex sh={q.sh} /></button>)}</div>}
    {sh === 'closed' && <><Choice f={{ l: ['F ile dışa açılsın', 'Opens outwards with F'] }} v={v.move === 'key'} on={() => on({ move: v.move === 'key' ? '' : 'key' })} />{!small && <p className="tip">{t(['Kapalıyken arkasında kimse siper almaz, açılınca alır. Sahne kur › “Panjur açılsın” ile de açtırabilirsin.', 'Nobody takes cover behind it while it is closed, only once it is open. A scene can open it too: Make a scene › “Shutters open”.'])}</p>}</>}</div>
}
/** in the panel of a building */
export function WinList({ o }: { o: Obj }) {
  const t = useT(), W = useWins(o), [op, so] = useState(''), [all, sa] = useState(false), put = (key: string, c: WinSet) => edit(p => putWin(p, o.id, key, c)); useEffect(() => () => scene()?.showWin('', ''), [])
  if (o.t === 'window') return <section><h3>{t(['Pencere', 'Window'])}</h3><WinPick own v={{ pane: o.d.pane, shut: o.d.shut, leaf: o.d.leaf, move: o.d.move }} on={c => put('', c)} /></section>
  if (!W) return <section><h3>{t(['Pencereler', 'Windows'])}</h3><p className="dim">{t(['Pencereler bulunuyor…', 'Looking for the windows…'])}</p></section>; if (!W.length) return null
  const N = nameWindows(W, o.t === 'house'), S = o.d.winset ?? {}, shut = !!o.d.noin
  return <section><h3>{t(['Pencereler', 'Windows'])} <em>{W.length}</em></h3><p className="tip">{t(shut ? ['Binaya girilmediği için pencereler hep kapalı. Panjurları buradan ayarla.', 'Nobody goes in, so the windows stay shut. Set the shutters here.'] : ['Seçtiğin cam bütün pencerelere konur. Kapalı pencerenin arkası görünmez, içinden ateş edilmez. Kırılan camdan içerisi görünür.', 'The pane you pick goes into every window. Nobody sees or shoots through a shut window. One can see through glass that breaks.'])}</p><WinPick v={S['*'] ?? {}} on={c => put('*', c)} />
    <button className="more" aria-expanded={all} onClick={() => sa(!all)}><Icon n={all ? 'up' : 'down'} s={15} />{t(['Pencereleri tek tek ayarla', 'Set windows one by one'])}</button>
    {all && W.map(q => <div key={q.key} className="drow win" onMouseEnter={() => scene()?.showWin(o.id, q.key)} onMouseLeave={() => scene()?.showWin('', '')}><header><Icon n="window" s={16} /><b>{t(N.get(q.key))}</b><button className="ib" title={t(['Bu pencereyi ayarla', 'Set this window'])} aria-expanded={op === q.key} onClick={() => so(op === q.key ? '' : q.key)}><Icon n={op === q.key ? 'up' : 'down'} s={15} /></button></header>{op === q.key && <WinPick v={winOf(o, q.key)} on={c => put(q.key, c)} />}</div>)}</section>
}
/** right click on a window */
export function WinMenu({ id, wkey }: { id: string; wkey: string }) {
  const t = useT(), o = useS(s => s.p.objs).find(q => q.id === id), W = useWins(o); if (!o || !wkey || !W) return null; const l = nameWindows(W, o.t === 'house').get(wkey); if (!l) return null
  return <div className="here"><h4>{t(l)}</h4><WinPick small v={winOf(o, wkey)} on={c => edit(p => putWin(p, id, wkey, c))} /><hr /></div>
}
