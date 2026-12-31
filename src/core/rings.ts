/** Rings on the map: every setting that is a distance from some place says here where that place is and what happens inside the ring.
 *  Nothing is stored in a project. The scene draws them only for what is selected or open at the moment. */
import { ACTS, CONDS, EVENTS } from './blocks.ts'
import { PERM, far } from './metres.ts'
import { onsOf, KINDS, defaults, tagsOf } from './schema.ts'
import type { Act, Ev, Field, L, Obj, Project, Scene } from './schema.ts'
import { TONE, toneOf } from './tones.ts'
type D = Record<string, any>
/** where a ring's number is kept: a thing on the map, an event or a scene, then the way down to it */
export interface Spot { in: 'objs' | 'events' | 'scenes'; id: string; way: (string | number)[] }
export interface Ring { /** the thing in the middle */ at: string; r: number; l: L; c: string; spot: Spot; k: string; min: number; max: number; /** how many units one of the number is */ per: number; /** only to the front of him, as many degrees to each side */ half?: number }
const SOUND = '#64b5f6', DANGER = '#ff7a4d', EYES = '#ffd54f', STAY = '#81c784', NEAR = '#4dd0e1', BORN = '#ce93d8'
export interface Rule { k: string; l: L; c: string; /** the middle: a field with a reference, or a rule of its own. Without: the thing itself */ of?: string | ((d: D, p: Project) => any); on?: (d: D) => boolean; half?: number }
const PLAYER = () => '@player'
export const OBJRINGS: Record<string, Rule[]> = {
  soldier: [{ k: 'fdist', l: ['yanında bu kadar yakın durur', 'he stays this close to you'], c: STAY, of: PLAYER },
    { k: 'radius', l: ['bu halkadan uzağa gitmez', 'he does not go farther than this'], c: STAY, of: d => d.task === 'guard' ? d.post : '@self', on: d => ['hold', 'guard'].includes(d.task ?? 'hold') && !d.captive }, { k: 'dclose', l: ['düşman buraya kadar gelince', 'when the enemy is this close'], c: DANGER, on: d => !d.captive && d.task === 'guard' && !!d.dhow && !!d.dnear },
    { k: 'away', l: ['sana bundan yakında ortaya çıkmaz', 'he never appears closer to you than this'], c: BORN, of: PLAYER },
    { k: 'sight', l: ['buraya kadar görür', 'he sees this far'], c: EYES, on: d => d.sight > 0 },
    { k: 'cwide', l: ['bu halkaya dağılarak inerler', 'they come down spread over this ring'], c: BORN },
    { k: 'f_gap', l: ['arkadaşlarıyla arasında bu kadar boşluk', 'the space he keeps to the others'], c: STAY, on: d => d.f_gap > 0 },
    { k: 'f_walk', l: ['bu halkanın içindeki yere yürüyerek gider', 'he walks to places inside this ring'], c: STAY, on: d => d.f_walk > 0 && d.f_walk < 9999 }],
  wp: [{ k: 'r', l: ['buraya giren varmış sayılır', 'inside this he has arrived'], c: STAY }],
  vehicle: [{ k: 'miss', l: ['ıskalayan mermi buraya düşer', 'shells that miss come down here'], c: DANGER, of: d => d.target }],
  flak: [{ k: 'miss', l: ['ıskalayan mermi buraya düşer', 'shells that miss come down here'], c: DANGER, of: d => d.target }],
  mg: [{ k: 'grange', l: ['buraya kadar ateş eder', 'it fires this far'], c: DANGER, on: d => d.grange > 0 }],
  zone: [{ k: 'mscat', l: ['mermi hedefin en çok bu kadar uzağına düşer', 'a shell falls at most this far off the target'], c: DANGER, of: d => d.maim },
    { k: 'mrad', l: ['bir patlama buraya kadar zarar verir', 'one blast does harm this far'], c: DANGER }],
  use: [{ k: 'r', l: ['patlama buraya kadar zarar verir', 'the blast does harm this far'], c: DANGER }, { k: 'reach', l: ['oyuncu buradan F’ye basabilir', 'the player can press F from here'], c: NEAR }],
  item: [{ k: 'reach', l: ['oyuncu buradan F’ye basabilir', 'the player can press F from here'], c: NEAR }],
  siege: [{ k: 'r', l: ['ele geçirilecek yer', 'the place they want to take'], c: DANGER, of: d => d.goal === 'allies' ? d.near || '@self' : d.to || '@self', on: d => d.goal !== 'player' },
    { k: 'away', l: ['sana bundan yakında ortaya çıkmazlar', 'they never appear closer to you than this'], c: BORN, of: PLAYER }],
  live: [{ k: 'near', l: ['buraya girersen sahne bozulur', 'come this close and the scene breaks off'], c: NEAR, on: d => d.near > 0 }],
  alarm: [{ k: 'r', l: ['alarm bölgesi', 'the alarm area'], c: DANGER, on: d => !d.area }, { k: 'see', l: ['buraya girersen seni görür', 'he sees you in here'], c: EYES, of: d => d.who, on: d => d.see > 0, half: 69 }],
  relief: [{ k: 'rad', l: ['bu halkadan uzağa gitmezler', 'they do not go farther than this'], c: STAY, of: d => d.go === 'place' ? d.to : '@player' }],
  noise: [{ k: 'range', l: ['sesi buraya kadar duyulur', 'heard up to here'], c: SOUND }],
}
const NEARP = (l: L, c = NEAR): Rule => ({ k: 'd', l, c, of: 'p' })
export const EVRINGS: Record<string, Rule[]> = {
  near: [NEARP(['bu halkaya girince başlar', 'starts when he enters this ring'])], far: [NEARP(['bu halkadan çıkınca başlar', 'starts when he leaves this ring'])],
  aimat: [NEARP(['bu halkadan doğrultursa sayılır', 'counts when he aims from inside this ring'], EYES)],
  look: [NEARP(['bu halkadan bakarsa sayılır', 'counts when he looks from inside this ring'], EYES)], unlook: [NEARP(['bu halkadan bakarsa sayılır', 'counts when he looks from inside this ring'], EYES)],
  shot: [NEARP(['bu halkada ateş edince başlar', 'starts when he shoots inside this ring'], DANGER)], idle: [{ k: 'r', l: ['bu kadar kıpırdaması sayılmaz', 'moving about this much does not count'], c: NEAR, of: PLAYER }],
}
export const CONDRINGS: Record<string, Rule[]> = {
  close: [NEARP(['bu halkanın içindeyse', 'if he is inside this ring'])], allnear: [NEARP(['hepsi bu halkanın içindeyse', 'if all are inside this ring'])], looking: [NEARP(['bu halkadan bakıyorsa', 'if he looks from inside this ring'], EYES)],
}
export const ACTRINGS: Record<string, Rule[]> = {
  raid: [{ k: 'r', l: ['patlama buraya kadar zarar verir', 'the blast does harm this far'], c: DANGER, of: 'p' }],
  attack: [{ k: 'close', l: ['buraya kadar yaklaşırlar', 'they come this close'], c: STAY, of: 't', on: d => !!d.how }], airraid: [{ k: 'len', l: ['bombalar bu halkaya düşer', 'the bombs fall inside this ring'], c: DANGER, of: 'p', on: d => !d.q && d.how !== 'pass' }, { k: 'len', l: ['mermiler bu halkaya düşer', 'the bullets hit inside this ring'], c: DANGER, of: 'g', on: d => ['bombgun', 'gunbomb'].includes(d.how) }],
  defend: [{ k: 'r', l: ['bu halkayı savunurlar', 'they defend this ring'], c: STAY, of: 'p' }, { k: 'close', l: ['düşman buraya kadar gelince', 'when the enemy is this close'], c: DANGER, of: 'u', on: d => !!d.how && !!d.near }], newjob: [{ k: 'r', l: ['bu halkadan uzağa gitmezler', 'they do not go farther than this'], c: STAY, of: 'p' }, { k: 'dclose', l: ['düşman buraya kadar gelince', 'when the enemy is this close'], c: DANGER, of: 'o', on: d => d.how === 'guard' && !!d.dhow && !!d.dnear }],
  follow: [{ k: 'dist', l: ['bu kadar yakında takip eder', 'he follows this close'], c: STAY, of: 't' }], followtill: [{ k: 'dist', l: ['bu kadar yakında takip eder', 'he follows this close'], c: STAY, of: PLAYER }],
  tone: [{ k: 'range', l: ['ses buraya kadar duyulur', 'heard up to here'], c: SOUND, of: 'from' }], leapon: [{ k: 'd', l: ['asker en çok buradan atlar', 'a man jumps from here at most'], c: NEAR, of: 'v' }],
  boom: [{ k: 'r', l: ['patlama buraya kadar zarar verir', 'the blast does harm this far'], c: DANGER, of: 'p' }], mortar: [{ k: 'r', l: ['mermiler bu halkanın içine düşer', 'the shells fall inside this ring'], c: DANGER, of: 'p' }],
  circle: [{ k: 'r', l: ['bu halkaya dizilirler', 'they stand on this ring'], c: STAY, of: 'p' }, { k: 'near', l: ['oyuncu buraya girince sürer', 'goes on when the player comes in here'], c: NEAR, of: 'p', on: a => a.near > 0 }],
  skyflak: [{ k: 'r', l: ['bu alanın üstünde patlar', 'bursts above this area'], c: DANGER, of: 'p' }], search: [{ k: 'd', l: ['oyuncu buraya girince söner', 'goes out when the player comes in here'], c: EYES, of: 'o', on: a => a.d > 0 }],
  avoid: [{ k: 'r', l: ['askerler buraya girmez', 'soldiers keep out of here'], c: DANGER, of: 'p' }], range: [{ k: 'near', l: ['buraya girince yazı silinir', 'the text goes away in here'], c: NEAR, of: 'p', on: a => a.near > 0 }],
}
const TONERING: Rule[] = [{ k: 'range', l: ['bu alarm sesi buraya kadar duyulur', 'this alarm sound is heard up to here'], c: SOUND, of: d => d.from || '@self' }]
/** the things a reference means, at most a dozen */
export function middles(p: Project, v: any, self = ''): string[] {
  const out: string[] = []
  for (const x of Array.isArray(v) ? v : [v]) {
    if (!x || typeof x !== 'string') continue
    if (x === '@self') { if (self) out.push(self); continue }
    if (x === '@player') { const o = p.objs.find(q => q.t === 'player' && !q.hidden) ?? p.objs.find(q => q.t === 'player'); if (o) out.push(o.id); continue }
    if (x[0] === '#') { out.push(...p.objs.filter(o => o.t !== 'cover' && tagsOf(o.d).includes(x.slice(1))).map(o => o.id)); continue }
    if (x[0] === '@') { const team = x === '@axis' ? 'axis' : x === '@allies' ? 'ally' : ''; if (team) out.push(...p.objs.filter(o => o.t === 'soldier' && String(o.d.ai).startsWith(team)).map(o => o.id)); continue }
    const id = x.split(':')[0]; if (p.objs.some(o => o.id === id)) out.push(id)
  }
  return [...new Set(out)].slice(0, 12)
}
const rule = (p: Project, R: Rule[] | undefined, F: Field[], a: D, spot: Spot, self: string): Ring[] => {
  if (!R) return []
  const d = { ...defaults(F), ...a }
  return R.flatMap(q => {
    const f = F.find(x => x.k === q.k); if (!f || f.show && !f.show(d) || q.on && !q.on(d)) return []
    const per = f.unit === 'm' ? PERM : 1, r = Number(d[q.k]) * per; if (!(r > 0)) return []
    const v = !q.of ? '@self' : typeof q.of === 'string' ? d[q.of] : q.of(d, p)
    return middles(p, v, self).map(at => ({ at, r, l: q.l, c: q.c, k: q.k, per, min: f.min ?? 0, max: f.max ?? 1e5, spot: { ...spot, way: [...spot.way, q.k] }, ...(q.half ? { half: q.half } : {}) }))
  })
}
/** steps and conditions may hold further ones */
const steps = (p: Project, l: any, T: typeof ACTS, R: Record<string, Rule[]>, spot: Spot, self: string): Ring[] => !Array.isArray(l) ? [] : l.flatMap((q: Act, i) => {
  const B = T[q?.t]; if (!B || q.off) return []
  const s: Spot = { ...spot, way: [...spot.way, i, 'a'] }
  return [...rule(p, R[q.t], B.f, q.a, s, self), ...inner(p, B.f, q.a, s, self)]
})
const inner = (p: Project, F: Field[], a: D, spot: Spot, self: string): Ring[] => F.flatMap(f => { const s = { ...spot, way: [...spot.way, f.k] }; return f.f === 'acts' ? steps(p, a[f.k], ACTS, ACTRINGS, s, self) : f.f === 'conds' ? steps(p, a[f.k], CONDS, CONDRINGS, s, self) : [] })
export const evRings = (p: Project, e: Ev): Ring[] => {
  const s = (...way: (string | number)[]): Spot => ({ in: 'events', id: e.id, way }), self = e.host?.o ?? ''
  return [...onsOf(e).flatMap((o, i) => { const B = EVENTS[o.t], at = i ? s('also', i - 1, 'a') : s('on', 'a'); return B ? [...rule(p, EVRINGS[o.t], B.f, o.a, at, self), ...inner(p, B.f, o.a, at, self)] : [] }), ...steps(p, e.conds, CONDS, CONDRINGS, s('conds'), self), ...steps(p, e.acts, ACTS, ACTRINGS, s('acts'), self)]
}
export const objRings = (p: Project, o: Obj): Ring[] => {
  const F = KINDS[o.t]?.fields; if (!F) return []
  const s: Spot = { in: 'objs', id: o.id, way: ['d'] }
  const tones = o.t === 'alarm' ? ((o.d.tones ?? []) as D[]).flatMap((q, i) => q.snd ? rule(p, TONERING, TONE, toneOf(q), { ...s, way: ['d', 'tones', i] }, o.id) : []) : []
  return [...rule(p, OBJRINGS[o.t], F, o.d, s, o.id), ...tones, ...inner(p, F, o.d, s, o.id)]
}
const sceneRings = (p: Project, q: Scene): Ring[] => { const s = (...way: string[]): Spot => ({ in: 'scenes', id: q.id, way }), B = EVENTS[q.when.t]; return [...(B ? rule(p, EVRINGS[q.when.t], B.f, q.when.a, s('when', 'a'), '') : []), ...steps(p, q.need, CONDS, CONDRINGS, s('need'), ''), ...steps(p, q.steps, ACTS, ACTRINGS, s('steps'), '')] }
/** the rings for what is selected (with the events that measure from it), the open event and the open scene */
export function ringsFor(p: Project, now: { sel: string[]; ev?: string; scene?: string }): Ring[] {
  const out: Ring[] = [], sel = now.sel.length < 7 ? now.sel : []
  for (const id of sel) { const o = p.objs.find(q => q.id === id); if (o && !o.hidden) out.push(...objRings(p, o)) }
  for (const e of p.events) if (e.id === now.ev) out.push(...evRings(p, e)); else if (sel.length && e.enabled && !e.scene) out.push(...evRings(p, e).filter(r => sel.includes(e.host?.o ?? '') || sel.includes(r.at)))
  const sc = now.scene && p.scenes?.find(q => q.id === now.scene); if (sc) out.push(...sceneRings(p, sc))
  const seen = new Set<string>()
  return out.filter(r => { const k = `${r.at} ${r.r} ${r.l[0]}`; if (seen.has(k)) return false; seen.add(k); return true }).slice(0, 24)
}
/** writes the number of a ring */
export function setRing(p: Project, s: Spot, v: number): Project {
  const put = (x: any, w: (string | number)[]): any => { if (!w.length) return v; const [k, ...r] = w, y = Array.isArray(x) ? [...x] : { ...x }; y[k] = put(y[k], r); return y }
  return { ...p, [s.in]: ((p[s.in] ?? []) as any[]).map(q => q.id === s.id ? put(q, s.way) : q) }
}
/** the number that makes the ring this large */
export const ringNumber = (r: Ring, u: number): number => Math.min(r.max, Math.max(r.min, r.per === 1 ? Math.round(u) : Math.round(u / r.per)))
/** every setting that is a distance, for the check that none is forgotten */
export const distances = (): [string, string, Field][] => [...Object.entries(KINDS).flatMap(([k, v]) => v.fields.map(f => ['objs', k, f] as [string, string, Field])), ...([['events', EVENTS], ['conds', CONDS], ['acts', ACTS]] as const).flatMap(([n, T]) => Object.entries(T).flatMap(([k, b]) => b.f.map(f => [n, k, f] as [string, string, Field])))].filter(q => q[2].unitOf ? ['miss', 'range'].some(k => far(q[2], { k })) : far(q[2]))
