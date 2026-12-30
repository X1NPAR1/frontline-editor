/** How strong the light of the game is, measured on compiled maps. Sun and sky add up as they are; lamps, each pressed below 1, and the light in the shadows are added to that in linear light. 1 shows a texture as it is. */
export const SUN = .464, SKY = .506, AMB = .529, LAMP = 130, GAMMA = 2.2
/** from above and from four sides: together they give flat ground all of the sky and a wall nearly half of it */
export const SKYDIRS: { d: [number, number, number]; k: number }[] = [{ d: [0, 0, 1], k: .25 }, ...[45, 135, 225, 315].map(a => ({ d: [Math.cos(a * Math.PI / 180) * .866, Math.sin(a * Math.PI / 180) * .866, .5] as [number, number, number], k: .375 }))]
/** light of a lamp at a distance; `c`: how directly the surface looks at it */
export const lampLight = (power: number, d: number, c = 1) => { const x = power * LAMP * Math.pow(Math.max(0, c), 1.35) / Math.max(1, d * d); return x / (1 + x) }
/** everything together on flat ground. `sky`: the share of the sky that is seen from there */
export const groundLight = (e: { sun: number; amb: number; sunpitch: number }, sunny = true, sky = 1, lamps: number[] = []) => Math.pow(Math.pow((sunny ? e.sun * SUN * Math.sin(e.sunpitch * Math.PI / 180) : 0) + e.sun * SKY * sky, GAMMA) + lamps.reduce((s, l) => s + Math.pow(l, GAMMA), 0) + AMB * e.amb, 1 / GAMMA)
/** beyond this a lamp cannot be seen any more */
export const lampReach = (power: number) => Math.sqrt(power * LAMP / .03)
/** the lamps that matter most for a place, nearest first; chosen ones come before all others */
export function nearLamps<T extends { p: number[]; power: number; id: string }>(L: T[], at: number[], n: number, sel: string[] = []): T[] {
  const far = (q: T) => (sel.includes(q.id) ? -1e6 : 0) + Math.hypot(q.p[0] - at[0], q.p[1] - at[1], q.p[2] - at[2]) - lampReach(q.power) * .3
  return L.filter(q => q.power > 0).map(q => [far(q), q] as const).sort((a, b) => a[0] - b[0]).slice(0, n).map(q => q[1])
}
