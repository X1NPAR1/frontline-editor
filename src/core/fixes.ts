/** The "Fix" buttons of the check: each one mends exactly the problem it stands next to and can be undone. */
import { inLake, isLake } from './lake.ts'
import { newEvent, newObj } from './defaults.ts'
import { dropStep, putScene } from './quick.ts'
import { twins } from './twice.ts'
import { riding, KINDS } from './schema.ts'
import type { L, Obj, Project, Vec } from './schema.ts'
import { mendSlip } from './storycheck.ts'
import type { SlipKind } from './storycheck.ts'
import { lift } from './skyway.ts'
import { Ground, edgeLine, edgeOf, inLine, linePts } from './world.ts'
export interface Fix { k: 'now' | 'zone' | 'aside' | 'player' | 'inside' | 'route' | 'drop' | 'links' | 'single' | 'lines' | 'win' | 'enter' | 'guard' | 'once' | 'lift' | 'seen' | 'odone' | 'keep' | 'came' | 'fire' | 'start' | SlipKind; l: L; at?: Vec }
export const FIX = {
  follow: ['Sonra yine takip etsinler', 'Let them follow again'], squad: ['Gruba al', 'Put him in the group'], yet: ['Hepsi gelene kadar bekle', 'Wait until all have come'], ring: ['Önce halka olsunlar', 'Gather around first'], crowd: ['Grubu böl', 'Split the group'],
  now: ['Hemen gelsin', 'Appear at the start'], zone: ['Oyuncu bir yere gelince…', 'When the player gets somewhere…'], aside: ['Yana çek', 'Move it aside'], player: ['Koy', 'Place it'], inside: ['Haritanın içine al', 'Bring it back'], route: ['Yol çiz', 'Draw a route'], lift: ['Havaya kaldır', 'Lift into the air'],
  came: ['Araç gelmeden çalışmasın', 'Only once it has come'], fire: ['İzni geri ver: ilk ateşte', 'Let them fire at the first shot'], drop: ['Kaldır', 'Remove it'], links: ['Bağı temizle', 'Clean the link'], single: ['Fazlasını sil', 'Remove the others'], lines: ['Boş repliği sil', 'Remove the empty line'], win: ['Bitiş sahnesi kur', 'Make an ending'], enter: ['İçine girilsin', 'Let people in'], once: ['Tekrarını sil', 'Remove the second one'], seen: ['Baştan gözüksün', 'Show it from the start'], odone: ['Bu görevi bitirsin', 'Let it complete this objective'], start: ['Durduğu yerden başlasın', 'Start where it stands'], keep: ['Şart tutana kadar beklesin', 'Wait until the condition is met'], guard: ['Kapı kırılana kadar ölmesin', 'Cannot die until it is open'],
} satisfies Record<Fix['k'], L>
export const fix = (k: Fix['k'], at?: Vec): Fix => ({ k, l: FIX[k] as L, ...(at ? { at } : {}) })
/** these need the map: the window opens the scene strip or shows where to click */
export const BYHAND = new Set<Fix['k']>(['zone', 'route', 'win'])
/** the point of its route a vehicle appears at, when that is far from where it stands on the map */
export function farStart(p: Project, o: Obj): Obj | undefined { const r = o.t === 'vehicle' && o.d.route ? p.objs.find(q => q.id === o.d.route) : undefined; return r && Math.hypot(r.p[0] - o.p[0], r.p[1] - o.p[1]) > 400 ? r : undefined }
/** it starts where it stands: at the first point of its route near it, else a new first point is put there */
export function startHere(p0: Project, id: string): Project {
  const p = { ...p0 }, o = p.objs.find(q => q.id === id), r = o && farStart(p, o); if (!o || !r) return p0; const seen = new Set<string>(); let q: Obj | undefined = r
  while (q && !seen.has(q.id)) { if (Math.hypot(q.p[0] - o.p[0], q.p[1] - o.p[1]) <= 300) { const to = q.id; return { ...p, objs: p.objs.map(x => x.id === id ? { ...x, d: { ...x.d, route: to } } : x) } } seen.add(q.id); const n: string | undefined = q.d.links?.[0]?.to; q = n ? p.objs.find(x => x.id === n) : undefined }
  const n = newObj(p, 'vwp', [...o.p] as Vec, Math.round(Math.atan2(r.p[1] - o.p[1], r.p[0] - o.p[0]) * 180 / Math.PI)); n.d.links = [{ to: r.id, w: 1 }]; return { ...p, objs: [...p.objs.map(x => x.id === id ? { ...x, d: { ...x.d, route: n.id } } : x), n] }
}
export function applyFix(p0: Project, f: Fix, i: { obj?: string; ev?: string; talk?: string; twin?: string }): Project {
  const p = { ...p0 }, on = (g: (o: Obj) => Obj): Project => ({ ...p, objs: p.objs.map(o => o.id === i.obj ? g(o) : o) })
  switch (f.k) {
    case 'follow': case 'squad': case 'yet': case 'ring': return mendSlip(p, f.k, i.ev ?? '', i.obj)
    case 'now': return on(o => ({ ...o, d: { ...o.d, start: 'begin' } }))
    case 'enter': return on(o => ({ ...o, d: { ...o.d, noin: false } }))
    case 'aside': case 'inside': return f.at ? on(o => ({ ...o, p: f.at! })) : p
    case 'player': { const o = newObj(p, 'player', f.at ?? [0, 0, 0], 0); return { ...p, objs: [...p.objs, o] } }
    case 'seen': return on(o => ({ ...o, d: { ...o.d, off: false, ...(o.d.glowon === 'event' ? { glowon: 'begin' } : {}) } }))
    case 'odone': return f.at ? on(o => ({ ...o, d: { ...o.d, odone: f.at![0] } })) : p
    case 'start': return i.obj ? startHere(p, i.obj) : p
    case 'came': return { ...p, events: p.events.map(e => e.id === i.ev ? { ...e, conds: [...e.conds, { t: 'alive', a: { u: i.obj, op: '>=', n: 1 } }] } : e) }
    case 'fire': { const back = JSON.stringify(p.events.flatMap(e => e.acts.filter(a => a.t === 'calm' && a.a.on !== false).map(a => a.a.u))), u = p.events.find(e => e.id === i.ev)?.acts.find(a => !a.off && a.t === 'calm' && a.a.on === false && !back.includes(JSON.stringify(a.a.u)))?.a.u; if (!u) return p; const q = { ...p }, e = newEvent(q, 'shot', { p: '', d: 1000 }, 'Ateş izni'); e.acts = [{ t: 'calm', a: { u, on: true } }]; return { ...q, events: [...q.events, e] } }
    case 'keep': return { ...p, events: p.events.map(e => e.id === i.ev ? { ...e, keep: true } : e) }
    case 'lift': return i.obj ? lift(p, new Ground(p), i.obj) : p
    case 'drop': return { ...p, events: p.events.filter(e => e.id !== i.ev) }
    case 'guard': {
      // a scene writes its events itself, so the step is changed there
      const mine = (q: { t: string; a: Record<string, any> }) => q.t === 'kick' && q.a.u === i.obj, e = p.events.find(q => q.id === i.ev), sc = p.scenes?.find(q => q.id === e?.scene)
      if (sc?.steps.some(mine)) return putScene(p, { ...sc, steps: sc.steps.map(q => mine(q) ? { ...q, a: { ...q.a, safe: true } } : q) })
      return { ...p, events: p.events.map(q => q.id === i.ev ? { ...q, acts: q.acts.map(c => mine(c) ? { ...c, a: { ...c.a, safe: true } } : c) } : q) }
    }
    case 'once': {
      const w = twins(p).find(q => q.k === 'same' && q.key === i.twin); if (!w) return p; const b = w.at[1], n = b.i
      return b.scene ? dropStep(p, b.scene, n) : { ...p, events: p.events.map(e => e.id === b.ev ? { ...e, acts: e.acts.filter((_, j) => j !== n) } : e) }
    }
    case 'links': { const S = new Set(p.objs.map(o => o.id)); return on(o => ({ ...o, d: { ...o.d, links: (o.d.links ?? []).filter((l: any) => S.has(l.to)) } })) }
    case 'single': { const one = p.objs.find(o => o.t === 'player' && !o.hidden); return { ...p, objs: p.objs.filter(o => o.t !== 'player' || o.hidden || o === one) } }
    case 'lines': return { ...p, talks: p.talks.map(t => t.id === i.talk ? { ...t, lines: t.lines.filter(l => l.sound || l.text) } : t) }
  } return p
}
/** Every mission has a place to start: when it is missing the editor puts one on open ground, away from walls. */
export function withPlayer(p: Project): Project {
  if (p.whole || riding(p) || p.objs.some(o => o.t === 'player' && !o.hidden)) return p
  const old = p.objs.find(o => o.t === 'player'); if (old) return { ...p, objs: p.objs.map(o => o === old ? { ...o, hidden: false } : o) }
  const H = (p.terrain.n - 1) * p.terrain.cell / 2 - 200, rim = edgeOf(p), ring = rim ? edgeLine(rim) : null, L = p.objs.filter(o => !o.hidden && o.t !== 'zone' && o.t !== 'plants' && o.t !== 'edge').map(o => KINDS[o.t].poly ? { P: linePts(o), r: 110 + (o.d.w ?? 0) / 2 } : { P: [[o.p[0], o.p[1]]] as [number, number][], r: ['house', 'building', 'rubble', 'block', 'water'].includes(o.t) ? 120 + Math.hypot(o.d.w ?? 700, o.d.l ?? 700) / 2 : o.t === 'vehicle' ? 230 : 90 })
  const lakes = p.objs.filter(o => !o.hidden && isLake(o)).map(linePts), free = (x: number, y: number) => Math.abs(x) < H && Math.abs(y) < H && (!ring || inLine(x, y, ring)) && !lakes.some(P => inLake(P, x, y)) && !L.some(q => q.P.some(([a, b], i) => { const [c, d] = q.P[i + 1] ?? [a, b], u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - t * u, y - b - t * v) < q.r }))
  let at: Vec = [0, -600, 0]; find: for (let r = 0; r < 2 * H; r += 120) for (let i = 0; i < (r ? 16 : 1); i++) { const x = Math.round(Math.cos(i * Math.PI / 8) * r), y = Math.round(-600 + Math.sin(i * Math.PI / 8) * r); if (free(x, y)) { at = [x, y, p.base ? p.objs[0]?.p[2] ?? 0 : 0]; break find } }
  const q = { ...p }, o = newObj(q, 'player', at, Math.round(Math.atan2(-at[1], -at[0]) * 180 / Math.PI)); return { ...q, objs: [...p.objs, o] }
}
