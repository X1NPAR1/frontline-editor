/** What an interaction can look like: the things of the game people really reach for, sorted by what the player does with them. */
import type { L } from './schema.ts'
export interface Look { m: string; l: L; for: string[]; /** what it turns into by itself */ then?: string }
export const LOOKS: Look[] = [
  { m: 'switch_objective_incomplete', l: ['Büyük şalter', 'Large switch'], for: ['press'], then: 'switch_objective_complete' }, { m: 'shipswitch1', l: ['Gemi şalteri', 'Ship switch'], for: ['press'] },
  { m: 'eureka_beacon_objective_incomplete', l: ['İşaret anteni (Pathfinder)', 'Signal antenna (Pathfinder)'], for: ['press', 'hold'], then: 'eureka_beacon' }, { m: 'legbag_objective', l: ['Paraşütçü çantası', 'Paratrooper’s bag'], for: ['take'] },
  { m: 'german_field_radio_objective', l: ['Sahra telsizi, parlak', 'Field radio, shining'], for: ['press', 'hold', 'shoot'] }, { m: 'german_field_radio', l: ['Sahra telsizi', 'Field radio'], for: ['press', 'hold', 'shoot'] },
  { m: 'german_radio1', l: ['Büyük telsiz', 'Large radio'], for: ['press', 'hold', 'shoot'] }, { m: 'german_radio2', l: ['Masa telsizi', 'Desk radio'], for: ['press', 'hold', 'shoot'] },
  { m: 'phoneplain', l: ['Telefon', 'Telephone'], for: ['press'] }, { m: 'equipment_russain_fieldphone', l: ['Sahra telefonu', 'Field telephone'], for: ['press'] }, { m: 'microphone', l: ['Mikrofon', 'Microphone'], for: ['press'] },
  { m: 'documents1_objective', l: ['Belgeler', 'Documents'], for: ['take'] }, { m: 'documents2_objective', l: ['Dosya', 'File'], for: ['take'] }, { m: 'codebook_objective', l: ['Şifre defteri', 'Code book'], for: ['take'] }, { m: 'patrol_log_objective', l: ['Devriye defteri', 'Patrol log'], for: ['take'] },
  { m: 'bookopen_objective', l: ['Açık defter', 'Open book'], for: ['take', 'press'] }, { m: 'artillerymap_objective', l: ['Topçu haritası', 'Artillery map'], for: ['take', 'press'] }, { m: 'stalingrad_papers', l: ['Dağınık kâğıtlar', 'Loose papers'], for: ['take', 'press'] },
  { m: 'explosivepack_objective', l: ['Patlayıcı paketi', 'Explosive pack'], for: ['take'] }, { m: 'bomb', l: ['Saatli bomba', 'Time bomb'], for: ['take'] },
  { m: 'explosivepack', l: ['C4 paketi', 'C4 pack'], for: ['bomb', 'defuse'] }, { m: 'bomb', l: ['Saatli bomba', 'Time bomb'], for: ['bomb', 'defuse'] }, { m: 'mp_bomb1_defuse', l: ['Büyük patlayıcı', 'Large charge'], for: ['bomb', 'defuse'] }, { m: 'USEquipment_Tank_Charge', l: ['Tanksavar kalıbı', 'Anti-tank charge'], for: ['bomb', 'defuse'] }]
export const lookOf = (m?: string) => LOOKS.find(q => q.m === m)
export const looksFor = (mode: string) => LOOKS.filter(q => q.for.includes(mode))
