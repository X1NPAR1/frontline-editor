/** Windows of a building: all at once or one by one; painted panes and shutters. */
import { Choice } from './fields.tsx'
import { useEffect, useState } from 'react'
import { FieldRow } from './fields.tsx'
import type { Field } from '../core/schema.ts'
import { FRAMES, LEAVES, PANES, SHUTS, SMASH, SMASH1, nameWindows, putWin, winOf } from '../core/windows.ts'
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
const sizeOf = (o: Obj, q?: WinSpot): [number, number, number] | undefined => o.t === 'house' && q && o.d.style !== 'concrete' && o.d.style !== 'field' ? [Math.round(q.w), Math.round(q.h), Math.round(q.p[2] - Math.floor((q.p[2] + 2) / 136) * 136)] : undefined
const sized = (s?: WinSet) => Object.fromEntries((['ww', 'wh', 'wz', 'wx'] as const).filter(k => s?.[k] !== undefined).map(k => [k, s![k]]))
/** a pane put into a ready building brings its frame along */
const framed = (o: Obj, v: WinSet, c: WinSet): WinSet => o.t === 'building' && c.pane && c.pane !== 'none' && v.frame === undefined && c.frame === undefined ? { ...c, frame: 'wood' } : c
/** the three questions: which pane, shutters, their colour */
export function WinPick({ v, on, own, small, size, one }: { /** width, height and sill of the window as it is: only a house of one's own can change them */ size?: [number, number, number]; /** a single window can also move sideways */ one?: boolean; v: WinSet; on: (c: WinSet) => void; /** a window that hangs on a wall has no "as it is" */ own?: boolean; small?: boolean }) {
  const t = useT(), R = (k: 'ww' | 'wh' | 'wz' | 'wx', l: [string, string], def: number, min: number, max: number) => <FieldRow key={k} f={{ k, l, f: 'range', def, min, max, step: 2 } as Field} v={v[k] ?? def} on={x => on({ [k]: x })} all={v} />, P = [...(own ? [] : [{ id: '', sh: '', l: ['Olduğu gibi', 'As it is'] as [string, string] }]), ...PANES, ...(own ? [{ id: 'none', sh: '', l: ['Cam yok', 'No pane'] as [string, string] }] : [])], sh = v.shut ?? ''
  return <div className={'wpick' + (small ? ' small' : '')}>{!own && <><label>{t(['Ateş edince kırılan cam', 'Glass that breaks when shot'])}</label><div className="seg full smash">{([[SMASH, ['Artı çıtalı', 'With cross bars']], [SMASH1, ['Tek parça, çıtasız', 'One piece, no bars']]] as [string, [string, string]][]).map(q => <button key={q[0]} className={v.pane === q[0] ? 'on' : ''} aria-pressed={v.pane === q[0]} onClick={() => on({ pane: v.pane === q[0] ? '' : q[0] })}>{t(q[1])}</button>)}</div><label>{t(['Dokulu cam, ateş edince kırılmaz', 'Painted glass, does not break when shot'])}</label></>}<div className="panes">{P.map(q => <button key={q.id} className={(v.pane ?? '') === q.id ? 'on' : ''} title={t(q.l)} aria-label={t(q.l)} onClick={() => on({ pane: q.id })}>{q.sh ? <Tex sh={q.sh} /> : <Icon n={own ? 'x' : 'house'} s={18} />}</button>)}</div>
    {!own && v.shut !== 'closed' && <><label>{t(['Dış çerçevesi', 'Frame outside'])}</label><div className="panes frames">{[{ id: '', sh: '', l: (size ? ['Binaya uygun', 'As the building needs'] : ['Olduğu gibi', 'As it is']) as [string, string] }, ...FRAMES].map(q => <button key={q.id} className={(v.frame ?? '') === q.id ? 'on' : ''} title={t(q.l)} aria-label={t(q.l)} onClick={() => on({ frame: q.id })}>{q.sh ? <Tex sh={q.sh} /> : <Icon n="house" s={18} />}</button>)}</div></>}
    {size && <><label>{t(['Boyu ve yeri', 'Size and place'])}</label>{R('ww', ['Genişliği', 'Width'], size[0], 20, 92)}{R('wh', ['Yüksekliği', 'Height'], size[1], 20, 112)}{R('wz', ['Yerden yüksekliği', 'Height above the floor'], size[2], 8, 100)}{one && R('wx', ['Sola, sağa', 'Left, right'], 0, -46, 46)}{['ww', 'wh', 'wz', 'wx'].some(k => (v as any)[k] !== undefined) && <button className="btn" onClick={() => on({ ww: undefined, wh: undefined, wz: undefined, wx: undefined })}>{t(['Eski boyuna döndür', 'Back to its usual size'])}</button>}</>}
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
  return <section><h3>{t(['Pencereler', 'Windows'])} <em>{W.length}</em></h3><p className="tip">{t(shut ? ['Binaya girilmediği için pencereler hep kapalı. Panjurları buradan ayarla.', 'Nobody goes in, so the windows stay shut. Set the shutters here.'] : ['Seçtiğin cam bütün pencerelere konur. Kapalı pencerenin arkası görünmez, içinden ateş edilmez. Kırılan camdan içerisi görünür.', 'The pane you pick goes into every window. Nobody sees or shoots through a shut window. One can see through glass that breaks.'])}</p><WinPick v={S['*'] ?? {}} size={sizeOf(o, W[0])} on={c => put('*', framed(o, S['*'] ?? {}, c))} />
    <button className="more" aria-expanded={all} onClick={() => sa(!all)}><Icon n={all ? 'up' : 'down'} s={15} />{t(['Pencereleri tek tek ayarla', 'Set windows one by one'])}</button>
    {all && W.map(q => <div key={q.key} className="drow win" onMouseEnter={() => scene()?.showWin(o.id, q.key)} onMouseLeave={() => scene()?.showWin('', '')}><header><Icon n="window" s={16} /><b>{t(N.get(q.key))}</b><button className="ib" title={t(['Bu pencereyi ayarla', 'Set this window'])} aria-expanded={op === q.key} onClick={() => so(op === q.key ? '' : q.key)}><Icon n={op === q.key ? 'up' : 'down'} s={15} /></button></header>{op === q.key && <WinPick v={{ ...S['*'], ...winOf(o, q.key), ...sized(S[q.key]) }} size={sizeOf(o, q)} one on={c => put(q.key, framed(o, winOf(o, q.key), c))} />}</div>)}</section>
}
/** right click on a window */
export function WinMenu({ id, wkey }: { id: string; wkey: string }) {
  const t = useT(), o = useS(s => s.p.objs).find(q => q.id === id), W = useWins(o); if (!o || !wkey || !W) return null; const l = nameWindows(W, o.t === 'house').get(wkey); if (!l) return null
  return <div className="here"><h4>{t(l)}</h4><WinPick small v={{ ...o.d.winset?.['*'], ...winOf(o, wkey), ...sized(o.d.winset?.[wkey]) }} size={sizeOf(o, W.find(q => q.key === wkey)!)} one on={c0 => { const c = framed(o, winOf(o, wkey), c0); return edit(p => putWin(p, id, wkey, c)) }} /><hr /></div>
}
