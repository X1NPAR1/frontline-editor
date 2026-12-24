/** First steps: the program shows how to make, light and build a small mission. */
import { useEffect, useState } from 'react'
import { newProject } from '../core/defaults.ts'
import type { L } from '../core/schema.ts'
import { Icon } from './icons.tsx'
import { get, load, obj, set, useS, useT } from './store.ts'
interface Step { t: L; s: L; go?: () => void; ok?: () => boolean; mark?: string; todo?: L }
const has = (f: (o: any) => boolean) => get().p.objs.some(f)
const own = (t: string[]) => has(o => t.includes(o.t))
let w0 = ''
const sizes = () => JSON.stringify(get().p.objs.filter(o => ['house', 'building'].includes(o.t)).map(o => [o.p, o.yaw, o.d.w, o.d.l, o.d.fl, o.d.sx, o.d.sy, o.d.sz]))
export const STEPS: Step[] = [
  { t: ['Haritada gezinme', 'Moving around'], s: ['Sağ tuşu basılı tutup sürükle: kay. Tekerlek: yaklaş, uzaklaş. Orta tuş: etrafında dön. Sarı adamı haritaya bırakırsan içinde yürürsün.', 'Hold the right button and drag to slide. The wheel zooms. The middle button turns the view. Drop the yellow figure on the map to walk in it.'], go: () => set({ view: 'map', tab: 'build', tool: { k: 'select' }, modal: '' }) },
  { t: ['Bina koy', 'Place a building'], s: ['Soldaki listeden bir binaya tıkla, sonra haritada istediğin yere tıkla. İçi döşeli gelir, siperleri kendiliğinden konur.', 'Click a building in the list, then click on the map. It comes furnished and with cover.'], go: () => set({ tab: 'build' }), ok: () => own(['house', 'building']), mark: '.cards .card', todo: ['Bir bina koyunca devam ederiz.', 'We go on when a building stands.'] },
  { t: ['Büyüt, taşı, döndür', 'Stretch, move, turn'], s: ['Seçili binada renkli tutamaklar var. Ok taşır, küp uzatır, halka döndürür. Kırmızı X, yeşil Y, mavi yükseklik.', 'A selected building has coloured handles. Arrows move, cubes stretch, the ring turns. Red is X, green is Y, blue is height.'], go: () => { w0 = sizes(); const o = get().p.objs.find(q => ['house', 'building'].includes(q.t)); if (o) set({ sel: [o.id], tool: { k: 'select' } }) }, ok: () => sizes() !== w0, todo: ['Tutamaklardan birini çek.', 'Pull one of the handles.'] },
  { t: ['Asker koy', 'Place soldiers'], s: ['Bir Alman seç ve binanın yanına koy. Kaç kişi olacakları ve ne yapacakları sağdaki panelde.', 'Pick a German and place him near the building. The panel on the right sets how many they are and what they do.'], go: () => set({ tab: 'soldier', sel: [] }), ok: () => own(['soldier']), mark: '.cards .card', todo: ['Bir asker koyunca devam ederiz.', 'We go on when a soldier stands.'] },
  { t: ['Emir ver', 'Give an order'], s: ['Askeri seç, gideceği yere sağ tıkla. Aynı noktadan devam edip birden çok yere bağlayabilirsin.', 'Select the soldier and right click where he should go. You can link one point to several others.'], go: () => { const o = get().p.objs.find(q => q.t === 'soldier'); set({ tool: { k: 'select' }, sel: o ? [o.id] : [] }) }, ok: () => own(['wp']), todo: ['Haritada bir yere sağ tıkla.', 'Right click somewhere on the map.'] },
  { t: ['Işık ve hava', 'Light and weather'], s: ['Hazır bir hava seç. Güneş yönü, gölge aydınlığı ve gölge kalitesi aynı yerdedir. Gölgeleri program hesaplar.', 'Choose a ready weather. Sun direction, shadow brightness and shadow quality are in the same place. The program computes the shadows.'], go: () => set({ sel: [], view: 'mission' }) },
  { t: ['Senaryo', 'Scenario'], s: ['“Şu olunca şunları yap” kartları burada. Hazır sahneler düğmesi konvoy, Tiger pususu ve kovalama gibi sahneleri tek tıkla kurar.', 'Cards of the kind “when this happens, do that”. The ready scenes set up a convoy, a Tiger ambush or a chase with one click.'], go: () => set({ view: 'story' }) },
  { t: ['Derle ve oyna', 'Build and play'], s: ['Sarı Oyna düğmesine bas. Program sırayla haritayı kurar, görüş alanlarını hesaplar, ışığı ve gölgeyi pişirir, asker yollarını bağlar ve oyunu açar. Küçük haritada hızlı derleme yaklaşık 1-2 dakika sürer; son kalite daha uzundur.', 'Press the yellow Play button. The program builds the map, computes what is visible, bakes light and shadow, links the paths and starts the game. A small map takes about 1-2 minutes in the fast build, final quality takes longer.'], go: () => set({ view: 'map' }), mark: '.btn.play' }
]
export const tourSeen = () => localStorage.getItem('fe_tour') === '1'
export const startTour = () => { const p = newProject(); p.map = 'fe_ilk'; load(p); set({ modal: '', tour: 0 }) }
export function Tour() {
  const t = useT(), i = useS(s => s.tour), modal = useS(s => s.modal), p = useS(s => s.p), [open, so] = useState(true), [, re] = useState(0), S = STEPS[i], ok = !S?.ok || S.ok(), end = () => { localStorage.setItem('fe_tour', '1'); set({ tour: -1 }) }
  useEffect(() => { if (S) { S.go?.(); so(true); re(n => n + 1) } }, [i])
  useEffect(() => { const e = S?.mark ? document.querySelector(S.mark) : null; e?.classList.add('tourmark'); return () => e?.classList.remove('tourmark') }, [i, p, modal])
  if (!S || modal) return null
  if (!open) return <button className="tourpill" onClick={() => so(true)}>{t(['Tanıtım', 'Tour'])} {i + 1}/{STEPS.length}</button>
  return <div className={"tour" + (S.mark || i !== 5 ? "" : " side")} role="dialog" aria-label={t(S.t)}><div className="tbar"><i style={{ width: (i + 1) / STEPS.length * 100 + '%' }} /></div><small>{t(['Adım', 'Step'])} {i + 1} / {STEPS.length}</small><h3>{t(S.t)}</h3><p>{t(S.s)}</p>{S.todo && <p className={ok ? 'tok' : 'twait'}>{ok ? <><Icon n="check" s={15} /> {t(['Oldu.', 'Done.'])}</> : t(S.todo)}</p>}
    <div className="trow"><button className="btn" onClick={end}>{t(['Bitir', 'Leave'])}</button><button className="btn" onClick={() => so(false)}>{t(['Küçült', 'Hide'])}</button><span />{i > 0 && <button className="btn" onClick={() => set({ tour: i - 1 })}>{t(['Geri', 'Back'])}</button>}<button className={'btn' + (ok ? ' play' : '')} onClick={() => i + 1 < STEPS.length ? set({ tour: i + 1 }) : end()}>{t(ok ? i + 1 < STEPS.length ? ['Devam', 'Next'] : ['Tamam', 'Finish'] : ['Atla', 'Skip'])}</button></div></div>
}
