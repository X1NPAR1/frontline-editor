/** Boulders: ready sizes on the palette, look and size of the one that is selected. */
import { ROCKS, ROCKSIZES, isRock, rockSeed } from '../core/rock.ts'
import type { Obj } from '../core/schema.ts'
import { Icon } from './icons.tsx'
import { Tex } from './panels.tsx'
import { setD, useS, useT } from './store.ts'
/** what a new boulder looks like */
export const rockD = (snow: boolean, d: Record<string, any>) => ({ shape: 'rock', tex: ROCKS[snow ? 4 : 0].sh, texs: .5, ...d })
export function RockSet({ o }: { o: Obj }) {
  const t = useT(); if (!isRock(o)) return null
  const m = Math.max(o.d.w, o.d.l), to = (n: number) => { const k = n / m; if (k > 0) setD([o.id], { w: Math.max(8, Math.round(o.d.w * k)), l: Math.max(8, Math.round(o.d.l * k)), h: Math.max(6, Math.round(o.d.h * k)) }, 'rock') }
  return <section className="lineset"><h3>{t(['Kayanın boyu', 'Size of the rock'])}</h3><label className="f"><span>{t(['Büyüt, küçült', 'Larger, smaller'])}</span><span className="in rng"><input type="range" min={24} max={1200} step={4} value={Math.min(1200, m)} onChange={e => to(+e.target.value)} /><em>{(m / 39.37).toFixed(1)} m</em></span></label>
    <p className="tip">{t(['Her yanı birlikte büyür. Yalnız enini, boyunu ya da yüksekliğini değiştirmek için haritadaki tutamaçları çek.', 'All of it grows together. To change only its width, length or height drag the handles on the map.'])}</p>
    <div className="btns"><button className="btn" onClick={() => setD([o.id], { rseed: rockSeed(o) % 9973 + 17 })}><Icon n="raise" s={16} />{t(['Başka bir biçim dene', 'Try another shape'])}</button></div>
    <h3>{t(['Hangi taş', 'Which stone'])}</h3><div className="cards c2">{ROCKS.map(q => <button key={q.sh} className={'card' + (o.d.tex === q.sh ? ' on' : '')} onClick={() => setD([o.id], { tex: q.sh, look: 'tex' })}><div className="thumb"><Tex sh={q.sh} /></div><span>{t(q.l)}</span></button>)}</div></section>
}
export const rockKinds = ROCKSIZES
export const useSnow = () => useS(s => s.p.season === 'winter')
