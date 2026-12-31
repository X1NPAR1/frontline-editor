/** Blocks, water, ladders, climb-over points, invisible walls and the battle zones that turn into ordinary units and events. */
import { chaseWay, chases, hunts } from './chase.ts'
import { isRock, rockCore, rockSkin } from './rock.ts'
import { LIES, SCN, fixedScene, roleAi, stays } from './scenes.ts'
import type { Role } from './scenes.ts'
import { dragsOf } from './dragway.ts'
import { dockPrims } from './dock.ts'
import { Brush, Patch, box, prism, CAULK, caulked } from './mapfile.ts'
import type { Prim, V3 } from './mapfile.ts'
import { defaults, KINDS } from './schema.ts'
import { countedBy, countedOf, jobMiss, jobOf } from './jobs.ts'
import type { Act, Ev, L, Obj, Project } from './schema.ts'

export const BLOCKTEX: [string, L][] = [
  ['normandy/walls/rock@normandy_wtorn1', ['Taş', 'Stone']], ['normandy/walls/brick@redbrick1', ['Tuğla', 'Brick']], ['normandy/walls/brick@wtornwall_lg1b', ['Eski tuğla', 'Old brick']], ['belgium/walls/concrete@bunkerext', ['Beton', 'Concrete']], ['normandy/floors/concrete@grayconc1', ['Düz beton', 'Smooth concrete']], ['russia/walls/concrete@stalin1', ['Sovyet betonu', 'Soviet concrete']], ['normandy/floors/wood@barnboard1', ['Tahta', 'Planks']], ['austria/walls/wood@siding_camp', ['Ahşap kaplama', 'Wood siding']], ['normandy/trim/wood@trim_beam1', ['Kiriş', 'Beam']], ['normandy/walls/concrete@dirtywhite_wallwthrd', ['Beyaz sıva', 'White plaster']], ['normandy/walls/plaster@basewall_common2', ['İç sıva', 'Inner plaster']], ['germany/walls/rock@dam_cutstonewall1', ['Kesme taş', 'Cut stone']], ['austria/floors/brick@manor_cobblestone', ['Kaldırım', 'Cobbles']], ['normandy/roof/wood@shingles1', ['Kiremit', 'Shingles']], ['normandy/roof/metal@tinroof_desat', ['Oluklu sac', 'Corrugated iron']], ['austria/floors/rock@marblefloor_chateau', ['Mermer', 'Marble']]]
export const CLIMBS: Record<string, { l: L; fwd: number; dz: number }> = {
  fence_climb: { l: ['Çit / alçak duvardan atla', 'Over a fence or low wall'], fwd: 54, dz: 0 }, wall_dive: { l: ['Duvardan dalarak geç', 'Dive over a wall'], fwd: 56, dz: 0 }, window_climb: { l: ['Pencereden geç', 'Through a window'], fwd: 60, dz: 0 }, jump_over_high_wall: { l: ['Yüksek duvardan atla', 'Over a high wall'], fwd: 56, dz: 0 },
  jump_down_56: { l: ['Aşağı atla (alçak)', 'Jump down (low)'], fwd: 50, dz: -56 }, jump_down_96: { l: ['Aşağı atla (yüksek)', 'Jump down (high)'], fwd: 56, dz: -96 }, step_up: { l: ['Yukarı çık', 'Step up'], fwd: 38, dz: 40 }, jump_across_72: { l: ['Çukurun üstünden atla', 'Jump across a gap'], fwd: 72, dz: 0 }, ladder_up: { l: ['El merdiveninden çık', 'Climb a ladder'], fwd: 35, dz: 161 }, ladder_down: { l: ['El merdiveninden in', 'Climb down a ladder'], fwd: 34, dz: -169 } }

/** local coordinates, bottom at z = 0 */
/** what is drawn of a block besides its solid pieces */
export const blockSkin = (o: Obj): Patch[] => isRock(o) ? rockSkin(o) : []
export const blockPrims = (o: Obj): Brush[] => caulked(blockParts(o), o.d.caulk)
function blockParts(o: Obj): Brush[] {
  if (o.d.shape === 'dock') return dockPrims(o); if (o.d.shape === 'rock') return rockCore(o)
  const { w, l, h, shape } = o.d, W = w / 2, D = l / 2, sh = o.d.look === 'hidden' ? 'common/clip' : o.d.look === 'caulk' ? CAULK : o.d.tex, top = o.d.look !== 'tex' ? sh : o.d.top || sh, m = { side: sh, top, bottom: sh }, T = o.d.texs ?? .25
  if (shape === 'ramp') return [prism([[-W, -D], [W, -D], [W, D], [-W, D]], -8, [0.01, 0.01, h, h], m, T)]
  if (shape === 'round') return [prism(Array.from({ length: 16 }, (_, i) => [Math.cos(i / 8 * Math.PI) * W, Math.sin(i / 8 * Math.PI) * D] as [number, number]), 0, h, m, T)]
  if (shape === 'stairs') { const n = Math.max(1, Math.round(h / 8)), o2: Brush[] = []; for (let i = 0; i < n; i++) o2.push(box(-W, -D + l * i / n, 0, W, D, h * (i + 1) / n, m, T)); if (o.d.look !== 'hidden') o2.push(prism([[-W, -D - 11], [W, -D - 11], [W, D], [-W, D]], 0, [.01, .01, h, h], 'common/clip')); return o2.map((b, i) => i && i < n ? box(-W, -D + l * i / n, h * i / n - .01, W, D, h * (i + 1) / n, m, T) : b) }
  if (shape === 'frame') { const t = Math.min(16, w / 4), z = Math.min(h - 12, 100); return [box(-W, -D, 0, -W + t, D, h, m, T), box(W - t, -D, 0, W, D, h, m, T), box(-W + t, -D, z, W - t, D, h, m, T)] }
  return [box(-W, -D, 0, W, D, h, m, T)]
}
export function waterPrims(o: Obj): Prim[] {
  const W = o.d.w / 2, D = o.d.l / 2, k = 512, out: Prim[] = [box(-W, -D, -o.d.deep, W, D, 0, 'common/water')], nx = Math.max(1, Math.ceil(o.d.w / k)), ny = Math.max(1, Math.ceil(o.d.l / k))
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x0 = -W + o.d.w * i / nx, x1 = -W + o.d.w * (i + 1) / nx, y0 = -D + o.d.l * j / ny, y1 = -D + o.d.l * (j + 1) / ny, q = (x: number, y: number) => [x, y, 1, x / 256, y / 256, 255, 255, 255, 255] as any; out.push(new Patch(o.d.tex, [0, .5, 1].map(a => [0, .5, 1].map(b => q(x0 + (x1 - x0) * b, y0 + (y1 - y0) * a))), 8).up()) }
  return out
}
export function ladderPrims(o: Obj, shown = false): Brush[] {
  const h = o.d.h, m = 'normandy/trim/wood@trim_beam1', out: Brush[] = [/* wider than the rails and before them: a player who touches a rail first cannot climb */ shown ? box(-1, -10, 0, 1, 10, h, CAULK) : box(-2.5, -14, 0, 2.5, 14, h, 'common/ladder')]
  for (const s of [-1, 1]) out.push(box(-1.5, s * 10 - 1.5, 0, 1.5, s * 10 + 1.5, h + 6, m)); for (let z = 10; z < h; z += 14) out.push(box(-1, -9, z, 1, 9, z + 2, m)); return out
}

// ---------------------------------------------------------------------------- battle zones
const A = (t: string, a: Record<string, any>, bg = false): Act => ({ t, a, bg })
/** A battle zone and a reinforcement point are only descriptions: they become units and events that the rest of the program already knows. */
export function expand(p: Project): Project {
  const objs: Obj[] = [], events: Ev[] = [], by = new Map(p.objs.map(o => [o.id, o])), ev = (id: string, name: string, on: Ev['on'], acts: Act[], x: Partial<Ev> = {}) => events.push({ id, name, on, repeat: false, enabled: true, delay: 0, any: false, conds: [], acts, x: 0, y: 0, ...x })
  const drags = new Set(dragsOf(p).map(a => a.a.w))
  const counts = p.objs.some(o => o.d.jn > 0 && o.d.jcnt)
  const hunt = hunts(p)
  for (const o0 of p.objs) {
    const o = hunt.get(o0.id) ?? o0
    const boss = counts ? countedBy(p, o) : undefined; if (boss || o.d.jn > 0) { const full = (q: Obj) => ({ ...defaults(KINDS[q.t].fields), ...q.d }), j = boss ? jobMiss({ ...full(boss), jt: '-' }) ? null : countedOf(o, boss, full(boss)) : jobOf(o, full(o), p); if (j) { if (j.o !== o) objs.push(j.o); for (const e of j.evs) ev(e.id, o.name || o.id, e.on, e.acts, e.x) } }
    if (chases(o) && !o.hidden) { // a chase starts on its own word and finds its own way
      const W = chaseWay(o, by), d = { ...o.d, ...(W.length ? { route: W[0].id } : {}), ...(o.d.cstart ? { parked: true } : {}) }; objs.push(...W, { ...o, d })
      if (o.d.cstart === 'zone' && by.has(o.d.czone)) ev(o.id + '_chase', o.name || o.id, { t: 'enter', a: { u: '@player', z: o.d.czone, n: 1 } }, [A('vgo', { v: o.id })])
      continue
    }
    if (o.t === 'live' && !o.hidden) { // a living scene becomes one soldier for each role
      const d = { ...defaults(KINDS.live.fields), ...o.d }, S = SCN.find(q => q.id === d.scn); if (!S) continue
      S.roles.map(r => drags.has(o.id) ? { ai: r.ai, bare: true, loop: [LIES] } as Role : r).forEach((r, i) => objs.push({ id: `${o.id}_r${i}`, t: r.fig ? 'live' : 'soldier', name: '', p: o.p, yaw: o.yaw, d: { ...defaults(KINDS.soldier.fields), ai: roleAi(S, r.ai, d.ai), count: 1, task: 'hold', group: [o.id, /* one who lies there dead can never be counted out */ r.dead ? '' : d.group].filter(Boolean).join(', '), hp: d.hp ?? 100, uname: d.uname ?? '', start: d.start, delay: d.delay, god: d.god || !!r.dead, calm: true, unseen: !!r.dead, scn: { id: o.id, stay: stays(S, S.roles.map(q => roleAi(S, q.ai, d.ai))), yaw: o.yaw, i, n: S.roles.filter(q => !q.fig || drags.has(o.id)).length, r, near: d.near, first: (drags.has(o.id) ? [LIES] : S.roles.filter(q => !!q.fig === !!r.fig).map(q => q.loop[0])), fixed: fixedScene(S), start: d.start, tag: S.tag && i === 0 ? [S.props![0], ...S.tag] : null, mortar: S.mortar && i === 0 ? { t: d.target, dmg: d.dmg } : null, chute: i === 0 ? S.chute : undefined, snd: i === 0 ? S.snd : undefined } } } as Obj))
      for (const m of S.tag ? [] : S.props ?? []) objs.push({ id: `${o.id}_${m}`, t: 'prop', name: '', p: o.p, yaw: o.yaw, d: { ...defaults(KINDS.prop.fields), model: m, solid: false, live: true } } as Obj)
      continue
    }
    if (o.t === 'siege' && !o.hidden) { // how it starts becomes an event
      for (const i of (o.d.vehs ?? []) as string[]) { const v = by.get(i); if (v?.t === 'vehicle' && v.d.start !== 'event' && !objs.some(q => q.id === i)) objs.push({ ...v, d: { ...v.d, start: 'event' } }) }
      const d = { ...defaults(KINDS.siege.fields), ...o.d }, go = [A('siege', { o: o.id })], x = { delay: d.delay }
      if (d.start === 'begin') ev(o.id + '_run', o.name || o.id, { t: 'start', a: {} }, go, x); else if (d.start === 'enter' && d.zone) ev(o.id + '_run', o.name || o.id, { t: 'enter', a: { u: '@player', z: d.zone, n: 1 } }, go, x); else if (d.start === 'after' && d.after) ev(o.id + '_run', o.name || o.id, { t: 'called', a: {} }, go, { ...x, par: true, host: { o: d.after, k: 'end' } })
      continue
    }
    if (o.t === 'zone' && o.d.fx === 'mortar' && !o.hidden && (o.d.mstart === 'enter' || o.d.mstart === 'begin')) { ev(o.id + '_mortar', o.name || o.id, o.d.mstart === 'begin' ? { t: 'start', a: {} } : { t: 'enter', a: { u: '@player', z: o.id, n: 1 } }, [A('barrage', { o: o.id, on: true })], { delay: o.d.mdelay ?? 0 }); continue }
    if (o.t !== 'battle' || o.hidden) continue
    const d = { ...defaults(KINDS.battle.fields), ...o.d }, refs = (l: string[]) => (l ?? []).map(i => by.get(i)).filter(Boolean) as Obj[], at = refs(d.from), n = Math.max(1, d.loops), nm = o.name || o.id, go = refs(d.to)
    objs.push({ ...o, t: 'zone', d: { ...defaults(KINDS.zone.fields), w: d.w, l: d.l, h: d.h, ...(d.area ? { area: d.area } : {}) } })
    const from = at.length ? at : [o], grp = (r: number) => `${o.id}_${r}`
    for (let r = 0; r < n; r++) from.forEach((s, i) => { const cnt = Math.floor(d.count / from.length) + (i < d.count % from.length ? 1 : 0); if (!cnt) return; const g = go[i % Math.max(1, go.length)]; objs.push({ id: `${o.id}_s${r}_${i}`, t: 'soldier', name: '', p: s.p, yaw: s.yaw, d: { ...defaults(KINDS.soldier.fields), ai: i % 3 === 2 && d.ai2 ? d.ai2 : d.ai, count: Math.min(12, cnt), start: 'event', task: d.how === 'rush' ? 'attack' : 'guard', post: g ? g.id : o.id, group: grp(r) + ', ' + o.id, radius: g ? 220 : Math.min(1400, Math.max(d.w, d.l) / 2), acc: d.acc, nades: d.nades, born: d.born === 'spots' && !at.length ? 'wait' : d.born, spots: at.map(q => q.id), late: d.late } }) })
    const bring = (r: number) => [A('spawn', { u: '#' + grp(r) }), ...(d.sayon && r === 0 ? [A('signal', { name: d.sayon })] : [])]
    const who = d.who, vehs = refs(d.help)
    ev(o.id + '_go', nm, { t: 'enter', a: { u: who, z: o.id, n: d.need } }, bring(0))
    for (let r = 0; r + 1 < n; r++) ev(`${o.id}_n${r}`, `${nm} ${r + 2}`, { t: 'left', a: { u: '#' + grp(r), n: d.few } }, [...(d.pause ? [A('wait', { sec: d.pause, rnd: 0 })] : []), ...bring(r + 1)])
    if (vehs.length) ev(o.id + '_h', nm + ' +', { t: 'left', a: { u: '#' + grp(Math.max(0, Math.min(n, d.helpat) - 1)), n: d.few } }, vehs.map(v => A('spawn', { u: v.id })))
    ev(o.id + '_end', nm + ' .', { t: 'dead', a: { u: '#' + grp(n - 1) } }, [...(d.sayoff ? [A('signal', { name: d.sayoff })] : []), ...(d.obj ? [A('objdone', { n: d.obj })] : []), ...(d.save ? [A('save', {})] : []), A('signal', { name: o.id + '_bitti' })])
  }
  if (!objs.length && !events.length) return p
  const m = new Map(objs.filter(o => by.has(o.id)).map(o => [o.id, o])); return { ...p, objs: [...p.objs.map(o => m.get(o.id) ?? o), ...objs.filter(o => !by.has(o.id))], events: [...p.events, ...events] }
}
export type { V3 }
