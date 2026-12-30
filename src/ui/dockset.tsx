/** Lifts a building onto a raised floor with steps before its door. */
import { useState } from 'react'
import { dockUnder, lifted } from '../core/dock.ts'
import { bodOf } from '../core/cellar.ts'
import { newObj } from '../core/defaults.ts'
import { foot } from './scene.ts'
import type { Obj } from '../core/schema.ts'
import { Icon } from './icons.tsx'
import { T, edit, get, set, toast, useS, useT } from './store.ts'
type LL = [string, string]
/** looks a raised floor can have, as in the game */
export const DOCKS: { l: LL; s: LL; d: Record<string, any> }[] = [
  { l: ['Karlı tuğla peron', 'Snowy brick platform'], s: ['Tren garındaki gibi: üstü kar, kenarı paslı demir', 'As in the rail yard: snow on top, rusty iron along the edge'], d: { w: 320, l: 120, h: 56, tex: 'belgium/walls/brick@damagedwall1_p5', top: 'belgium/ground/snow@1024lightfill', rim: 'belgium/trim/metal@snow_bsmntwtrm', stside: 'r', stpos: 'a' } },
  { l: ['Beton peron', 'Concrete platform'], s: ['Depo ve istasyon önü', 'Before a store or a station'], d: { w: 448, l: 160, h: 56, tex: 'belgium/walls/concrete@bunkerext', top: 'normandy/floors/concrete@grayconc1', rim: 'industrial/metal@rusted_2', stside: 'lr' } },
  { l: ['Taş sahanlık', 'Stone landing'], s: ['Ev ve kilise kapısı önü', 'Before the door of a house or a church'], d: { w: 224, l: 112, h: 40, tex: 'normandy/walls/rock@normandy_wtorn1', top: 'austria/floors/brick@manor_cobblestone', stside: 'f', stw: 128 } },
  { l: ['Tahta rampa', 'Wooden dock'], s: ['Çiftlik ve ambar önü', 'Before a farm or a barn'], d: { w: 320, l: 128, h: 48, tex: 'austria/walls/wood@siding_camp', top: 'normandy/floors/wood@barnboard1', rim: 'normandy/trim/wood@trim_beam1', stside: 'l', strail: false } }]
export function DockSet({ o }: { o: Obj }) {
  const t = useT(), base = useS(s => s.p.base), [k, sk] = useState(+(get().p.season === 'winter' ? 0 : 2)); if (base || o.t === 'house' && (bodOf(o) || o.d.cellar)) return null
  const go = () => {
    const sc = (window as any).feScene, b = o.t === 'building' ? foot(o) : null, B: number[][] = o.t === 'building' ? sc?.bdoors.get(o.d.b) ?? [] : [], mid = (q: number[]): [number, number] => [(q[0] + q[3]) / 2, (q[1] + q[4]) / 2], { w: _w, l: _l, stside: _s, ...look } = DOCKS[k].d, U = dockUnder(o, b, B[0] ? mid(B[0]) : null, look.h, 128, B.filter(q => b && Math.min(mid(q)[0] - b[0], b[2] - mid(q)[0], mid(q)[1] - b[1], b[3] - mid(q)[1]) < 40 && q[2] < 60).map(mid)); let id = ''
    edit(p => { const n = { ...p }, d = newObj(n, 'block', U.p, U.yaw, { ...look, stside: 'f', ...U.d }, T(['Yükselti', 'Raised floor'])); id = d.id; return { ...n, objs: [...lifted(p.objs, o, b, look.h), d] } }); set({ sel: [id] }); toast('Bina yükseltinin üstüne oturdu. Boyunu ve merdivenini sağdan ayarla.', 'The building stands on a raised floor. Set its size and steps on the right.')
  }
  return <section><h3>{t(['Önüne yükselti', 'A raised floor before it'])}</h3><p className="tip">{t(['Binayı kaldırır, altına düz bir taban koyar. Kapının önünde yer ve basamaklı merdiven olur.', 'Lifts the building onto a flat floor, with room and steps before its door.'])}</p><select value={k} aria-label={t(['Nasıl olsun', 'Which look'])} onChange={e => sk(+e.target.value)}>{DOCKS.map((q, i) => <option key={i} value={i}>{t(q.l)}</option>)}</select><button className="btn" onClick={go}><Icon n="steps" s={16} />{t(['Yükseltinin üstüne koy', 'Put it on a raised floor'])}</button></section>
}
