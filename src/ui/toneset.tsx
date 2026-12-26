/** Sirens, radios and calls that start with an alarm: one card for each sound, ready ones from the original game to add with a click. */
import { useState } from 'react'
import { TONE, TONESETS, toneName, toneOf, toneWhen } from '../core/tones.ts'
import type { Tone } from '../core/tones.ts'
import { FieldRow, hear, refName } from './fields.tsx'
import { Icon } from './icons.tsx'
import { useT } from './store.ts'
export function ToneList({ v, on }: { v: Tone[]; on: (l: Tone[], k?: string) => void }) {
  const t = useT(), l = v ?? [], [open, so] = useState(-1), [more, sm] = useState(-1), put = (i: number, c: Tone, k?: string) => on(l.map((q, j) => j === i ? { ...q, ...c } : q), k)
  const add = (d: Tone) => { on([...l, toneOf(d)]); so(l.length) }
  return <div className="tones">{l.map((q, i) => { const d = toneOf(q), row = (f: typeof TONE[0]) => <FieldRow key={f.k} f={f} v={d[f.k]} all={d} on={(x, k) => put(i, { [f.k]: x }, k && 'tone' + i + k)} />; return <div key={i} className={'tone' + (open === i ? ' open' : '')}><div className="toneh"><button className="ib" title={t(['Dinle', 'Listen'])} onClick={() => hear(d.snd)}><Icon n="play" s={14} /></button><button className="grow" aria-expanded={open === i} onClick={() => so(open === i ? -1 : i)}><b>{t(toneName(d.snd))}</b><small>{t(toneWhen(d, refName))}</small></button><button className="ib" title={t(['Kaldır', 'Remove'])} onClick={() => { on(l.filter((_, j) => j !== i)); so(-1) }}><Icon n="x" s={14} /></button></div>
    {open === i && <div className="toneb">{TONE.filter(f => !f.adv).map(row)}<button className="more" aria-expanded={more === i} onClick={() => sm(more === i ? -1 : i)}><Icon n={more === i ? 'up' : 'down'} s={14} />{t(['İnce ayar', 'Details'])}</button>{more === i && TONE.filter(f => f.adv).map(row)}</div>}</div> })}
    {l.length < 8 && <select className="toneadd" value="" aria-label={t(['Ses ekle', 'Add a sound'])} onChange={e => { const k = e.target.value; if (k === 'own') add({ snd: '', how: 'once' }); else add(TONESETS[+k].d) }}><option value="">{t(['+ Ses ekle: siren, anons, radyo…', '+ Add a sound: siren, call, radio…'])}</option>{TONESETS.map((q, i) => <option key={i} value={i}>{t(q.l)}</option>)}<option value="own">{t(['Başka bir ses ya da kendi dosyam…', 'Another sound or my own file…'])}</option></select>}</div>
}
