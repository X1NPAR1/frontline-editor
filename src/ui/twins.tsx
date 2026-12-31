/** Shows on a scene or an event what is done twice and what else starts at the same moment. */
import { useMemo } from 'react'
import { applyFix, fix } from '../core/fixes.ts'
import { slips } from '../core/storycheck.ts'
import type { Slip } from '../core/storycheck.ts'
import { mates, twinText, twins } from '../core/twice.ts'
import type { Twin } from '../core/twice.ts'
import type { Ev, Project } from '../core/schema.ts'
import { Icon } from './icons.tsx'
import { edit, set, toast, useS, useT } from './store.ts'
/** several places of the screen ask for the same: it is worked out once for each state of the project */
function shared<T>(f: (p: Project) => T) { let was: any[] = [], got: T; return (p: Project) => { const k = [p.events, p.scenes, p.objs, p.talks, p.whole]; if (!got || k.some((v, i) => v !== was[i])) { got = f(p); was = k } return got } }
const allTwins = shared(twins), allSlips = shared(slips)
/** the doubles of one event; empty when all is well */
export function useTwins(ev?: string): Twin[] { const p = useS(s => s.p), all = allTwins(p); return ev ? all.filter(t => t.at.some(s => s.ev === ev)) : all }
/** the slips of the scenario, see storycheck.ts */
export function useSlips(ev?: string): Slip[] { const p = useS(s => s.p), all = allSlips(p); return ev ? all.filter(s => s.ev === ev) : all }
const open = (e: Ev) => e.scene ? set({ view: 'map', sel: [], tool: { k: 'select' }, scn: { id: e.scene, m: 'next', rest: [] } }) : set({ view: 'story', ev: e.id })
export function Doubles({ ev }: { ev: string }) {
  const t = useT(), p = useS(s => s.p), L = useTwins(ev), G = useSlips(ev), M = useMemo(() => mates(p).get(ev) ?? [], [p.events, p.scenes, ev]); if (!L.length && !M.length && !G.length) return null
  return <div className="doubles">{G.map(s => <div key={s.k + (s.obj ?? '')} className={'iss ' + (s.k === 'ring' || s.k === 'crowd' ? 'info' : 'warn')}><Icon n={s.k === 'ring' || s.k === 'crowd' ? 'info' : 'warn'} /><span>{t(s.m)}</span>{s.can && <button className="btn s go" onClick={() => { edit(q => applyFix(q, fix(s.k), { ev: s.ev, obj: s.obj })); toast('Düzeltildi. Ctrl+Z geri alır', 'Fixed. Ctrl+Z takes it back') }}>{t(fix(s.k).l)}</button>}</div>)}
    {L.map((w, i) => { const far = w.at.find(s => s.ev !== ev), e = far && p.events.find(q => q.id === far.ev), step = w.at[1].scene && p.scenes?.find(s => s.id === w.at[1].scene)?.steps[w.at[1].i]
    return <div key={i} className="iss warn"><Icon n="warn" /><span>{t(twinText(w))}</span>{w.k === 'same' && !(step && step.t === 'ready') && <button className="btn s go" onClick={() => { edit(q => applyFix(q, fix('once'), { twin: w.key })); toast('Tekrarı silindi. Ctrl+Z geri alır', 'The second one is gone. Ctrl+Z brings it back') }}>{t(['Tekrarını sil', 'Remove the second one'])}</button>}{e && <button className="btn s" onClick={() => open(e)}>{t(['Öbürünü aç', 'Open the other'])}</button>}</div> })}
    {!!M.length && <p className="mate"><Icon n="time" s={15} />{t(['Bununla aynı anda başlar:', 'Starts together with:'])} {M.slice(0, 5).map(e => <button key={e.id} className="chip" onClick={() => open(e)}>{e.name}</button>)}{M.length > 5 && ` +${M.length - 5}`}</p>}</div>
}
