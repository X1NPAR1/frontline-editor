/** Settings of a drawn line: how long, how round, a ready shape, its points; and the small bar shown while drawing. */
import { useState } from 'react'
import { LINES } from '../core/schema.ts'
import type { Obj } from '../core/schema.ts'
import { OUTLINES, isLoop, lineLen, shapePts, simplify } from '../core/lines.ts'
import type { Shape } from '../core/lines.ts'
import { LINEMAT, flows, linePts, roadJoints } from '../core/world.ts'
import { ROADG, ROADS, WALKS } from '../core/roadtex.ts'
import type { RoadLook } from '../core/roadtex.ts'
import { walkOf } from '../core/walks.ts'
import { Icon } from './icons.tsx'
import { Pop } from './fields.tsx'
import { edit, get, set, setD, useS, useT } from './store.ts'
import { newObj } from '../core/defaults.ts'
import { Tex } from './panels.tsx'
/** the game counts in inches */
export const M = (u: number) => (u / 39.37).toFixed(u < 3937 ? 1 : 0)
const SH: [Shape, [string, string], string][] = [['line', ['Düz', 'Straight'], 'M3 18L29 6'], ['arc', ['Yay', 'Arc'], 'M3 20Q16 -4 29 20'], ['s', ['S', 'S bend'], 'M3 18C14 18 12 6 16 12S20 4 29 6'], ['corner', ['Köşe', 'Corner'], 'M3 20V6H29'], ['ring', ['Daire', 'Ring'], 'M16 3a9 9 0 1 0 .1 0']]
export function LineSet({ o }: { o: Obj }) {
  const t = useT(), roads = useS(s => s.p.objs), P = o.d.pts as number[][], road = flows(o.t), river = o.t === 'river', L = linePts(o), loop = !!o.d.closed || isLoop(P), len = lineLen(L, !!o.d.closed), [deg, sd] = useState(90), [draft, dr] = useState<string | null>(null)
  const resize = (m: number) => { const k = m * 39.37 / (len || 1); if (!(k > .01 && k < 1000)) return; setD([o.id], { pts: P.map(q => [Math.round(q[0] * k * 10) / 10, Math.round(q[1] * k * 10) / 10, ...q.slice(2)]) }, 'len') }
  const make = (k: Shape, d = deg, key = '') => { const s = shapePts(k, Math.max(64, len), d), pts = road && s.loop ? [...s.pts, s.pts[0]] : s.pts, a = Math.atan2(P[1]?.[1] - P[0]?.[1] || 0, P[1]?.[0] - P[0]?.[0] || 1), c = Math.cos(a), n = Math.sin(a); setD([o.id], { pts: key ? pts : pts.map(q => [q[0] * c - q[1] * n, q[0] * n + q[1] * c, ...q.slice(2)]), bend: s.bend || o.d.bend, shape: k, sdeg: d, ...(road ? {} : { closed: s.loop }) }, key) }
  const turn = (d: number) => { sd(d); if (['arc', 's', 'corner'].includes(o.d.shape)) make(o.d.shape, d) }
  const joint = river ? 0 : road ? roadJoints(o, roads).filter(Boolean).length : 0
  if (o.t === 'edge') return <section className="lineset"><h3>{t(['Hazır biçim', 'Ready shape'])}</h3><Outlines id={o.id} /><p className="tip">{t(['Sarı noktayı çek: sınır oradan esner. Aradaki küçük noktayı çek: yeni köşe. Noktaya çift tıkla: sivri ya da yuvarlak. Sağ tıkla: sil.', 'Drag a yellow point: the border follows. Drag a small one between them: a new corner. Double click a point: sharp or round. Right click: remove it.'])}</p></section>
  return <section className="lineset">{o.t === 'road' && <><h3>{t(['Yolun dokusu', 'Look of the road'])}</h3><RoadTex v={o.d.tex ?? ''} on={v => setD([o.id], { tex: v, turn: false })} /><button className={'btn s' + (o.d.turn ? ' on' : '')} onClick={() => setD([o.id], { turn: !o.d.turn })}><Icon n="turn" s={15} />{t(['Dokuyu çevir', 'Turn the texture'])}</button><Walk o={o} /></>}<h3>{t(['Uzunluk ve biçim', 'Length and shape'])}</h3>
    <label className="f"><span>{t(['Uzunluk', 'Length'])}</span><span className="in rng"><input type="range" min={1} max={150} step={.5} value={Math.min(150, len / 39.37)} onChange={e => resize(+e.target.value)} /><input className="num" type="number" min={1} step={1} aria-label={t(['Uzunluk, metre', 'Length in metres'])} value={draft ?? M(len)} onFocus={e => { dr(M(len)); e.target.select() }} onChange={e => dr(e.target.value)} onBlur={() => { if (draft && draft !== M(len)) resize(+draft); dr(null) }} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }} /><em>m</em></span></label>
    <div className="shapes">{SH.map(q => <button key={q[0]} className={o.d.shape === q[0] ? 'on' : ''} onClick={() => make(q[0])}><svg viewBox="0 0 32 24"><path d={q[2]} /></svg>{t(q[1])}</button>)}</div>
    {['arc', 's', 'corner'].includes(o.d.shape) && <label className="f"><span>{t(['Ne kadar dönsün', 'How far it turns'])}</span><span className="in rng"><input type="range" min={-330} max={330} step={5} value={o.d.sdeg ?? deg} onChange={e => turn(+e.target.value)} /><em>{o.d.sdeg ?? deg}°</em></span></label>}
    <div className="ptrow">{P.map((q, i) => <button key={i} className={q[2] ? 'sq' : ''} title={t([`Nokta ${i + 1}: ${q[2] ? 'keskin köşe' : 'yumuşak'} (tıkla: değiştir)`, `Point ${i + 1}: ${q[2] ? 'sharp corner' : 'smooth'} (click to change)`])} disabled={!loop && (i === 0 || i === P.length - 1)} onClick={() => setD([o.id], { pts: P.map((v, j) => j === i ? v[2] ? [v[0], v[1]] : [v[0], v[1], 1] : v), shape: '', ...(o.d.bend ? {} : { bend: 100 }) })} />)}</div>
    <p className="tip">{t(['Sarı noktayı sürükle: yerini değiştir. Aradaki küçük noktayı sürükle: yeni nokta. Noktaya çift tıkla: yumuşak ya da keskin. Sağ tıkla: sil.', 'Drag a yellow point to move it. Drag a small one between them to add a point. Double click a point: smooth or sharp. Right click: remove it.'])}</p>
    {P.length > 6 && <button className="btn s" onClick={() => setD([o.id], { pts: simplify(P, 40), bend: 100, shape: '' })}><Icon n="branch" s={15} />{t(['Az noktayla yumuşat', 'Smooth with fewer points'])}</button>}
    {river && <p className="tip">{t(['Yatak kendiliğinden kazılır. Ucunu başka bir nehrin içine götür: kol olur, suları aynı yükseklikte birleşir. Köprü için üstüne bir blok ya da hazır köprü koy.', 'The bed is dug by itself. Bring an end into another river: it becomes a branch and the water meets at the same height. For a bridge put a block or a ready bridge over it.'])}</p>}
    {road && !river && <p className="tip">{joint ? t([`${joint} ucu başka bir yola bağlı; kavşak kendiliğinden kuruldu.`, `${joint} end(s) joined to another road; the junction is built by itself.`]) : t(['Bir ucu başka bir yola yaklaştır: kendiliğinden yapışır ve kavşak olur.', 'Bring an end near another road: it snaps on and becomes a junction.'])}</p>}
  </section>
}
/** the looks a road can have, shown the way they lie on the road */
const Look = ({ q, on, pick }: { q: RoadLook; on: boolean; pick: () => void }) => { const t = useT(); return <button className={(on ? 'on ' : '') + (q.a === 'u' ? 'lie' : '')} title={t(q.l)} aria-label={t(q.l)} onClick={pick}><Tex sh={q.sh} /></button> }
function Looks({ v, on }: { v: string; on: (v: string) => void }) { const t = useT(); return <div className="looks"><div className="texrow"><button className={'own' + (v ? '' : ' on')} onClick={() => on('')}><Icon n="road" s={18} />{t(['Türün kendi dokusu', 'As its kind has it'])}</button></div>{ROADG.map(([g, l]) => <div key={g}><h4>{t(l)}</h4><div className="texrow">{ROADS.filter(q => q.g === g).map(q => <Look key={q.sh} q={q} on={v === q.sh} pick={() => on(q.sh)} />)}</div></div>)}</div> }
export function RoadTex({ v, on, short }: { v: string; on: (v: string) => void; short?: boolean }) {
  const t = useT(), [open, so] = useState(false), q = ROADS.find(x => x.sh === v); if (!short) return <><p className="tip">{v ? t(q?.l ?? [v.split('@').pop()!, v.split('@').pop()!]) : t(['Üstünde bekle: adı çıkar.', 'Hold the mouse over one to see its name.'])}</p><Looks v={v} on={on} /></>
  return <><button className="btn s" onClick={() => so(true)}>{v ? <i className="tiny"><Tex sh={v} /></i> : <Icon n="road" s={16} />}{t(q?.l ?? ['Yol dokusu', 'Road texture'])}</button>{open && <Pop title={t(['Yolun dokusu', 'Look of the road'])} close={() => so(false)}><Looks v={v} on={n => { on(n); so(false) }} /></Pop>}</>
}
/** pavements beside the road */
function Walk({ o }: { o: Obj }) { const t = useT(), w = walkOf(o), v = o.d.wtex || WALKS[0].sh; return <><h3>{t(['Kaldırım', 'Pavement'])}</h3><div className="seg">{([[0, ['Yok', 'None']], [48, ['Dar', 'Narrow']], [64, ['Orta', 'Medium']], [104, ['Geniş', 'Wide']]] as [number, [string, string]][]).map(([k, l]) => <button key={k} className={(k ? w > 0 && Math.abs(w - k) < 14 : !w) ? 'on' : ''} onClick={() => setD([o.id], { walk: k, ...(!k && o.d.line === 'kerbroad' ? { line: 'stoneroad', tex: o.d.tex || LINEMAT.kerbroad.top } : {}) })}>{t(l)}</button>)}</div>{w > 0 && <><div className="seg">{([['', ['İki yanda', 'Both sides']], ['left', ['Solda', 'Left']], ['right', ['Sağda', 'Right']]] as [string, [string, string]][]).map(([k, l]) => <button key={k} className={(o.d.wside ?? '') === k ? 'on' : ''} onClick={() => setD([o.id], { wside: k })}>{t(l)}</button>)}</div><div className="texrow looks">{WALKS.map(q => <Look key={q.sh} q={q} on={v === q.sh} pick={() => setD([o.id], { wtex: q.sh })} />)}</div></>}</> }
/** ready outlines of the map; the first click makes the outline */
export function Outlines({ id }: { id?: string }) {
  const t = useT(), T = useS(s => s.p.terrain), H = (T.n - 1) * T.cell / 2 - 700
  const make = (P: [number, number][], bend: number) => { const pts = P.map(q => [Math.round(q[0] * H), Math.round(q[1] * H)]); if (id) { setD([id], { pts, bend }); return } let n = ''; edit(p => { const o = newObj(p, 'edge', [0, 0, 0], 0, { pts, bend, closed: true }); n = o.id; return { ...p, objs: [...p.objs.filter(q => q.t !== 'edge'), o] } }); set({ sel: [n], tool: { k: 'select' }, view: 'map' }); setTimeout(() => (window as any).feScene?.fit([n]), 60) }
  return <div className="shapes outl">{OUTLINES.map(q => <button key={q[0]} onClick={() => make(q[2], q[3])}><svg viewBox="-1.2 -1.2 2.4 2.4"><polygon points={q[2].map(v => v[0] + ',' + -v[1]).join(' ')} /></svg>{t(q[1])}</button>)}</div>
}
/** the brush of the caulk tool */
export function CaulkBar() {
  const t = useT(), tool = useS(s => s.tool), n = useS(s => s.p.objs.reduce((k, o) => k + (o.d.caulk?.length ?? 0), s.p.terrain.cut?.length ?? 0)); if (tool.k !== 'caulk') return null; const r = tool.r ?? 0
  return <div className="linebar"><b>Caulk</b><div className="seg"><button className={tool.off ? '' : 'on'} onClick={() => set({ tool: { ...tool, off: false } })}>{t(['Boya', 'Paint'])}</button><button className={tool.off ? 'on' : ''} onClick={() => set({ tool: { ...tool, off: true } })}>{t(['Sil', 'Erase'])}</button></div><span>{t(['Fırça', 'Brush'])}</span><div className="seg">{([[0, ['Küçük', 'Small']], [36, ['Orta', 'Medium']], [72, ['Büyük', 'Large']]] as [number, [string, string]][]).map(q => <button key={q[0]} className={r === q[0] ? 'on' : ''} onClick={() => set({ tool: { ...tool, r: q[0] } })}>{t(q[1])}</button>)}</div><button className="btn s" disabled={!n} onClick={() => edit(p => ({ ...p, terrain: { ...p.terrain, cut: undefined }, objs: p.objs.map(o => o.d.caulk?.length && !o.locked ? { ...o, d: { ...o.d, caulk: [] } } : o) }))}><Icon n="trash" s={15} />{t(['Hepsini sil', 'Erase all'])}</button><button className="btn s pri" onClick={() => set({ tool: { k: 'select' } })}>{t(['Bitir', 'Finish'])}</button></div>
}
/** while a line is drawn */
export function LineBar() {
  const t = useT(), tool = useS(s => s.tool); if (tool.k !== 'line') return null
  const bend = tool.d.bend ?? (flows(tool.t) ? 100 : 0), n = tool.pts.length, put = (b: number) => set({ tool: { ...tool, d: { ...tool.d, bend: b } } })
  return <div className="linebar"><b>{t(tool.t === 'road' ? ['Yol', 'Road'] : tool.t === 'river' ? ['Nehir', 'River'] : tool.t === 'border' ? ['Görünmez duvar', 'Invisible wall'] : tool.t === 'edge' ? ['Harita biçimi', 'Map outline'] : LINES[tool.d.line]?.l ?? ['Duvar', 'Wall'])}</b>{tool.t === 'road' && <RoadTex short v={tool.d.tex ?? ''} on={v => set({ tool: { ...tool, d: { ...tool.d, tex: v } } })} />}<div className="seg"><button className={bend ? '' : 'on'} onClick={() => put(0)}>{t(['Köşeli', 'Corners'])}</button><button className={bend ? 'on' : ''} onClick={() => put(100)}>{t(['Kıvrımlı', 'Curved'])}</button></div>{bend > 0 && <label><input type="range" min={5} max={100} step={5} value={bend} aria-label={t(['Kıvrım', 'Bend'])} onChange={e => put(+e.target.value)} /></label>}<button className="btn s" disabled={!n} onClick={() => set({ tool: { ...tool, pts: tool.pts.slice(0, -1) } })}><Icon n="undo" s={15} />{t(['Son nokta', 'Last point'])}</button><button className="btn s pri" disabled={n < 2} onClick={() => (window as any).feScene?.endLine()}>{t(['Bitir', 'Finish'])}</button></div>
}
void get
