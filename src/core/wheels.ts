import { loadModel, parseXModel } from './xmodel.ts'
/** Wheels and tracks that turn. The engine turns the picture of a wheel only when the name of its material starts with wheel_ or tread_.
 *  A few vehicles of the game have other names, so their wheels stand still: they get a copy with new names, made on the user's computer. */
const TREAD = /^metal@(soviettrucktread|halftracktread|halftrackwheeltread|hubtred|ktread)\.dds$/i, HUB = /^metal@(truckhub_front|truckhub_back|halftrackwheelhub|outerhubsdfkz|innerhubsdfkz|fronthubsdfkz|khub)\.dds$/i
export const STIFF = ['vehicle_truck_soviet', 'vehicle_halftrack', 'vehicle_german_kubelwagen']
export const wheelSkin = (s: string) => s.replace(TREAD, 'tread_metal@fe_$1.dds').replace(HUB, 'wheel_metal@fe_$1.dds')
/** the spare wheel on the bonnet stays as it is: parts that do not reach down to the ground, as "level of detail.number" */
export function spares(model: string, read: (n: string) => Uint8Array | null): Set<string> {
  const o = new Set<string>(), a = read('xmodel/' + model); if (!a) return o
  parseXModel(a).lods.forEach((l, k) => { try { loadModel(model, read, k).surfs.forEach((s, i) => { let z = 1e9; for (let v = 2; v < s.pos.length; v += 3) z = Math.min(z, s.pos[v]); if (z > 25 && wheelSkin(l.skins[i] ?? '') !== l.skins[i]) o.add(`${k}.${i}`) }) } catch { /* a level without a mesh of its own */ } })
  return o
}
/** the model a vehicle gets in the mission */
export const rolling = (model: string) => STIFF.includes(model) ? 'fe_run_' + model : model
/** the tracks of the halftrack creep in the game, five times slower than those of a tank: it gets a copy of its vehicle file with the number of the Tiger */
export const rollType = (t: string) => t === 'germanhalftrack' ? 'fe_halftrack' : t
export const quickTracks = (s: string) => s.replace(/(\\texureScrollScale\\)[^\\]*/i, (_, a) => a + '5.5')
