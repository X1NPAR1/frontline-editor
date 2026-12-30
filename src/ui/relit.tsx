/** The light of a ready map: sun, sky, lamps. The map keeps its own light until something is changed here. */
import { useEffect, useState } from 'react'
import { lightOf, relitOf } from '../core/lightset.ts'
import type { Relit } from '../core/lightset.ts'
import type { Field } from '../core/schema.ts'
import { Fields } from './fields.tsx'
import { Icon } from './icons.tsx'
import { call, edit, toast, useS, useT } from './store.ts'

type L = [string, string]
const T = (k: string, l: L, help?: L): Field => ({ k, l, f: 'range', def: 1, min: 0, max: 3, step: .05, ...(help ? { help } : {}) })
const MOODS: { l: L; v: Relit }[] = [
  { l: ['Sabah', 'Morning'], v: { suncolor: '#ffbb6b', sunpitch: 18, ambcolor: '#bfd6ff' } }, { l: ['Öğle', 'Noon'], v: { suncolor: '#fff1d6', sunpitch: 62, sun: 1.3, ambcolor: '#dceaff' } }, { l: ['Kapalı', 'Overcast'], v: { sun: .5, suncolor: '#d8dbe0', amb: 1.4, ambcolor: '#c9d0da' } },
  { l: ['Akşam', 'Evening'], v: { suncolor: '#ff8a4a', sunpitch: 10, sun: .8, ambcolor: '#9c9fc8' } }, { l: ['Gece', 'Night'], v: { sun: .25, suncolor: '#93a6e0', amb: .4, ambcolor: '#5a5a9e', lamps: 1.3 } }]
export function RelitSet() {
  const t = useT(), base = useS(s => s.p.base)!, r = useS(s => s.p.env.relit), [own, so] = useState<ReturnType<typeof lightOf> | null>(null), [busy, sb] = useState(-1), [shown, ss] = useState('null')
  useEffect(() => { let on = true; call('baseLight', base).then(q => { if (on) so(q) }); return () => { on = false } }, [base]); useEffect(() => window.fe.on('relit', (f: number) => sb(v => v < 0 ? v : f)), [])
  const want = relitOf(r), key = JSON.stringify(want), put = (c: any, k?: string) => edit(p => { const n = relitOf({ ...(p.env.relit ?? {}), ...c }), { relit: _r, ...e } = p.env; return { ...p, env: n ? { ...e, relit: n } : e } as typeof p }, k)
  const show = async (q: Relit | null) => { if (busy >= 0) return; sb(0); const l: Uint8Array[] | null = await call('relit', base, q); sb(-1); if (!l) { toast('Işık hesaplanamadı. Derleme sürüyorsa bitmesini bekle.', 'The light could not be worked out. If a build is running, wait for it.', true); return } ;(window as any).feScene?.relight(l); (window as any).feScene?.tintBase(true); ss(JSON.stringify(q)) }
  if (!own) return null
  return <section className="relit"><h3>{t(['Haritanın ışığı', 'Light of the map'])}</h3><p className="tip">{t(['Bu harita kendi ışığıyla gelir. Güneşi, gölgeyi ve lambaları buradan değiştir, sonra “Işığı göster” de.', 'This map comes with its own light. Change the sun, the shadows and the lamps here, then choose “Show the light”.'])}</p>
    <div className="chips">{MOODS.map(m => <button key={m.l[0]} className={key === JSON.stringify(relitOf(m.v)) ? 'on' : ''} onClick={() => edit(p => ({ ...p, env: { ...p.env, relit: relitOf(m.v) } }) as typeof p)}>{t(m.l)}</button>)}</div>
    <Fields fs={[T('bright', ['Bütün haritanın parlaklığı', 'Brightness of the whole map'], ['1: olduğu gibi. 2: iki kat aydınlık.', '1: as it is. 2: twice as bright.']), T('sun', ['Güneşin gücü', 'Strength of the sun']), { k: 'suncolor', l: ['Güneşin rengi', 'Colour of the sun'], f: 'color', def: own.suncolor }, { k: 'sunyaw', l: ['Güneşin yönü', 'Direction of the sun'], f: 'range', def: own.sunyaw, min: 0, max: 359, step: 5, unit: '°' }, { k: 'sunpitch', l: ['Güneşin yüksekliği', 'Height of the sun'], f: 'range', def: own.sunpitch, min: 5, max: 90, step: 1, unit: '°' }, T('amb', ['Gölgelerin aydınlığı', 'Light in the shadows']), { k: 'ambcolor', l: ['Gölgelerin rengi', 'Colour of the shadows'], f: 'color', def: own.ambcolor }, T('lamps', ['Lambaların gücü', 'Strength of the lamps'])]} d={{ ...own, bright: 1, sun: 1, amb: 1, lamps: 1, ...want }} on={(c, k) => put(c, k)} />
    {busy >= 0 ? <p className="dim">{t([`Işık hesaplanıyor… %${Math.round(busy * 100)}`, `Working out the light… ${Math.round(busy * 100)}%`])}</p> : <>{key !== shown && <button className="btn go" onClick={() => show(want)}><Icon n="light" s={16} />{t(['Işığı göster', 'Show the light'])}</button>}{want && <button className="btn" onClick={() => { edit(p => { const { relit: _r, ...e } = p.env; return { ...p, env: e } as typeof p }); if (shown !== 'null') show(null) }}><Icon n="undo" s={16} />{t(['Özgün ışığa dön', 'Back to the original light'])}</button>}</>}
    <p className="tip">{t(['Hesap ilk seferinde bir iki dakika sürer. “Oyna” aynı ışığı kullanır, yeniden hesaplamaz.', 'The first time it takes a minute or two. “Play” uses the same light and does not work it out again.'])}</p></section>
}
