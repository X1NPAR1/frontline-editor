/** The shape of an area: a ready one, or drawn by hand. In the palette for the next one that is put, on the right for the chosen one. */
import { SHAPED, formD, formOf, ownForm } from '../core/area.ts'
import { LAKES } from '../core/lake.ts'
import type { Obj } from '../core/schema.ts'
import { Icon } from './icons.tsx'
import { LakePic } from './lakepic.tsx'
import { get, set, setD, useS, useT } from './store.ts'
import type { Tool } from './store.ts'
const Row = ({ cur, on, draw }: { cur: string; on: (k: string) => void; draw: string }) => { const t = useT(); return <div className="shapes outl lakes">{LAKES.map(q => <button key={q[0]} className={cur === q[0] ? 'on' : ''} aria-pressed={cur === q[0]} onClick={() => on(q[0])}><LakePic q={q} />{t(q[1])}</button>)}<button className={cur === 'draw' ? 'on' : ''} aria-pressed={cur === 'draw'} onClick={() => on('draw')}><Icon n="pen" s={22} />{draw}</button></div> }
/** the tool that puts a thing of this kind in the chosen shape */
export function shapeTool(t: string, d: Record<string, any>, name?: string, form = get().form[t] ?? ownForm(t)): Tool {
  const n = name ? { name } : {}; if (form === 'draw') { const { w: _w, l: _l, area: _a, round: _r, ...r } = d; return { k: 'line', t, d: r, pts: [], ...n } as Tool }
  return { k: 'place', t, d: form === ownForm(t) && !get().form[t] ? d : { ...d, ...formD(t, form, d) }, ...n } as Tool
}
/** which shape the next one gets */
export function NextShape({ t: kinds, what }: { t: string[]; what: [string, string] }) {
  const t = useT(), form = useS(s => s.form), cur = form[kinds[0]] ?? ownForm(kinds[0])
  const on = (k: string) => { const f = { ...get().form }; for (const q of kinds) f[q] = k; set({ form: f }); const a = get().tool; if ((a.k === 'place' || a.k === 'line') && kinds.includes(a.t)) set({ tool: shapeTool(a.t, a.d, (a as any).name) }) }
  return <div className="nextshape"><p className="tip">{t(what)}</p><Row cur={cur} on={on} draw={t(['Kendim çizeyim', 'Draw it myself'])} /></div>
}
/** the shape of the thing that is selected */
export function AreaShape({ o }: { o: Obj }) {
  const t = useT(), tool = useS(s => s.tool); if (!SHAPED.has(o.t)) return null
  const cur = tool.k === 'line' && tool.re === o.id ? 'draw' : formOf(o)
  return <section className="lineset"><h3>{t(['Alanın şekli', 'Shape of the area'])}</h3><Row cur={cur} draw={t(['Kendim çizeyim', 'Draw it myself'])} on={k => k === 'draw' ? set({ tool: { k: 'line', t: o.t, d: {}, pts: [], re: o.id } }) : setD([o.id], formD(o.t, k, o.d))} />
    <p className="tip">{t(cur === 'draw' ? ['Haritada yeni çevresini çiz. Ayarları ve olayları aynı kalır.', 'Draw its new outline on the map. Its settings and events stay.'] : o.d.area ? ['Haritadaki sarı topları çek: köşe yer değiştirir. Küçük mavi topu çekersen yeni köşe olur, sarı topa çift tıklarsan köşe silinir.', 'Pull the yellow balls on the map to move a corner. A small blue ball makes a new corner, a double click on a yellow one removes it.'] : ['Hazır bir şekil seç ya da çevresini kendin çiz.', 'Choose a ready shape or draw the outline yourself.'])}</p></section>
}
