/** Lamps for streets and outer walls: a model of the game together with the light and the glow it gives. */
import type { V3 } from './xmodel.ts'
type L = [string, string]
export interface Lamp { l: L; /** hangs on a wall and looks away from it; the number is how far its origin stands before the wall */ wall?: number; /** where the bulb is, and where the light starts: just outside the lamp, or it would stand in its own shadow */ bulb: V3; from: V3; power: number; /** the same lamp when it is out */ off?: string; /** thickness of the post */ post?: number }
export const LAMPS: Record<string, Lamp> = {
  light_streetlight2on: { l: ['Sokak lambası', 'Street lamp'], bulb: [0, 0, 88], from: [0, 0, 102], power: 200, off: 'light_streetlight2off', post: 5 },
  light_streetlight1on: { l: ['Süslü sokak lambası', 'Fine street lamp'], bulb: [0, 0, 90], from: [0, 0, 105], power: 200, off: 'light_streetlight1off', post: 6 },
  light_yardlight1: { l: ['Yuvarlak bahçe lambası', 'Round garden lamp'], bulb: [0, 0, 78], from: [0, 0, 87], power: 200, post: 5 },
  light_lightpole1on: { l: ['Tahta direkte lamba', 'Lamp on a wooden pole'], bulb: [25, 0, 148], from: [26, 0, 143], power: 250, off: 'light_lightpole1off', post: 5 },
  light_lantern_on: { l: ['Yer feneri', 'Lantern'], bulb: [0, 0, 11], from: [0, 0, 35], power: 120, off: 'light_lantern' },
  light_ext_lamp1on: { l: ['Demir kollu duvar lambası', 'Wall lamp on an iron arm'], wall: 12, bulb: [2, 0, 6], from: [18, 0, 2], power: 200, off: 'light_ext_lamp1off' },
  light_ext_lamp2on: { l: ['Küçük duvar lambası', 'Small wall lamp'], wall: 0, bulb: [6, 0, 6], from: [24, 0, 4], power: 200, off: 'light_ext_lamp2off' },
  light_outdoorwalllight: { l: ['Büyük duvar feneri', 'Large wall lantern'], wall: 0, bulb: [20, 0, 16], from: [38, 0, 11], power: 200 },
  light_ind_light1on: { l: ['Fabrika lambası', 'Factory lamp'], wall: 0, bulb: [22, 0, -7], from: [22, 0, -13], power: 200, off: 'light_ind_light1off' },
}
export const lampOf = (model: unknown): Lamp | undefined => Object.hasOwn(LAMPS, String(model)) ? LAMPS[String(model)] : undefined
/** what a lamp starts with when it is put on the map */
export const lampNew = (model: string): Record<string, any> => { const l = lampOf(model); return l ? { lit: 'on', power: l.power } : {} }
/** the model that is really shown */
export const lampModel = (d: Record<string, any>): string => d.lit === 'off' && lampOf(d.model)?.off || d.model
/** bulb and start of the light around the origin of a lamp that is on, turned and scaled with it */
export function lampAt(d: Record<string, any>, yaw: number): { bulb: V3; from: V3 } | null {
  const l = lampOf(d.model); if (!l || d.lit !== 'on') return null
  const s = d.scale ?? 1, a = yaw * Math.PI / 180, r = (v: number) => Math.round(v * 100) / 100 + 0, t = (q: V3): V3 => [r((q[0] * Math.cos(a) - q[1] * Math.sin(a)) * s), r((q[0] * Math.sin(a) + q[1] * Math.cos(a)) * s), r(q[2] * s)]
  return { bulb: t(l.bulb), from: t(l.from) }
}
/** a lamp on a wall that looks to `yaw`, clicked at p */
export const onWallAt = (model: string, p: number[], yaw: number, scale = 1): V3 => { const w = (lampOf(model)?.wall ?? 0) * scale, a = yaw * Math.PI / 180, r = (v: number) => Math.round(v * 100) / 100; return [r(p[0] + Math.cos(a) * w), r(p[1] + Math.sin(a) * w), r(p[2])] }
