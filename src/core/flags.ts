/** Flags, posters and signs. The pictures belong to the game and are only named here; each gets a small material of its own, because the
 *  ones of the game are made for models or lie flat on a wall. */
import type { L } from './schema.ts'
export interface Cloth { /** picture in the game, with its folder */ img: string; /** parts of it are cut away */ cut?: boolean; /** seen from behind as well */ two?: boolean }
const P = 'textures/german/posters/decal@poster_', S = 'textures/german/decal_metalnomask@'
export const CLOTHS: Record<string, Cloth> = {
  'fe/flag_reich': { img: 'textures/german/cloth_masked@flag_german1_np', cut: true, two: true }, 'fe/flag_war': { img: 'textures/german/cloth_masked@flag_kriegs1_np', cut: true, two: true },
  'fe/flag_big': { img: 'skins/shipflag2_np', cut: true, two: true }, 'fe/flag_torn': { img: 'skins/shipflag_np', cut: true, two: true }, 'fe/flag_soviet': { img: 'skins/russianboatflag', cut: true, two: true },
  ...Object.fromEntries(['arbeite', 'deutsch', 'luftwaffe', 'mitunfern', 'panzer', 'sieg', 'vsturm', 'waffen'].map(k => ['fe/poster_' + k, { img: P + k + '_np', cut: true }])), 'fe/poster_soviet': { img: 'textures/russia/posters/decal@poster_russian2_np', cut: true },
  ...Object.fromEntries(['controlroom', 'elevator', 'emergencyexit', 'enemylistening', 'entryforbidden', 'exit', 'highvoltage', 'machineroom', 'nosmoking2', 'restrictedarea', 'turbines'].map(k => ['fe/sign_' + k, { img: S + k, cut: true }])),
  'fe/map_wall': { img: 'textures/austria/decals/decal@chateau_map' },
}
export const isCloth = (sh: string): boolean => sh in CLOTHS
export const clothShaders = () => Object.entries(CLOTHS).map(([n, c]) => `textures/${n}\r\n{\r\n\tsurfaceparm nonsolid\r\n\tsurfaceparm nomarks\r\n${c.cut ? '\tsurfaceparm trans\r\n' : ''}${c.two ? '\tcull none\r\n' : ''}\tqer_editorimage ${c.img}.tga\r\n\t{\r\n\t\tmap ${c.img}.tga\r\n${c.cut ? '\t\talphaFunc GE128\r\n\t\tdepthWrite\r\n' : ''}\tnextbundle\r\n\t\tmap $lightmap\r\n\t}\r\n}\r\n`).join('\r\n')
/** width and height on a wall */
export const POSTERS: [string, L][] = [['arbeite', ['Afiş: işçi ve asker', 'Poster: worker and soldier']], ['deutsch', ['Afiş: kartal', 'Poster: eagle']], ['luftwaffe', ['Afiş: Luftwaffe', 'Poster: Luftwaffe']], ['mitunfern', ['Afiş: bayraklar', 'Poster: banners']], ['panzer', ['Afiş: tankçı', 'Poster: tank man']], ['sieg', ['Afiş: bayraklı asker', 'Poster: soldier with a flag']], ['vsturm', ['Afiş: Volkssturm', 'Poster: Volkssturm']], ['waffen', ['Afiş: miğferli asker', 'Poster: soldier in a helmet']], ['soviet', ['Afiş: Sovyet', 'Poster: Soviet']]]
/** name, words on it, picture, how wide and high it hangs */
export const SIGNS: [string, L, string, number, number][] = [
  ['achtung', ['Achtung! (dikkat)', 'Achtung! (danger)'], 'german/metal@achtung', 40, 20], ['minen', ['Minen (mayın)', 'Minen (mines)'], 'german/wood@minefield', 40, 20], ['bezirk', ['Sperrbezirk (yasak bölge)', 'Sperrbezirk (closed area)'], 'german/wood@restricted_area', 48, 48],
  ['gebiet', ['Sperrgebiet (girmek yasak)', 'Sperrgebiet (keep out)'], 'fe/sign_restrictedarea', 40, 40], ['verboten', ['Betreten verboten (girilmez)', 'Betreten verboten (no entry)'], 'fe/sign_entryforbidden', 56, 14], ['feind', ['Feind hört mit (düşman dinliyor)', 'Feind hört mit (enemy listens)'], 'fe/sign_enemylistening', 40, 40],
  ['volt', ['Gefahr! (yüksek gerilim)', 'Gefahr! (high voltage)'], 'fe/sign_highvoltage', 56, 14], ['kontroll', ['Kontrollraum (kontrol odası)', 'Kontrollraum (control room)'], 'fe/sign_controlroom', 56, 14], ['maschinen', ['Maschinenraum (makine dairesi)', 'Maschinenraum (engine room)'], 'fe/sign_machineroom', 56, 14],
  ['rauchen', ['Rauchen verboten (sigara içilmez)', 'Rauchen verboten (no smoking)'], 'fe/sign_nosmoking2', 56, 14], ['ausgang', ['Ausgang (çıkış)', 'Ausgang (exit)'], 'fe/sign_exit', 40, 20], ['not', ['Notausgang (acil çıkış)', 'Notausgang (emergency exit)'], 'fe/sign_emergencyexit', 56, 14],
  ['baracke', ['Barracks (İngilizce)', 'Barracks'], 'training/wood@sign_barracks', 72, 18], ['waffe', ['Weapons training (İngilizce)', 'Weapons training'], 'training/wood@sign_weaponstraining', 72, 18],
]
