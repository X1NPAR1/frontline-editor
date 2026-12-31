/** Houses that stand above the ground like the huts of a camp: on open posts or closed with boards all round, with wooden steps
 *  at every door that leads outside. The house is built as always, with its floor at zero; the ground lies that much lower. */
import type { L, Obj } from './schema.ts'
export const LEGS: [string, L][] = [['', ['Yere otursun', 'Stands on the ground']], ['posts', ['Direklerin üstünde dursun, altı açık', 'On posts, open underneath']], ['boards', ['Yüksekte dursun, altı tahtayla kapalı', 'Raised, closed with boards']]]
export const LEGH = 40, LEGMIN = 24, LEGMAX = 160
/** a cellar, earth against the wall and bunkers leave no room for it */
export const legKind = (d: Record<string, any>): '' | 'posts' | 'boards' => !d.legs || d.bod || d.sink || d.cellar || d.style === 'concrete' || d.style === 'field' ? '' : d.legs === 'boards' ? 'boards' : 'posts'
/** how far the floor of a house was lifted */
export const liftOf = (o: { t?: string; d?: Record<string, any> }): number => o.t !== 'house' || !o.d || !legKind(o.d) ? 0 : Math.max(LEGMIN, Math.min(LEGMAX, Number(o.d.legh) || LEGH))
/** steps from the floor down to the ground, `drop` below it: how many, how high, how deep. In the camp of the game they are 8 high and 12 deep; one never climbs more than 11 */
export const stepsOf = (drop: number) => { const n = Math.max(2, Math.ceil(drop / (drop > 64 ? 10.5 : 9.5))); return { n, rise: drop / n, tread: 12, first: 14 } }
/** how far the steps reach out from the wall */
export const stepsRun = (drop: number) => { const s = stepsOf(drop); return s.first + (s.n - 1) * s.tread }
