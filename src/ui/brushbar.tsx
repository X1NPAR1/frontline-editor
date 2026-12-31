/** The brush for the ground, in the upper right corner of the map while one raises, lowers or paints. */
import { FORMS, brushLine } from '../core/brushform.ts'
import type { Brush } from '../core/brushform.ts'
import { Fields } from './fields.tsx'
import { Icon } from './icons.tsx'
import { IconBtn, Pills } from './kit.tsx'
import { set, useS, useT } from './store.ts'
export const SCULPT: ['up' | 'down' | 'flat' | 'smooth', [string, string], string][] = [['up', ['Yükselt', 'Raise'], 'raise'], ['down', ['Alçalt', 'Lower'], 'lower'], ['flat', ['Düzle', 'Flatten'], 'flat'], ['smooth', ['Yumuşat', 'Smooth'], 'smooth']]
const Pic = ({ b }: { b: Pick<Brush, 'f' | 'a'> }) => <svg width="26" height="26" viewBox="-13 -13 26 26" aria-hidden><path d={brushLine({ r: 11, f: b.f, a: b.a }, 40).map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + (-q[1]).toFixed(1)).join('') + 'Z'} fill="currentColor" fillOpacity=".28" stroke="currentColor" strokeWidth="1.500" strokeLinejoin="round" /></svg>
export function BrushBar() {
  const t = useT(), tool = useS(s => s.tool), b = useS(s => s.brush), put = (c: Partial<Brush>) => set({ brush: { ...b, ...c } }); if (tool.k !== 'sculpt' && tool.k !== 'paint') return null
  return <section className="brushbar" aria-label={t(['Fırça', 'Brush'])}><header><b>{t(tool.k === 'paint' ? ['Zemini boya', 'Paint the ground'] : ['Zemini şekillendir', 'Shape the ground'])}</b><IconBtn l={['Bitir', 'Finish']} icon="x" on={() => set({ tool: { k: 'select' } })} /></header>
    {tool.k === 'sculpt' && <div className="shapes four4">{SCULPT.map(([m, l, i]) => <button key={m} className={tool.m === m ? 'on' : ''} aria-pressed={tool.m === m} onClick={() => set({ tool: { k: 'sculpt', m } })}><Icon n={i} s={20} />{t(l)}</button>)}</div>}
    <Fields fs={[{ k: 'r', l: ['Fırça boyu', 'Brush size'], f: 'range', def: 400, min: 150, max: 2000, step: 50, unit: 'birim' }, { k: 's', l: ['Güç', 'Strength'], f: 'range', def: 40, min: 5, max: 100, step: 5, unit: '%' }]} d={b} on={put} />
    <span className="blab">{t(['Fırçanın biçimi', 'Form of the brush'])}</span><div className="shapes four4">{FORMS.map(([f, l]) => <button key={f} className={b.f === f ? 'on' : ''} aria-pressed={b.f === f} onClick={() => put({ f })}><Pic b={{ f, a: 0 }} />{t(l)}</button>)}</div>
    {b.f !== 'round' && <Fields fs={[{ k: 'a', l: ['Fırçayı çevir', 'Turn the brush'], f: 'range', def: 0, min: 0, max: 345, step: 15, unit: '°' }]} d={b} on={put} />}
    {!(tool.k === 'sculpt' && tool.m === 'smooth') && <div className="brow"><span>{t(['Kenarı', 'Its edge'])}</span><Pills v={b.hard ? 1 : 0} on={k => put({ hard: !!k })} opts={[[0, ['Yumuşak insin', 'Fades out']], [1, ['Keskin olsun', 'Stays sharp']]]} /></div>}</section>
}
