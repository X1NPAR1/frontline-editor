/** The bag and the antenna of Pathfinder: take the bag, the place of the antenna shows, set it up there, and it hums on. */
import type { L, Obj } from './schema.ts'
export const BAG = 'legbag_objective', GHOST = 'eureka_beacon_objective_incomplete', ANTENNA = 'eureka_beacon'
/** what belongs to these looks: sounds, and that they stand on the ground */
export const LOOKSET: Record<string, Record<string, any>> = { [BAG]: { snd: 'PU_leg_bag', rest: true }, [GHOST]: { snd: 'Beacon_plant', loop: 'Beacon_hum', rest: true, reach: 110 } }
/** the see-through antenna can hardly be made out on the map: there it is drawn as it will stand */
export const seen = (m: string) => m === GHOST ? ANTENNA : m
type Say = (l: L) => string
export const bagD = (t: Say, n: number): Record<string, any> => ({ mode: 'take', model: BAG, ...LOOKSET[BAG], hint: t(['Çantayı al', 'Take the bag']), ...(n ? { jn: n, jt: t(['Çantayı bul', 'Find the bag']) } : {}) })
/** with a bag it stays out of sight until the bag is taken */
export const antennaD = (t: Say, n: number, bag?: Obj): Record<string, any> => ({ mode: 'press', model: GHOST, after: ANTENNA, ...LOOKSET[GHOST], hint: t(['Anteni kur', 'Set up the antenna']),
  ...(n ? { jn: n, jt: t(['Anteni kur', 'Set up the antenna']) } : {}), ...(bag ? { need: bag.id, nhint: t(['Önce çantayı bul', 'Find the bag first']), ...(n && bag.d.jn > 0 ? { jwhen: 'after', jafter: bag.d.jn, jhide: false } : {}) } : {}) })
/** a bag no antenna belongs to yet */
export const loneBag = (objs: Obj[]): Obj | undefined => objs.filter(o => o.t === 'use' && !o.hidden && o.d.mode === 'take' && o.d.model === BAG && !objs.some(q => q.t === 'use' && q.d.need === o.id)).at(-1)
