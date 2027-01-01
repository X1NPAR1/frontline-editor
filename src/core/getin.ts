/** Getting in and out of vehicles: which seat, and the motion of the original missions that fits it. */
import { SEATS, VEH } from './schema.ts'
import type { L } from './schema.ts'

export type Place = 'drv' | 'front' | 'back' | 'gun'
export const PLACES: [string, L][] = [['', ['Boş olan herhangi bir yere', 'Any free seat']], ['drv', ['Şoför koltuğuna', "The driver's seat"]], ['front', ['Şoförün yanına', 'Beside the driver']], ['back', ['Arkaya (kasaya)', 'The back']], ['gun', ['Makineli tüfeğin başına', 'The machine gun']]]
/** how he gets in; '' picks what fits the vehicle and the seat */
export const INHOW: [string, L][] = [['', ['Araca uygun olanı', 'The one that fits']], ['c1', ['Kasaya tırmansın 1', 'Climbs into the back 1']], ['c2', ['Kasaya tırmansın 2', 'Climbs into the back 2']], ['c3', ['Kasaya tırmansın 3', 'Climbs into the back 3']], ['step', ['Animasyonsuz, adım atıp binsin', 'Just steps in']], ['own', ['Animasyonu ben seçeyim', 'I choose the animation']]]
export const OUTHOW: [string, L][] = [['', ['Araca uygun olanı', 'The one that fits']], ['step', ['Animasyonsuz, adım atıp insin', 'Just steps out']], ['own', ['Animasyonu ben seçeyim', 'I choose the animation']]]
export const OUTWHO: [string, L][] = [['', ['Hepsi', 'All of them']], ['stay', ['Şoför kalsın, ötekiler insin', 'All but the driver']], ['pick', ['Yalnız seçtiğim', 'Only the one I choose']]]

export const TRUCKIN: Record<string, string> = { c1: 'germantruck_guyC_climbin', c2: 'germantruck_guyA_climbin', c3: 'germantruck_guyB_climbin' }

/** what kind of place seat number i of a vehicle is */
export function seatKind(veh: string, i: number): Place { const s = SEATS[veh]?.[i]; return s?.mg ? 'gun' : !i ? 'drv' : (veh === 'kubel' || veh === 'bmw') && i === 1 ? 'front' : 'back' }
export const hasPlace = (veh: string, k: string): boolean => !k || (SEATS[veh] ?? []).some((_, i) => seatKind(veh, i) === k)
/** he comes over the tail into the open back */
export const overTail = (veh: string, i: number): boolean => (VEH[veh]?.mod === 'truck' || veh === 'halftrack') && i > 0
/** the motion that fits and the point of the vehicle it was made round */
export function inMove(veh: string, i: number): [string, string] {
  if (veh === 'halftrack') return ['', ''] // the original missions have no motion for it
  if (overTail(veh, i)) return [TRUCKIN.c1, 'tag_climbnode']
  if (VEH[veh]?.mod === 'truck') return ['germantruck_driver_climbin', 'tag_driver']
  return veh === 'kubel' && i < 2 ? i ? ['kubelwagon_moody_jumpin', 'tag_passenger'] : ['kubelwagon_elder_jumpin', 'tag_driver'] : ['', '']
}
/** men who throw themselves out of a tank that blew up */
export const BAILS = ['tankgetout_right', 'tankgetout_left', 'tankgetout_back']
export const isTank = (veh?: string): boolean => ['tiger', 'panzeriv', 't34'].includes(VEH[veh ?? '']?.mod)
