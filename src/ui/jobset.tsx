/** The objective a thing is by itself: one switch, its words and when it is given. */
import { JOBKINDS, jobMiss, jobText } from '../core/jobs.ts'
import { freeObjective } from '../core/objn.ts'
import { KINDS, defaults } from '../core/schema.ts'
import type { L, Obj } from '../core/schema.ts'
import { Choice, FieldRow } from './fields.tsx'
import { Icon } from './icons.tsx'
import { get, noNumber, setD, useS, useT } from './store.ts'

export function JobSet({ o }: { o: Obj }) {
  useS(s => s.p); const t = useT(), F = KINDS[o.t].fields, d: Record<string, any> = { ...defaults(F), ...o.d }, on = d.jn > 0, M = jobMiss(d), put = (c: Record<string, any>, k?: string) => setD([o.id], c, k)
  const turn = (v: boolean) => { if (!v) return put({ jn: 0 }); const n = freeObjective(get().p); if (!n) return noNumber(); put({ jn: n, odone: 0, ...(d.jt?.trim() ? {} : { jt: t(jobText({ t: o.t, d })) }), ...(o.t === 'use' && !d.glow ? { glow: 'yellow' } : {}) }) }
  const row = (k: string, s?: L) => { const f = F.find(q => q.k === k)!; return <div className="aq"><FieldRow f={{ ...f, show: undefined }} v={d[k]} all={d} on={(v, key) => put({ [k]: v }, key)} put={c => put(c)} />{s && <p className="ahint">{t(s)}</p>}</div> }
  return <><div className="aq"><Choice f={{ l: ['Bu bir görev', 'This is an objective'], w: [['Olsun', 'Yes'], ['Olmasın', 'No']] }} v={on} on={turn} /><p className="ahint">{t(on ? ['Yıldız buraya konur. ' + JOBKINDS[o.t][0], 'The star is put here. ' + JOBKINDS[o.t][1]] : ['“Olsun” dersen görev, yıldız ve tamamlanması kendiliğinden kurulur. Senaryoda bir şey yapman gerekmez.', 'With “Yes” the objective, its star and its end are set up by themselves. Nothing to do in the scenario.'])}</p></div>
    {on && <>{M && o.t !== 'use' && <p className="amiss"><Icon n="warn" s={17} /><span>{t(M)}</span></p>}{row('jt', ['Oyuncu bunu görev listesinde okur.', 'The player reads this in the list of objectives.'])}{row('jwhen', o.t === 'use' && d.mode === 'defuse' ? ['Bombanın süresi görev verilince başlar. Süre dolarsa görev kaçırılır.', 'The bomb starts ticking when the objective is given. The objective fails when the time is up.'] : undefined)}{d.jwhen === 'enter' && row('jz', ['Düğmeye bas, haritada bölgeye tıkla.', 'Press the button and click the zone on the map.'])}{d.jwhen === 'after' && row('jafter')}{o.t === 'use' && d.jwhen !== 'begin' && d.mode !== 'defuse' && row('jhide')}{row('jn')}</>}</>
}
