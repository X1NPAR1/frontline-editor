/** What the scenario does with a thing that is an objective: looks through every action of the project. */
import type { Project } from './schema.ts'
function acts(p: Project, see: (t: string, a: Record<string, any>) => void) { const walk = (v: any) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (v.off === true && typeof v.t === 'string' && v.a) return; if (typeof v.t === 'string' && v.a) see(v.t, v.a); Object.values(v).forEach(walk) } }; walk(p.events.filter(e => e.enabled).map(e => e.acts)); walk(p.scenes?.map(s => s.steps)); walk(p.objs.map(o => [o.d.acts, o.d.bacts])) }
export const turned = (p: Project, id: string) => { let y = false; acts(p, (t, a) => { if (t === 'toggle' && a.o === id && a.on !== false || t === 'code') y = true }); return y }
export const starsOn = (p: Project, id: string) => { const n: number[] = []; acts(p, (t, a) => { if (t === 'obj' && a.p === id) n.push(+a.n) }); return n }
/** does anything else complete this objective */
export const endsJob = (p: Project, n: number) => { let y = false; acts(p, (t, a) => { if ((t === 'objdone' || t === 'objfail' || t === 'objdel') && +a.n === n || t === 'code') y = true }); return y || p.objs.some(o => !o.hidden && (+o.d.odone === n || o.t === 'battle' && +o.d.obj === n)) }
