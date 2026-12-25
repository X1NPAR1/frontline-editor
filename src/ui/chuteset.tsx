/** The jump of a paratrooper or of the player: where the plane comes from, where it goes and where they come down. */
import { newObj } from '../core/defaults.ts'
import type { L, Obj, Vec } from '../core/schema.ts'
import { ownSpots } from '../core/chute.ts'
import { Icon } from './icons.tsx'
import { T, edit, get, set, t2, useS, useT } from './store.ts'

/** the next click on the map is a place of this jump */
function ask(id: string, k: 'cfrom' | 'cto' | 'cland') {
  const NAME: Record<string, L> = { cfrom: ['Uçak buradan gelir', 'Plane comes from here'], cto: ['Uçak buraya gider', 'Plane flies here'], cland: ['İniş yeri', 'Landing place'] }
  set({ tool: { k: 'ask', to: ['point'], ghost: { t: 'point', d: {} }, done: r => {
    edit(p0 => { const p = { ...p0 }, put = (i: string) => (o: Obj) => o.id === id ? { ...o, d: { ...o.d, [k]: k === 'cland' ? [...(o.d.cland ?? []).filter((q: string) => q !== i), i] : i } } : o; if (r.id) return { ...p, objs: p.objs.map(put(r.id)) }; const n = newObj(p, 'point', r.at as Vec, 0); n.name = T(NAME[k]); return { ...p, objs: [...p.objs.map(put(n.id)), n] } })
    if (k !== 'cland') set({ tool: { k: 'select' }, sel: [id] })
  } } })
}
/** the rings become points that can be dragged */
export function splitSpots(id: string) { let ids: string[] = []; edit(p => { const r = ownSpots(p, id, (x, y) => (window as any).feScene.g.at(x, y), T(['İniş yeri', 'Landing place'])); ids = r.ids; return r.p }); return ids }
export function ChuteSet({ o }: { o: Obj }) {
  const t = useT(), tool = useS(s => s.tool), objs = useS(s => s.p.objs), name = (i: string) => objs.find(q => q.id === i)?.name || '', B = ({ k, l, none }: { k: 'cfrom' | 'cto'; l: L; none: L }) => <div className="chr"><span>{t(l)}<small>{o.d[k] && objs.some(q => q.id === o.d[k]) ? name(o.d[k]) || t(['Seçtiğin yer', 'The place you chose']) : t(none)}</small></span><button className="btn s" onClick={() => ask(o.id, k)}><Icon n="pick" s={15} />{t(['Haritada göster', 'Show on the map'])}</button>{o.d[k] && <button className="ib s" title={t(['Kendiliğinden olsun', 'Let it choose'])} onClick={() => edit(p => ({ ...p, objs: p.objs.map(q => q.id === o.id ? { ...q, d: { ...q.d, [k]: '' } } : q) }))}><Icon n="x" s={13} /></button>}</div>
  const land = (o.d.cland ?? []).filter((i: string) => objs.some(q => q.id === i)).length
  return <section className="chset"><h3>{t(['Uçak ve iniş', 'Plane and landing'])}</h3>{tool.k === 'ask' && <p className="tip">{t(['Şimdi haritada yerine tıkla. Esc: bitir.', 'Now click the place on the map. Esc: done.'])}</p>}<B k="cfrom" l={['Nereden gelsin', 'Comes from']} none={o.t === 'player' ? ['Arkandan', 'From behind you'] : ['Arkalarından', 'From behind them']} /><B k="cto" l={['Nereye gitsin', 'Flies to']} none={['Baktığı yöne, dümdüz', 'Straight on, the way he faces']} />
    {o.t === 'soldier' && <div className="chr"><span>{t(['Nereye insinler', 'Where they land'])}<small>{land ? t([`${land} yer seçili, sırayla inerler`, `${land} places, they take turns`]) : t(['Bu noktanın çevresine', 'Around this spot'])}</small></span><button className="btn s" onClick={() => ask(o.id, 'cland')}><Icon n="plus" s={15} />{t(['Yer ekle', 'Add a place'])}</button>{!land && <button className="btn s" onClick={() => splitSpots(o.id)}><Icon n="move" s={15} />{t(['Tek tek ayarla', 'Set one by one'])}</button>}{!!land && <button className="ib s" title={t(['Yerleri kaldır', 'Clear the places'])} onClick={() => edit(p => ({ ...p, objs: p.objs.map(q => q.id === o.id ? { ...q, d: { ...q.d, cland: [] } } : q) }))}><Icon n="x" s={13} /></button>}</div>}
    <p className="tip">{t(['Haritadaki mavi çizgi uçağın yoludur, halkalar iniş yerleridir. Bir halkaya tıkla, sonra sürükle: o asker oraya iner.', 'The blue line on the map is the way of the plane, the rings are the landing places. Click a ring, then drag it: that man comes down there.'])}</p></section>
}
