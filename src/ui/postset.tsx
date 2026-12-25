/** Who stands where when men take position in a house or an area: every door by name, every floor, and the machine gun. */
import { useEffect, useMemo, useState } from 'react'
import { placeAt, placeOf, planNeeds, planPosts, NOPLACE } from '../core/posts.ts'
import type { Plan, Stock } from '../core/posts.ts'
import { tagsOf } from '../core/schema.ts'
import type { L, Obj, Project, Vec } from '../core/schema.ts'
import { stockData } from './assets3d.ts'
import { Icon } from './icons.tsx'
import { get, set, useS, useT } from './store.ts'
const scene = () => (window as any).feScene
/** how many men an order reaches; 0 when that is only known in the game */
export const menIn = (p: Project, u: string) => p.objs.filter(o => o.t === 'soldier' && (o.id === u || u.startsWith('#') && tagsOf(o.d).includes(u.slice(1)))).reduce((s, o) => s + (o.d.count ?? 1), 0)
export function useStock(o?: Obj): Stock | null { const b = o?.t === 'building' ? o.d.b as string : '', [S, ss] = useState<{ b: string; s: Stock } | null>(null); useEffect(() => { let on = true; if (b) stockData(b).then(s => { if (on && s) ss({ b, s }) }); return () => { on = false } }, [b]); return S && S.b === b ? S.s : null }
export function PostSet({ u, o: id, plan, gun, on }: { u: string; o: string; plan: Plan; gun: boolean; on: (p: Plan) => void }) {
  const t = useT(), p = useS(s => s.p), o = p.objs.find(q => q.id === id), S = useStock(o), P = useMemo(() => o ? placeOf(o, S) : NOPLACE, [o, S]), men = menIn(p, u), [hot, sh] = useState(''), D = plan.doors ?? {}, F = plan.fl ?? {}, need = planNeeds(P, plan, gun)
  // the doors get their numbers and the men their dots on the map while this is open
  useEffect(() => {
    if (!o || !P.posts.length) return; const g = scene()?.g; if (!g) return; g.from(o.p[2]); const X = placeAt(o, g), at = (v: number[]) => X.pt(v as [number, number, number]) as Vec, L = planPosts(P, plan, () => true, men ? Math.max(0, men - (gun ? 1 : 0)) : 12)
    set({ dots: [...L.map(q => ({ p: at(q.o), c: '#5ff08a' })), ...P.doors.flatMap(d => { const q = P.posts.filter(z => z.door === d.key); if (!q.length) return []; const c = [0, 1, 2].map(i => q.reduce((s, z) => s + z.o[i], 0) / q.length), w = at(c); return [{ p: [w[0], w[1], w[2] + 96] as Vec, c: hot === d.key ? '#5ff08a' : '#ffd166', s: t(d.l) }] })] })
  }, [o, P, plan, men, hot, gun]); useEffect(() => () => set({ dots: null }), [])
  if (!o) return null
  const put = (k: 'doors' | 'fl', i: string, n: number | undefined) => { const q = { ...plan[k] }; if (n === undefined) delete q[i]; else q[i] = n; on({ ...plan, [k]: q }) }
  const Count = ({ l, v, max, set: w, k = '' }: { l: L; v: number | undefined; max: number; set: (n: number | undefined) => void; k?: string }) => <div className="pcount" onMouseEnter={() => k && sh(k)} onMouseLeave={() => k && sh('')}><b>{t(l)}</b><button className="btn s" aria-label={t([`${l[0]}: bir eksik`, `${l[1]}: one less`])} disabled={!v} onClick={() => w((v ?? 1) - 1)}>−</button><output>{v === undefined ? t(['otomatik', 'automatic']) : t([`${v} kişi`, `${v}`])}</output><button className="btn s" aria-label={t([`${l[0]}: bir fazla`, `${l[1]}: one more`])} disabled={(v ?? 0) >= max} onClick={() => w((v ?? 0) + 1)}>+</button><button className="ib s" disabled={v === undefined} title={t(['Sayıyı kaldır, program dağıtsın', 'Remove the number, the program shares them out'])} onClick={() => w(undefined)}><Icon n="undo" s={14} /></button></div>
  const floor = (f: number): L => f ? [`${f}. kat`, `Floor ${f}`] : ['Zemin kat', 'Ground floor'], side = (inner: boolean, l: L) => { const Q = P.doors.filter(d => d.inner === inner); return !!Q.length && <div><h5>{t(l)} ({Q.length})</h5>{Q.map(d => <Count key={d.key} k={d.key} l={P.floors > 1 && !inner && d.fl ? [`${d.l[0]} (${floor(d.fl)[0]})`, `${d.l[1]} (${floor(d.fl)[1]})`] : d.l} v={D[d.key]} max={Math.min(4, d.n)} set={n => put('doors', d.key, n)} />)}</div> }
  if (o.t === 'zone') return <p className="dim">{t(['Askerler bu bölgedeki siperlere (duvar, kum torbası, köşe, pencere) dağılır. Siper yoksa ortada dururlar.', 'The men share out the cover in this area (walls, sandbags, corners, windows). Without cover they stay in the middle.'])}</p>
  if (!P.posts.length) return <p className="dim">{t(o.d.noin ? ['Bu binanın içine girilemez. Önce “İçine girilemesin” ayarını kapat.', 'Nobody can go into this building. Turn “Nobody can go in” off first.'] : ['Bu binada asker duracak yer bulunamadı.', 'No place for soldiers was found in this building.'])}</p>
  return <div className="posts"><p className="dim">{t(men ? [`${men} asker var. Sayı yazmadığın yerleri program kendisi dağıtır; yeşil noktalar duracakları yerler.`, `There are ${men} men. Places without a number are shared out by the program; the green dots show where they stand.`] : ['Sayı yazmadığın yerleri program kendisi dağıtır.', 'Places without a number are shared out by the program.'])}</p>
    {!P.doors.length && <p className="dim">{t(['Bu binada seçilebilecek kapı yok, pencere ve odalar kullanılır.', 'This building has no doors to choose, the windows and rooms are used.'])}</p>}
    <div className="pcols">{side(false, ['Giriş kapıları', 'Entrance doors'])}{side(true, ['İç kapılar', 'Inner doors'])}<div><h5>{t(['Hangi katta kaç kişi? (kapıdakiler dahil)', 'How many on each floor? (with those at the doors)'])}</h5>{[...Array(P.floors).keys()].map(f => <Count key={f} l={floor(f)} v={F[f]} max={24} set={n => put('fl', String(f), n)} />)}</div></div>
    {!!men && need > men && <p className="pbad"><Icon n="warn" s={16} />{t([`${need} kişi istedin ama ${men} asker var. Askerin “Kaç kişi?” ayarını artır.`, `You asked for ${need} men but there are ${men}. Raise “How many?” of the soldier.`])}</p>}</div>
}
/** the machine gun of the group */
export function PostGun({ o: id, gun, relief, on }: { o: string; gun: string; relief: boolean; on: (c: { gun?: string; relief?: boolean }) => void }) {
  const t = useT(), p = useS(s => s.p), o = p.objs.find(q => q.id === id), G = p.objs.filter(q => q.t === 'mg' && (q.id === gun || !o || Math.hypot(q.p[0] - o.p[0], q.p[1] - o.p[1]) < 1600)).sort((a, b) => o ? Math.hypot(a.p[0] - o.p[0], a.p[1] - o.p[1]) - Math.hypot(b.p[0] - o.p[0], b.p[1] - o.p[1]) : 0).slice(0, 8)
  return <div className="wvr"><span>{t(['Makineli tüfek (MG)', 'Machine gun (MG)'])}</span><span className="nums"><button className={'btn s' + (gun ? '' : ' on')} aria-pressed={!gun} onClick={() => on({ gun: '' })}>{t(['Kullanmasınlar', 'Leave it'])}</button>{G.map((q, i) => <button key={q.id} className={'btn s' + (gun === q.id ? ' on' : '')} aria-pressed={gun === q.id} onMouseEnter={() => set({ sel: [q.id] })} onClick={() => on({ gun: q.id })}>{q.name || t([`${i + 1}. MG`, `MG ${i + 1}`])}</button>)}</span>{!G.length && <small>{t(['Yakında MG yok. Haritaya bir MG koyarsan burada çıkar.', 'No machine gun nearby. Put one on the map and it appears here.'])}</small>}
    {!!gun && <button className={'tog' + (relief ? ' on' : '')} role="switch" aria-checked={relief} onClick={() => on({ relief: !relief })}><i />{t(['MG’deki ölünce yerine başkası geçsin', 'Another one takes over when the gunner dies'])}</button>}</div>
}
export const DISTS: [number, L][] = [[110, ['Hemen yanımda', 'Right beside me']], [280, ['Yakınımda', 'Near me']], [650, ['Çevremde, uzakta', 'Around me, far off']]]
