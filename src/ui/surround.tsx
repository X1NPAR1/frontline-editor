/** Lays out the surroundings: one button, another try, and away again (core/surround.ts) */
import { useState } from 'react'
import { Icon } from './icons.tsx'
import { edit, get, toast, useS, useT } from './store.ts'
import { foot } from './scene.ts'
import { SURDEF, SURLOOKS, surLook, surround, unsurround, untouched } from '../core/surround.ts'
import type { SurOpt } from '../core/surround.ts'
import { worldPos } from '../core/world.ts'

let last: SurOpt = SURDEF, lastHere = false
const PARTS: [keyof SurOpt, [string, string], [string, string], [string, string]][] = [
  ['ground', ['Zemin', 'Ground'], ['Boyansın', 'Is painted'], ['Kalsın', 'Stays']], ['trees', ['Ağaç', 'Trees'], ['Dikilsin', 'Are planted'], ['Dikilmesin', 'Not planted']], ['low', ['Ot ve çalı', 'Grass and bushes'], ['Serpilsin', 'Are sown'], ['Serpilmesin', 'Not sown']],
  ['things', ['Eşya', 'Things'], ['Konsun', 'Are placed'], ['Konmasın', 'Not placed']], ['fence', ['Çit', 'Fences'], ['Çekilsin', 'Are drawn'], ['Çekilmesin', 'Not drawn']],
]
export function Surround() {
  const t = useT(), p = useS(s => s.p), sel = useS(s => s.sel), [o, so] = useState(last), [here, sh] = useState(lastHere), [busy, sb] = useState(false), done = !!p.terrain.auto?.length || p.objs.some(untouched), one = sel.length ? p.objs.filter(q => sel.includes(q.id)) : []; if (p.base) return null
  const put = (c: Partial<SurOpt>) => so(last = { ...o, ...c }), place = (): SurOpt['at'] | null => { if (!here) return undefined; if (!one.length) { toast('Önce haritadan bir ev ya da eşya seç.', 'Select a house or a thing on the map first.', true); return null } const g = (window as any).feScene.g, P = one.map(q => worldPos(g, q)), x = P.reduce((a, q) => a + q[0], 0) / P.length, y = P.reduce((a, q) => a + q[1], 0) / P.length; return [x, y, Math.max(1100, ...P.map(q => Math.hypot(q[0] - x, q[1] - y) + 900))] }
  const run = (c: Partial<SurOpt> = {}) => { const at = place(); if (at === null) return; const q = { ...o, ...c }; so(last = q); sb(true); setTimeout(() => { try { let n = 0; edit(p => { const r = surround(p, { ...q, at }, foot); n = r.objs.filter(untouched).length; return r }); if (n) toast('Çevre düzenlendi. Beğenmezsen “Başka düzen dene” ya da Ctrl+Z.', 'The surroundings are laid out. Not what you want? “Try another” or Ctrl+Z.') } finally { sb(false) } }, 30) }
  return <section className="surr"><h3>{t(['Çevreyi program düzenlesin', 'Let the program lay out the surroundings'])}</h3><p className="tip">{t(['Evlerine, yollarına ve duvarlarına bakar; zemini, ağaçları, otları ve eşyaları ona göre yerleştirir. Senin koyduğun hiçbir şeye dokunmaz.', 'It goes by your houses, roads and walls and places ground, trees, grass and things to match. Nothing you placed is touched.'])}</p>
    <div className="cards c2">{SURLOOKS.map(([k, l, s]) => <button key={k} className={'card surc' + (o.look === k ? ' on' : '')} title={t(s)} onClick={() => put({ look: k })}><b>{t(l)}</b><small>{k ? t(s) : t(s) + ': ' + t(SURLOOKS.find(q => q[0] === surLook(p))![1]).toLocaleLowerCase()}</small></button>)}</div>
    <label className="f"><span>{t(['Ne kadar dolu olsun', 'How full'])}</span><div className="seg">{([[0, ['Sade', 'Plain']], [1, ['Orta', 'Medium']], [2, ['Dolu', 'Full']]] as [0 | 1 | 2, [string, string]][]).map(([k, l]) => <button key={k} className={o.much === k ? 'on' : ''} onClick={() => put({ much: k })}>{t(l)}</button>)}</div></label>
    <label className="f"><span>{t(['Nerede', 'Where'])}</span><div className="seg"><button className={here ? '' : 'on'} onClick={() => sh(lastHere = false)}>{t(['Bütün harita', 'Whole map'])}</button><button className={here ? 'on' : ''} title={t(['Haritada seçtiğin evin ya da eşyanın çevresi', 'Round the house or thing you selected on the map'])} onClick={() => sh(lastHere = true)}>{t(['Seçilenin çevresi', 'Round the selection'])}</button></div></label>
    {PARTS.map(([k, l, a, b]) => <label className="f" key={k}><span>{t(l)}</span><div className="seg">{[true, false].map(v => <button key={String(v)} className={!!o[k] === v ? 'on' : ''} onClick={() => put({ [k]: v })}>{t(v ? a : b)}</button>)}</div></label>)}
    <div className="btns"><button className="btn go" disabled={busy} onClick={() => run()}><Icon n="tree" s={16} />{t(busy ? ['Düzenleniyor…', 'Working…'] : done ? ['Yeniden düzenle', 'Lay out again'] : ['Çevreyi düzenle', 'Lay out the surroundings'])}</button>{done && <button className="btn" disabled={busy} onClick={() => run({ seed: 1 + o.seed % 99 })}><Icon n="turn" s={16} />{t(['Başka düzen dene', 'Try another'])}</button>}{done && <button className="btn" disabled={busy} onClick={() => { const at = place(); if (at !== null) edit(p => unsurround(p, at)) }}><Icon n="trash" s={16} />{t(['Program düzenini kaldır', 'Take it away'])}</button>}</div>
  </section>
}
