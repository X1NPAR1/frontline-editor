/** Fields of a shot or a blast that are set on the map: what disappears, and the small area in which people die. */
import { isJunk, junkModel, killArea } from '../core/blast.ts'
import { newObj } from '../core/defaults.ts'
import type { Field, L } from '../core/schema.ts'
import type { Scene } from './scene.ts'
import { Modal, FieldRow, back, objName } from './fields.tsx'
import { Icon } from './icons.tsx'
import { edit, get, obj, set, toast, useS, useT } from './store.ts'
const scene = () => (window as any).feScene as Scene | undefined
/** shows a thing on the map, inside its house and storey. The map page may have to be built first */
function visit(id: string, then: () => void, n = 0) { if (!n) set({ view: 'map', tool: { k: 'select' } }); setTimeout(() => { const s = scene(), o = obj(id); if (get().view !== 'map') return; if (n < 40 && (!s || s.stop || o && !s.live.has(id))) { visit(id, then, n + 1); return } s?.visit(id); then() }, 80) }
const N: [RegExp, L][] = [[/radio/, ['Telsiz', 'Radio']], [/bulb|lamp|light|candle/, ['Lamba', 'Lamp']], [/couch/, ['Koltuk', 'Couch']], [/bookshelf|bookshelv/, ['Kitaplık', 'Bookshelf']], [/bookopen|bookrow/, ['Kitap', 'Books']], [/pic|artillerymap/, ['Resim, harita', 'Picture']], [/clock/, ['Saat', 'Clock']], [/stove/, ['Soba', 'Stove']], [/pot|pan/, ['Tencere', 'Pot']], [/bottle/, ['Şişe', 'Bottle']], [/chair/, ['Sandalye', 'Chair']], [/table/, ['Masa', 'Table']], [/desk/, ['Yazı masası', 'Desk']], [/cabinet|armoir|dresser|locker/, ['Dolap', 'Cupboard']], [/bed/, ['Yatak', 'Bed']], [/crate/, ['Sandık', 'Crate']], [/barrel/, ['Varil', 'Barrel']], [/tub$/, ['Küvet', 'Bathtub']], [/sink/, ['Lavabo', 'Sink']], [/toilet/, ['Tuvalet', 'Toilet']], [/vase/, ['Vazo', 'Vase']], [/bust|pedist|armorsuit/, ['Heykel', 'Statue']], [/phone/, ['Telefon', 'Telephone']], [/refriger/, ['Buzdolabı', 'Refrigerator']], [/gascan/, ['Benzin bidonu', 'Fuel can']], [/beam|plank/, ['Kalas', 'Plank']], [/brick/, ['Tuğla', 'Bricks']], [/stretcher/, ['Sedye', 'Stretcher']]]
/** a readable name for a piece of furniture */
export const junkLabel = (k: string): L => { const o = obj(k.split(':')[0]); if (!isJunk(k)) return o ? [objName(o), objName(o)] : ['Silinmiş eşya', 'Deleted thing']; const m = junkModel(k); return N.find(q => q[0].test(m.toLowerCase()))?.[1] ?? [m.replace(/_/g, ' '), m.replace(/_/g, ' ')] }
/** back from the map to the page the field stands on */
const home = () => { const { view, inside, floor, sel } = get(); return () => { back.on = view === 'story'; set({ tool: { k: 'select' }, view, inside, floor, sel }) } }
export function JunkField({ f, v, on, all }: { f: Field; v: any; on: (v: any) => void; all: any }) {
  const t = useT(), l = (v ?? []) as string[], M = new Map<string, string[]>(); for (const k of l) { const n = t(junkLabel(k)); M.set(n, [...M.get(n) ?? [], k]) }
  return <div className="f col"><span className="lb" title={t(f.help)}>{t(f.l)}{l.length > 0 && ` (${l.length})`}</span><div className="chips wrap refs">{[...M].map(([n, k]) => <span key={n} className="chip"><span>{n}{k.length > 1 && ` ×${k.length}`}</span><button className="ib s" title={t(['Silinmesin', 'Keep it'])} onClick={() => on(l.filter(q => !k.includes(q)))}><Icon n="x" s={12} /></button></span>)}
    <button className="addref" onClick={() => { const b = home(); visit(String(all.m || all.p || '').split(':')[0], () => set({ tool: { k: 'junk', ids: l, on, back: b } })) }}><Icon n="pick" s={14} />{t(l.length ? ['Seçimi değiştir', 'Change the choice'] : ['Eşyaları haritada seç', 'Choose things on the map'])}</button></div></div>
}
export function KillField({ f, v, on, all }: { f: Field; v: any; on: (v: any) => void; all: any }) {
  const t = useT(), o = useS(s => s.p.objs).find(q => q.id === v), zones = useS(s => s.p.objs).filter(q => q.t === 'zone')
  const show = (id: string) => visit(id, () => set({ sel: [id] })), put = () => { const k = killArea(get().p, String(all.p ?? ''), String(all.m ?? '')); if (!k) { toast('Önce hedefi seç.', 'Choose the target first.', true); return } let id = ''; edit(p0 => { const q = { ...p0 }, z = newObj(q, 'zone', k.o.p, k.o.yaw, k.d, t(['Patlama alanı', 'Blast area'])); id = z.id; return { ...q, objs: [...q.objs, z] } }); on(id); show(id); toast('Kareyi oklarla taşı, boyunu sağdaki Genişlik ve Uzunluk ile ayarla.', 'Move the square with its arrows, set its size with Width and Length on the right.') }
  return <div className="f col"><span className="lb" title={t(f.help)}>{t(f.l)}</span><div className="chips wrap refs">{o ? <><span className="chip"><button onClick={() => show(o.id)}>{objName(o)}</button><button className="ib s" title={t(['Kaldır', 'Remove'])} onClick={() => on('')}><Icon n="x" s={12} /></button></span><button className="addref" onClick={() => show(o.id)}><Icon n="move" s={14} />{t(['Haritada ayarla', 'Set it on the map'])}</button></> : <><button className="addref" onClick={put}><Icon n="zone" s={14} />{t(['Öldüren kareyi koy', 'Place the deadly square'])}</button>{zones.length > 0 && <select value="" aria-label={t(['Var olan bölgeyi kullan', 'Use a zone you have'])} onChange={e => on(e.target.value)}><option value="">{t(['Var olan bölgeyi kullan…', 'Use a zone you have…'])}</option>{zones.map(z => <option key={z.id} value={z.id}>{objName(z)}</option>)}</select>}</>}</div><p className="ahint">{t(f.help)}</p></div>
}
/** the settings of one shot, opened from the scene strip */
export function BlastModal({ fs, a, on, close }: { fs: Field[]; a: Record<string, any>; on: (c: Record<string, any>) => void; close: () => void }) {
  const t = useT(), hid = useS(s => s.tool.k === 'junk' || s.view !== 'map'); if (hid) return null
  const all = { ...Object.fromEntries(fs.map(f => [f.k, f.def])), ...a }
  return <Modal title={t(['Patlayınca ne olsun?', 'What does the blast do?'])} onClose={close} foot={<button className="btn go" onClick={close}>{t(['Tamam', 'Done'])}</button>}><div className="blastset">{fs.map(f => <FieldRow key={f.k} f={f} v={all[f.k]} all={all} on={v => on({ [f.k]: v })} />)}</div></Modal>
}
