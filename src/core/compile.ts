import { bridgeBrushes, deckNodes, deckOf } from './bridge.ts'
import { room as swing, solids } from './swing.ts'
import type { Leaf } from './swing.ts'
import { seqCode, sequences } from './owned.ts'
import { caulkFloors, goneWalls } from './groundcut.ts'
import { jumpPlan, jumps, sharesPlane } from './chute.ts'
import type { Bsp } from './bsp.ts'
import { wholeEnts } from './base.ts'
/** Project -> .map, .gsc, string table, sound table. */
import { COVKINDS, covClass, coversOf, gunHouse, zoneCovers } from './covers.ts'
import { areaPosts, garrisons, moreSpots, ownList, ownPost, placeAt, placeOf, planKey, planPosts, stockOf } from './posts.ts'
import { breach, outlineBox } from './breach.ts'
import { Brush, Patch, Xf, box, prism, mapText, planeOf, uvVectors, dot, stretch as pulled, stretchBox, stretchOf, caulked } from './mapfile.ts'
import type { Ent, Prim, V3 } from './mapfile.ts'
import { ACTS, CONDS, EVENTS } from './blocks.ts'
import type { Block } from './blocks.ts'
import { aiOf, heroOf, HERONAMES, defaults, firing, leadName, manAi, manName, manHp, reliefAis, isRack, itemLook, LEAN, crewOf, GUNS, menOf, SEATS, tagsOf, FLYER, KINDS, LINES, VEH } from './schema.ts'
import type { Act, Ev, Field, Obj, Project } from './schema.ts'
import { lean } from './fit.ts'
import { SEEMAX, fitSight, seeFar } from './sight.ts'
import { areaPts } from './area.ts'
import { FIRES, blastKey, blastSpot, blasts, heapAt, inSquare, isJunk, junkKey, junkName } from './blast.ts'
import { NATIONS, nationOf } from './player.ts'
import { alarmTones, hornParts, toneKey, tones } from './tones.ts'
import type { Tone } from './tones.ts'
import { mineSigns, snowy } from './obstacles.ts'
import { Ground, borderBrushes, builtOn, edgeBrushes, edgeLine, edgeModels, edgeOf, groundOf, inLine, linePts, rng, riverPrims, roadPatches, rowModels, edgeCards, lineCards, cardLight, farGround, farReach, solidTest, splitGround, terrainPatches, NATURAL, OVERS, climbOver, climbSnap, plantModels, thinOut, PLANTMAX, wallBrushes, worldPos, densify } from './world.ts'
import type { Placed } from './world.ts'
import { buildHouse, kit, underLeaf, units } from './house.ts'
import { houseWays } from './ways.ts'
import { bare, breaks, freeDoor } from './doors.ts'
import { dress, dropLeaves, freeWindow, pulledSpot, plugDoor, shutTight, winEff } from './windows.ts'
import type { WinSpot } from './windows.ts'
import { fillInside, hideInside } from './seal.ts'
import { buildingRuin, rubbleParts } from './ruin.ts'
import type { Ruin } from './ruin.ts'
import { eyeOf, mend } from './view.ts'
import { CLIMBS, blockPrims, expand, ladderPrims, waterPrims } from './extra.ts'

export interface ModelInfo { mins: V3; maxs: V3; coll: boolean }
export interface Assets { windows?(id: string): WinSpot[]; /** the body near the ground: back, right, front, left */ hull(n: string): number[] | null;
  model(name: string): ModelInfo | null
  alias(name: string): string[] | null          // stock rows with this name
  building(id: string): { prims: Prim[]; ents: Ent[]; nodes: { cls: string; o: V3; yaw: number; fl?: string }[]; box: number[] } | null
  size(shader: string): [number, number]
  hasAnim(name: string): boolean
  /** list of animations a name belongs to */
  animTree?(name: string): string | null
  /** picture file of a plain texture that may go under a second name */
  twin?(shader: string): string | null
  body?(shader: string): string | null
  /** script that dresses a soldier of this type */
  character?(ai: string): string | null
  /** entities of an original map that stay as they are, and its floors */
  text?(n: string): string | null
  base?(map: string): { bsp: Bsp; keep: Record<string, string>[]; floor: Ground['floor']; solids: () => [V3, number][][] } | null
}
/** name of our own sound and text tables; an original mission keeps its own next to them */
export const tableName = (p: Project) => (p.whole ? 'fe' : '') + p.map.replace(/[^a-z0-9]/g, '')
/** turn of a placed object with its own rest pose inside: rows of the matrix */
export function turnBy(yaw: number, pitch: number, roll: number, p2: number, r2: number): number[][] {
  const r = Math.PI / 180, z = (a: number) => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]], y = (a: number) => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]], x = (a: number) => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]], mul = (a: number[][], b: number[][]) => a.map(q => [0, 1, 2].map(j => q[0] * b[0][j] + q[1] * b[1][j] + q[2] * b[2][j]))
  return [y(pitch * r), x(roll * r), y(p2 * r), x(r2 * r)].reduce(mul, z(yaw * r))
}
/** the same turn as pitch, yaw, roll of the game */
export const eulers = (m: number[][]): V3 => { const d = 180 / Math.PI, c = Math.hypot(m[0][0], m[1][0]); return [Math.atan2(-m[2][0], c) * d, c > 1e-6 ? Math.atan2(m[1][0], m[0][0]) * d : Math.atan2(-m[0][1], m[1][1]) * d, c > 1e-6 ? Math.atan2(m[2][1], m[2][2]) * d : 0].map(v => Math.round(v * 100) / 100 + 0) as V3 }
/** the shining copy of a model: same shape, one of our own pulsing skins */
export function glowModel(b: Uint8Array, skin: string): Uint8Array {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let o = 26, lods = 0; const str = () => { const a = o; while (b[o]) o++; return o++ - a }
  for (let i = 0; i < 3; i++) { o += 4; if (str()) lods++ }
  o += 4; const n = v.getUint32(o, true); o += 4; for (let i = 0; i < n; i++) o += 4 + v.getUint32(o, true) * 48 + 36
  const out = [Buffer.from(b.subarray(0, o))]; for (let l = 0; l < lods; l++) { const k = v.getUint16(o, true); o += 2; for (let i = 0; i < k; i++) str(); const c = Buffer.alloc(2); c.writeUInt16LE(k); out.push(c, Buffer.from((skin + '.dds\0').repeat(k), 'latin1')) }
  return Buffer.concat(out)
}
/** n equal pieces along a line, first and last point kept */
export function evenLine(Q: [number, number][], n: number): [number, number][] {
  const at = [0]; for (let i = 1; i < Q.length; i++) at.push(at[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const len = at[at.length - 1]
  return Array.from({ length: n + 1 }, (_, k) => { const s = len * k / n; let i = 1; while (i < Q.length - 1 && at[i] < s) i++; const t = Math.min(1, Math.max(0, (s - at[i - 1]) / (at[i] - at[i - 1] || 1))); return [Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * t, Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * t] })
}
/** covers of one side that stand together share one bad place (the engine holds 32); a group never reaches a cover of another kind */
export function coverGroups(list: { o: V3; side: string }[], all: { o: V3; side: string }[], max = 110) {
  const out: { o: V3; side: string; r: number; m: V3[] }[] = [], ring = (m: V3[]) => { const o = [0, 1, 2].map(i => (Math.min(...m.map(q => q[i])) + Math.max(...m.map(q => q[i]))) / 2) as V3; return { o, r: Math.max(...m.map(q => Math.hypot(q[0] - o[0], q[1] - o[1]))) } }
  for (const c of list) {
    const g = out.find(g => { if (g.side !== c.side || Math.abs(g.o[2] - c.o[2]) > 24) return false; const m = [...g.m, c.o], q = ring(m); return q.r <= max && !all.some(a => a.side !== c.side && Math.abs(a.o[2] - q.o[2]) < 90 && Math.hypot(a.o[0] - q.o[0], a.o[1] - q.o[1]) < q.r + 30 + 16) })
    if (g) { g.m.push(c.o); Object.assign(g, ring(g.m)) } else out.push({ o: c.o, side: c.side, r: 0, m: [c.o] })
  }
  return out
}
export interface Built { /** places the limit of path points left without any */ far?: V3[]; glow: { model: string; color: string; sec: number; name: string }[];  map: string; gsc: string; /** scripts of the original mission as they are written */ gscs?: Record<string, string>; str: string; csv: string; ents: Ent[]; keep?: Record<string, string>[]; helper?: Ent[]; stats: { nodes: number; brushes: number; patches: number; ents: number; covers: number }; heavy: string[]; twins: Record<string, string>; /** breakable parts with no wall behind them */ empty: string[]; /** second names of textures with a shader */ again: Record<string, string>; extra?: { name: string; data: Uint8Array }[]; aliases: string[]; missing: string[]; wavs: string[]; /** seconds of the silent sounds that carry a subtitle */ quiet: number[] }

export const WEAPONS: [string, [string, string], string, string][] = [ // give name, label, pickup class, model
  ['m1garand', ['M1 Garand', 'M1 Garand'], 'weapon_m1garand', 'weapon_M1Garand'], ['m1carbine', ['M1 Karabina', 'M1 Carbine'], 'weapon_m1carbine', 'weapon_m1carbine'], ['thompson', ['Thompson', 'Thompson'], 'weapon_thompson', 'weapon_thompson'], ['bar', ['BAR', 'BAR'], 'weapon_bar', 'weapon_BAR'], ['springfield', ['Springfield (dürbünlü)', 'Springfield (scoped)'], 'weapon_springfield', 'weapon_springfield'], ['colt', ['Colt 45', 'Colt 45'], 'weapon_colt', 'weapon_colt45'], ['fraggrenade', ['El bombası (ABD)', 'Frag grenade'], 'weapon_fraggrenade', 'weapon_mk2fraggrenade'], ['mk1britishfrag', ['El bombası (İngiliz)', 'British grenade'], 'weapon_mk1britishfrag', 'weapon_british_handgrenade'], ['rgd-33russianfrag', ['El bombası (Sovyet)', 'Soviet grenade'], 'weapon_rgd-33russianfrag', 'weapon_russian_handgrenade'],
  ['enfield', ['Lee-Enfield', 'Lee-Enfield'], 'weapon_enfield', 'weapon_enfield'], ['sten', ['Sten', 'Sten'], 'weapon_sten', 'weapon_sten'], ['bren', ['Bren', 'Bren'], 'weapon_bren', 'weapon_bren'],
  ['mosin_nagant', ['Mosin-Nagant', 'Mosin-Nagant'], 'weapon_mosinnagant', 'weapon_mosinnagant'], ['mosin_nagant_sniper', ['Mosin (dürbünlü)', 'Mosin (scoped)'], 'weapon_mosinnagantsniper', 'weapon_mosinnagantscoped'], ['ppsh', ['PPSh-41', 'PPSh-41'], 'weapon_ppsh', 'weapon_ppsh'],
  ['kar98k', ['Kar98k', 'Kar98k'], 'weapon_kar98k', 'weapon_kAr98'], ['kar98k_sniper', ['Kar98k (dürbünlü)', 'Kar98k (scoped)'], 'weapon_kar98k_scoped', 'weapon_kar98scoped'], ['mp40', ['MP40', 'MP40'], 'weapon_mp40', 'weapon_MP40'], ['mp44', ['StG44', 'StG44'], 'weapon_mp44', 'weapon_mp44'], ['fg42', ['FG42', 'FG42'], 'weapon_fg42', 'weapon_FG42'], ['luger', ['Luger', 'Luger'], 'weapon_luger', 'weapon_luger'], ['panzerfaust', ['Panzerfaust', 'Panzerfaust'], 'weapon_panzerfaust', 'weapon_panzerfaust'], ['stielhandgranate', ['El bombası (Alman)', 'Stick grenade'], 'weapon_stielhandgranate', 'weapon_nebelhandgrenate'],
]
export const ITEMS: [string, [string, string], string][] = [['item_health_small', ['Küçük sağlık', 'Small health'], 'health_small'], ['item_health', ['Orta sağlık', 'Medium health'], 'health_medium'], ['item_health_large', ['Büyük sağlık', 'Large health'], 'health_large']]
const TR: Record<string, string> = { ğ: 'g', Ğ: 'G', ş: 's', Ş: 'S', ı: 'i', İ: 'I', '“': "'", '”': "'", '’': "'", '‘': "'", '…': '...', '–': '-', '—': '-', '"': "'" }
/** the game's fonts only know Latin-1 */
export const plain = (s: string) => s.replace(/\t/g, ' ').replace(/[^\n\x20-\x7e\xa1-\xff]|"/g, c => TR[c] ?? '?')
export const needsPlain = (s: string) => /[ğĞşŞıİ]/.test(s)
/** where the player rides: feet, relative to the vehicle */
function seatAt(v: string, w: string): number[] { const b = VEH[v].box, tr = VEH[v].mod === 'truck', z = tr ? 44 : v === 'halftrack' ? 30 : v === 'kubel' || v === 'bmw' ? 14 : b[5]; const back = b[0] + 40, mid = tr ? -70 : (b[0] + b[3]) / 2 - 20; return w === 'cab' ? tr ? [22, -20, 26] : [5, -14, z] : w === 'back' ? [back, 0, z] : w === 'left' ? [mid, 24, z] : w === 'right' ? [mid, -24, z] : [tr ? -30 : 0, 0, z] }
export const quietName = (sec: number) => `quiet_${Math.round(sec * 10)}.wav`
/** the text of an objective with the number still to go: the game puts it in place of %s, any other % would confuse it */
export const counted = (s: string, lang?: string) => `${s.replace(/%/g, '').replace(/\s+/g, ' ').trim()} ${lang === 'en' ? '[Remaining: %s]' : '[Kalan: %s]'}`.trim()
export function wrap(s: string, w = 72) { const o: string[] = []; for (const par of plain(s).split('\n')) { let l = ''; for (const q of par.split(/\s+/)) { if (l && (l + ' ' + q).length > w) { o.push(l); l = q } else l = l ? l + ' ' + q : q } if (l) o.push(l) } return o.slice(0, 5) }
export const mapName = (s: string) => { const n = plain(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^[^a-z]+/, '').slice(0, 24).replace(/_+$/, ''); return n || 'gorev' }
const N = (v: number) => String(Math.round(v * 100) / 100), S = (v: V3) => v.map(N).join(' ')
const hex = (c: string) => [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) / 255 * 1000) / 1000)
/** animations of the original flak guns: how the gun moves and what each man of the crew does */
const TREE: Record<string, string> = { panzer: 'panzerflak', f88: 'flak88', vier: 'artillery_flakvierling' }
function gunCode(k: string) {
  const mv = (s: string) => ['idle', 'fire', 'twitch', 'turn'].map(n => `\ta["${n}"] = %flak88_gun_${n}_${s};`)
  return ['', `#using_animtree ("${TREE[k]}");`, `gun_tree_${k} (g)`, '{', '\tself useanimtree (#animtree);', ...(k === 'vier' ? ['\tg.barrel[1] = %artillery_flakvierling_fire1;', '\tg.barrel[2] = %artillery_flakvierling_fire2;'] : []), '}', '', `gun_moves_${k} (job)`, '{', '\ta = [];',
    ...(k === 'panzer' ? ['\ta["fireA"] = %flakpanzer_gun_fire_a;', '\ta["fireB"] = %flakpanzer_gun_fire_b;'] : k === 'f88' ? ['\tif (job == "sky")', '\t{', ...mv('antiair').map(l => '\t' + l), '\t\treturn a;', '\t}', ...mv('antitank')] : []), '\treturn a;', '}', '', `gun_seats_${k} (i, job)`, '{',
    ...(k === 'panzer' ? ['\tself maps\\_panzer::flakers_animation (i);'] : k === 'f88' ? ['\tif (job == "sky")', '\t\tself maps\\_flak::flakers_animation_air (i);', '\telse', '\t\tself maps\\_flak::flakers_animation_tank (i);'] : []), '}', ''].join('\n')
}
const MINEFX = 'impacts/newimps/minefield'
const LINESTOCK: Record<string, string> = { fe_snd_fire: 'bigfire', fe_snd_roll: 'car_roll', fe_snd_plant: 'explo_plant_no_tick', fe_snd_boom: 'explo_metal_rand', fe_snd_door: 'truck_door_open', fe_snd_tick: 'bomb_tick', fe_snd_mine: 'minefield_click', fe_snd_mineboom: 'explo_mine', fe_snd_note: 'weap_pickup', fe_snd_incoming: 'mortar_incoming1 mortar_incoming2 mortar_incoming3 mortar_incoming4', fe_snd_mortar: 'mortar_explosion1 mortar_explosion2 mortar_explosion3 mortar_explosion4', fe_snd_fall: 'tankdrive_treefall', fe_snd_kick: 'wood_door_kick', fe_snd_locked: 'door_bounce', fe_snd_break: 'wood_break', fe_snd_shot: 'weap_mp40_fire', fe_snd_siren: 'air_raid_siren_pathfinder', fe_snd_hatch: 'dawnville_tank_hatch', fe_snd_tommy: 'weap_thompson_fire', fe_snd_ppsh: 'weap_ppsh_fire' }
/** the engine plays idle, drive, turret and gun of a vehicle by the names in its file. The game loads most of them only for its own maps, so every one that would be missing goes into the sound table of this map */
export function nativeSounds(A: Pick<Assets, "alias" | "text">, types: string[]): string[] {
  const out = new Set<string>(), file = (t: string) => { const q = (A.text?.(t) ?? '').split('\\'), o: Record<string, string> = {}; for (let i = 1; i + 1 < q.length; i += 2) o[q[i].toLowerCase()] = q[i + 1].trim(); return o }
  const need = (o: Record<string, string>) => { for (const [k, v] of Object.entries(o)) { if (!/snd|sound/.test(k) || !v) continue; const r = A.alias(v); if (r?.length && r.every((l: string) => { const c = (l.split(',')[14] ?? '').trim(); return c && !c.startsWith('!') && !/^all/i.test(c) })) out.add(v) } }
  for (const t of new Set(types.filter(Boolean))) { const v = file('vehicles/' + t.toLowerCase()); need(v); for (const [k, w] of Object.entries(v)) if (/weapon/.test(k) && w) need(file('weapons/sp/' + w.toLowerCase())) }
  return [...out]
}
/** planes have a sound of their own; everything on wheels and tracks is heard through the sounds of its vehicle file */
const ENGINE: Record<string, string> = { stuka: 'condor_highengine', c47: 'condor_highengine', condor: 'condor_highengine' }

/** settings that were never touched count with the default of their action */
const blastArgs = (t: string, a: Record<string, any>) => ({ ...defaults(ACTS[t].f), ...a })
class Gsc {
  p: Project; A: Assets; g: Ground; trace: boolean
  str: [string, string][] = []; texts = new Map<string, string>(); aliases = new Set<string>(); anims = new Set<string>(); fx = new Set<string>(); weapons = new Set<string>(); models = new Set<string>(); fns: string[] = []; fnN = 0; used = new Set<string>(); crowd = new Set<string>(); word: string; missing = new Set<string>(); wavs = new Set<string>()
  constructor(p: Project, A: Assets, g: Ground, trace: boolean) { this.p = p; this.A = A; this.g = g; this.trace = trace; this.word = tableName(p).toUpperCase().slice(0, 20) }
  text(s: string) { if (!s?.trim()) return '""'; const k = this.texts.get(s); if (k) return `"${k}"`; const id = 't' + (this.texts.size + 1); this.texts.set(s, id); return `"${id}"` }
  sound(a: string) { if (!a) return '""'; if (a.startsWith('wav:')) { this.wavs.add(a.slice(4)); return `"fe_${a.slice(4).replace(/\.wav$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '_')}"` } if (!this.A.alias(a)) this.missing.add('ses: ' + a); this.aliases.add(a); return `"fe_${a}"` }
  /** subtitles are drawn by the game itself, as in the original missions: the text belongs to a row of the sound table. A text without a voice gets a silent sound of its length. */
  spoken = new Map<string, { id: string; a: string; text: string; sec: number }>()
  voice(a: string, text: string, sec: number) { if (!text?.trim()) return this.sound(a); if (a) this.sound(a); const t = a ? 0 : Math.min(60, Math.max(1, Math.round((sec > 0 ? sec : 1.5 + wrap(text).length * 1.8) * 2) / 2)), k = `${a}|${t}|${text}`; let q = this.spoken.get(k); if (!q) this.spoken.set(k, q = { id: 's' + (this.spoken.size + 1), a, text, sec: t }); return `"fe_${q.id}"` }
  /** the arguments of a spoken line: with a voice, or silent for some seconds */
  say(who: string, snd: string, text: string, sec: number, face: string) { const v = this.voice(snd, text, sec), t = [...this.spoken.values()].find(q => `"fe_${q.id}"` === v); return `${who}, ${snd ? v : '""'}, ${snd ? '""' : v}, ${N(snd ? sec || 0 : t?.sec ?? sec ?? 0)}, ${face}` }
  /** music and background sound: the game stops with an error when such a sound has a place in the world (voices, shots), so every one gets a copy without */
  back = new Map<string, string>()
  background(a: string) { if (!a) return '""'; if (!a.startsWith('wav:') && !this.A.alias(a)) this.missing.add('ses: ' + a); const k = 'fe_bg_' + a.replace(/^wav:/, '').replace(/\.wav$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '_'); this.back.set(k, a); return `"${k}"` }
  /** own copy of a sound with its own reach, so it is heard from its side of the map */
  placed = new Map<string, { a: string; range: number; vol: number; loop: boolean }>()
  place(a: string, range: number, vol: number, loop: boolean) { if (a.startsWith('wav:')) this.wavs.add(a.slice(4)); else if (!this.A.alias(a)) this.missing.add('ses: ' + a); const k = `fe_p${loop ? '' : 'r'}_${Math.round(range)}_${Math.round(vol)}_${a.replace(/\.wav$/i, '').replace(/[^A-Za-z0-9_]+/g, '_')}`; this.placed.set(k, { a, range, vol, loop }); return `"${k}"` }
  val(f: Field, v: any): string {
    switch (f.f) {
      case 'num': case 'range': return N(Number(v) || 0).replace(/^-(.*)$/, '(0 - $1)')
      case 'bool': return v ? '1' : '0'
      case 'long': return this.text(String(v ?? ''))
      case 'music': return this.background(v ?? '')
      case 'sound': return this.sound(v ?? '')
      case 'model': if (v) this.models.add(v); return `"${v ? 'xmodel/' + v : ''}"`
      case 'anim': if (v) { if (!this.A.hasAnim(v)) this.missing.add('animasyon: ' + v); this.anims.add(v) } return `"${v ?? ''}"`
      case 'fx': if (v) this.fx.add(v); return `"${v ?? ''}"`
      case 'weapon': if (v) this.weapons.add(v); return `"${v ?? ''}"`
      case 'refs': return `maps\\_fe::names (${((v ?? []) as string[]).slice(0, 8).map(q => `"${q}"`).join(', ')})`
      case 'ref': return `"${String(v ?? '').replace(/^#/, '')}"`
      case 'sel': return f.k === 'n' ? String(v) : `"${v ?? ''}"`
      default: return `"${plain(String(v ?? '')).replace(/\\/g, '')}"`
    }
  }
  /** the worked out places of every order to take position */ plans = new Map<string, string>()
  /** what shots and blasts leave behind */ ruins = new Map<string, string>(); /** sirens, calls and radios */ tones = new Map<string, string>()
  call(pre: string, defs: Record<string, Block>, t: string, a: Record<string, any>, first?: string) { const b = defs[t]; if (!b) throw new Error('unknown block ' + t); const F = (k: string) => b.f.find(f => f.k === k)!; if (pre === 'a' && t === 'say') return `maps\\_fe::a_say (${this.say(this.val(F('u'), a.u ?? F('u').def), a.snd ?? '', a.text ?? '', Number(a.sec) || 0, this.val(F('face'), a.face ?? ''))})`; if (pre === 'a' && t === 'garrison') return `maps\\_fe::a_garrison (${this.val(F('u'), a.u ?? '')}, "${this.plans.get(planKey(a)) ?? ''}", ${this.val(F('o'), a.o ?? '')}, ${this.val(F('m'), a.m ?? '')}, ${a.relief ?? true ? 1 : 0}, ${a.fix ? 1 : 0}, ${a.call ?? true ? 1 : 0}, ${this.val(F('dr'), a.dr ?? '')}, "${a.dhow === 'open' ? 'open' : 'kick'}", ${this.val(F('dw'), a.dw ?? '')})`; if (pre === 'a' && t === 'vshot') return `maps\\_fe::a_vshot (${this.val(F('v'), a.v ?? '')}, ${this.val(F('p'), a.p ?? '')}, "${this.ruins.get(blastKey(blastArgs(t, a))) ?? ''}")`; if (pre === 'a' && t === 'tone') return `maps\\_fe::a_tone ("${this.tones.get(toneKey(blastArgs(t, a))) ?? ''}")`; if (pre === 'a' && t === 'ruin') return `maps\\_fe::a_ruin (${this.val(F('p'), a.p ?? '')}, "${this.ruins.get(blastKey(blastArgs(t, a))) ?? ''}")`; if (pre === 'a' && t === 'sub') return `maps\\_fe::a_sub (${this.voice('', a.text ?? '', Number(a.sec) || 4)})`; const args = b.f.map(f => this.val(f, t === 'obj' && f.k === 'text' && a.opt && a.pre?.trim() ? `${a.pre.trim()} ${a.text ?? ''}` : t === 'objleft' && f.k === 'text' ? counted(a.text ?? '', this.p.lang) : a[f.k] ?? f.def)); if (first !== undefined) args.unshift(first); return `maps\\_fe::${pre}_${t} (${args.join(', ')})` }
  owns = 0
  tr(s: string, ind: string) { return this.trace ? `${ind}println ("FE RUN ${s}");\n` : '' }
  acts(list: Act[], ind = '\t'): string {
    let o = ''
    for (const a of list ?? []) {
      if (a.off) continue
      if (a.bg && ['loop', 'pick', 'code'].includes(a.t)) { o += `${ind}self thread ${this.fn([{ ...a, bg: false }])} ();\n`; continue }
      if (a.t === 'loop') { const f = this.fn(a.a.acts); o += this.tr('a_loop', ind) + `${ind}for (i = 0; i < ${Math.max(1, Math.round(a.a.n))}; i++)\n${ind}{\n${ind}\tself ${f} ();\n${ind}\twait (0.05);\n${ind}}\n`; continue }
      if (a.t === 'pick') { const l = (a.a.acts ?? []).filter((q: Act) => !q.off); if (!l.length) continue; o += this.tr('a_pick', ind) + `${ind}r = randomint (${l.length});\n`; l.forEach((q: Act, i: number) => { o += `${ind}if (r == ${i})\n${ind}\tself ${this.fn([q])} ();\n` }); continue }
      if (a.t === 'code') { const code = plain(a.a.code ?? '').replaceAll("'", '"'); if (/\bself\b/.test(code)) { const f = `own_${++this.owns}`; this.fns.push(`${f} ()\n{\n${code.split('\n').map(l => '\t' + l).join('\n')}\n}\n`); o += this.tr('a_code', ind) + `${ind}fe_me = self maps\\_fe::me();\n${ind}if (isdefined (fe_me))\n${ind}\tfe_me ${f} ();\n`; continue }
        o += this.tr('a_code', ind) + code.split('\n').map(l => ind + l).join('\n') + '\n'; continue }
      if (a.t === 'breakdoor' && ['charge', 'bomb'].includes(a.a.how)) for (const m of ['explosivepack', 'explosivepack_objective']) this.models.add(m)
      this.used.add(a.t); if (a.t === 'crowd') this.crowd.add(a.a.ai); if (a.t === 'picture') this.used.add('img:' + a.a.img)
      o += this.tr('a_' + a.t, ind) + `${ind}self ${a.bg ? 'thread ' : ''}${this.call('a', ACTS, a.t, a.a)};\n`
    }
    return o
  }
  fn(list: Act[], name?: string) { const n = name ?? 'part_' + ++this.fnN; const body = this.acts(list); this.fns.push(`${n} ()\n{\n${body}}\n`); return n }
}
/** The game does not start a map in which a path point touches more than two others. Plain points go first, then covers, the places of the men last */
export function uncrowd<T extends { o: V3; name?: string; cls: string }>(N: T[], stock: V3[] = []): T[] {
  const G = new Map<string, T[]>(), cell = (x: number, y: number) => x + ',' + y, c = (v: number) => Math.floor(v / 40), gone = new Set<T>()
  const old = new Set(stock.map(o => ({ o, cls: '' }) as T)), all = [...N, ...old]
  for (const n of all) { const k = cell(c(n.o[0]), c(n.o[1])); (G.get(k) ?? G.set(k, []).get(k)!).push(n) }
  const near = (n: T) => { const R: T[] = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of G.get(cell(c(n.o[0]) + a, c(n.o[1]) + b)) ?? []) if (q !== n && !gone.has(q) && Math.abs(q.o[0] - n.o[0]) < 33 && Math.abs(q.o[1] - n.o[1]) < 33 && Math.abs(q.o[2] - n.o[2]) < 73) R.push(q); return R }
  const rank = (n: T) => old.has(n) ? 9 : n.name ? n.name.startsWith('fe_post_') ? 2 : 3 : n.cls === 'node_pathnode' ? 0 : 1
  for (const n of all) { if (gone.has(n)) continue; let R = near(n); while (R.length > 2) { const L = [n, ...R].map(q => ({ q, r: rank(q), k: near(q).length })).sort((a, b) => a.r - b.r || b.k - a.k); if (old.has(L[0].q)) break; gone.add(L[0].q); if (L[0].q === n) break; R = near(n) } }
  return N.filter(n => !gone.has(n))
}
const BLOCKING = new Set(['wait', 'waitsig', 'unload', 'talk', 'say', 'anim', 'look', 'fire', 'loop', 'pick', 'title', 'intro', 'tankhunt', 'black', 'kick', 'hop', 'picture', 'cam', 'topple', 'until', 'mg', 'board', 'siege', 'vwaves'])
const usesSelf = (l: Act[]): boolean => (l ?? []).some(a => a.t === 'code' && /\bself\b/.test(a.a.code ?? '') || Object.entries(a.a).some(([k, v]) => v === '@self' || (k === 'acts' && usesSelf(v))))

export function build(p: Project, A: Assets, opt: { trace?: boolean; from?: string; /** share of the plants that stays */ lean?: number } = {}): Built {
  const seqd = sequences(expand(p)); p = seqd.p
  const foot = (o: Obj) => stretchBox(A.building(o.d.b)?.box, o.d) as any
  const cardCol = cardLight(p.env.sun, hex(p.env.suncolor), p.env.amb, hex(p.env.ambcolor))
  const B = p.base ? A.base?.(p.base) ?? null : null, g = new Ground(p, foot, B?.floor), G = new Gsc(p, A, g, !!opt.trace), ents: Ent[] = [], world: Prim[] = [], live = p.objs.filter(o => !o.hidden), by = new Map(p.objs.map(o => [o.id, o]))
  const E = (cls: string, at: V3 | null, yaw: number | V3, k: Record<string, string | number> = {}, prims: Prim[] = []) => { const e: Record<string, string> = { classname: cls }; if (at) e.origin = S(at); if (typeof yaw !== 'number' || yaw) e.angles = typeof yaw === 'number' ? `0 ${N(yaw)} 0` : S(yaw); for (const [a, b] of Object.entries(k)) if (b !== '') e[a] = String(b); ents.push({ k: e, prims }) }
  // ---- ground and shell
  const soil = terrainPatches(p, g), busyAt = p.terrain.cut?.length ? live.filter(o => !['plants', 'edge'].includes(o.t)).flatMap((o): number[][] => KINDS[o.t].poly ? linePts(o) : [[o.p[0], o.p[1]]]) : []
  world.push(...soil.filter(q => q.sh !== 'common/caulk'), ...caulkFloors(soil.filter(q => q.sh === 'common/caulk'), (x, y) => busyAt.reduce((m, q) => Math.min(m, Math.hypot(q[0] - x, q[1] - y)), 1e9)))
  const land = farGround(p, g), half = g.half, H = half + farReach(p, half), again: Record<string, string> = {}
  // coarse light is enough out there: fine light would fill the light store of the engine
  for (const q of land) { const n = `fe/far_${q.sh.split('/').pop()!.replace(/\W/g, '_')}`, body = A.body?.(q.sh), file = body ? null : A.twin?.(q.sh); if (body) again[n] = body.replace('{', '{\n\tq3map_lightmapsamplesize 128'); else if (file) again[n] = `{\n\tq3map_lightmapsamplesize 128\n\tsurfaceparm ${/snow/.test(n) ? 'snow' : /grass/.test(n) ? 'grass' : 'dirt'}\n\t{\n\t\tmap ${file.replace(/\.\w+$/, '')}\n\t\trgbGen exactVertex\n\tnextbundle\n\t\tmap $lightmap\n\t}\n}`; else continue; q.sh = n }
  world.push(...land); let lo = Infinity, hi = -Infinity; for (const h of g.h) { lo = Math.min(lo, h); hi = Math.max(hi, h) } if (g.fine) lo = Math.min(lo, g.low)
  const planes = live.filter(o => o.t === 'vehicle' && VEH[o.d.veh]?.air), planned = JSON.stringify([p.events.filter(e => e.enabled), live.map(o => o.d.acts ?? 0)]), flying = !p.base && (planes.some(o => o.d.move) || /"t":"(fly|planedo)"/.test(planned))
  const sky = p.env.sky, zb = Math.floor(lo / 16) * 16 - 128, zt = Math.ceil(Math.max(hi + (flying ? 4400 : 2600), ...live.filter(jumps).map(o => jumpPlan(o, p, (x, y) => g.at(x, y)).mid[2] + 900)) / 16) * 16, step = 2048
  const holes = !p.base && !!groundOf(p).gone?.length, stood = holes ? builtOn(live, foot) : null, housed = holes ? builtOn(live, foot, ['house', 'building']) : null
  // erased ground: nobody walks into it, and whoever gets there all the same does not fall for ever
  if (holes) { world.push(...goneWalls(groundOf(p), zb, zt, stood!)); E('trigger_hurt', null, 0, { dmg: 10000 }, [box(-half, -half, zb + 4, half, half, zb + 44, 'common/trigger')]) }
  if (!p.base) {
  const shell = (b: Brush) => { b.detail = false; world.push(b) }
  for (let a = -H; a < H; a += step) for (let b = -H; b < H; b += step) { const c = Math.min(H, a + step), d = Math.min(H, b + step); shell(box(a, b, zb - 16, c, d, zb, holes ? { side: 'common/caulk', top: sky } : 'common/caulk')); shell(box(a, b, zt, c, d, zt + 16, { side: 'common/caulk', bottom: sky })) }
  for (let a = -H; a < H; a += step) { const c = Math.min(H, a + step); for (let z = zb; z < zt; z += 1024) { const e = Math.min(zt, z + 1024)
    shell(box(-H - 16, a, z, -H, c, e, { side: 'common/caulk', ends: ['common/caulk', sky, 'common/caulk', 'common/caulk'] })); shell(box(H, a, z, H + 16, c, e, { side: 'common/caulk', ends: ['common/caulk', 'common/caulk', 'common/caulk', sky] }))
    shell(box(a, -H - 16, z, c, -H, e, { side: 'common/caulk', ends: ['common/caulk', 'common/caulk', sky, 'common/caulk'] })); shell(box(a, H, z, c, H + 16, e, { side: 'common/caulk', ends: [sky, 'common/caulk', 'common/caulk', 'common/caulk'] })) } }
  // nobody walks out of the field, though the land goes on
  for (let a = -half; a < half; a += 1024) { const c = Math.min(half, a + 1024); for (const q of [box(-half - 16, a, zb, -half, c, zt, 'common/clip'), box(half, a, zb, half + 16, c, zt, 'common/clip'), box(a, -half - 16, zb, c, -half, zt, 'common/clip'), box(a, half, zb, c, half + 16, zt, 'common/clip')]) world.push(q) }
  }
  const rim = edgeOf(p), rimL = rim ? edgeLine(rim) : null
  // ---- things
  const nodes: { cls: string; o: V3; yaw: number; name?: string; fl?: string; side?: string; way?: boolean; up?: boolean }[] = [], covers: typeof nodes = [], blocks: Brush[] = []
  // woods together stay below what the tools and the game can hold
  const sown = thinOut(live.filter(o => o.t === 'plants').map(o => [o.id, plantModels(o, g, live, foot)] as [string, ReturnType<typeof plantModels>]), Math.round(PLANTMAX * (opt.lean ?? 1)))
  const moves: string[] = [], racks: string[] = [], glass: Obj[] = []; const usedBy = new Set<string>(); const scan = (v: any) => { if (typeof v === 'string') usedBy.add(v); else if (Array.isArray(v)) v.forEach(scan); else if (v && typeof v === 'object') Object.values(v).forEach(scan) }; scan(p.events); for (const o of p.objs) { scan(o.d.acts); scan(o.d.kills); if (o.t === 'use') scan(o.d.obj); if (o.d.glow || o.d.shove) usedBy.add(o.id); if (o.d.keys?.length) { usedBy.add(o.id); const c = worldPos(g, o), Q = [{ p: [0, 0, 0], yaw: o.yaw, pitch: o.d.pitch ?? 0, roll: o.d.roll ?? 0, sec: 1 }, ...o.d.keys]; moves.push(...Q.map((q: any, i: number) => `\tmaps\\_fe::key ("${o.id}", ${i}, (${[0, 1, 2].map(k => N(c[k] + q.p[k])).join(', ')}), (${N(q.pitch)}, ${N(q.yaw)}, ${N(q.roll)}), ${N(Math.max(.05, q.sec))});`), `\tlevel.fe_keyway["${o.id}"] = "${o.d.kloop ?? 'once'}";`, `\tlevel.fe_keysoft["${o.id}"] = ${o.d.ksoft === false ? 0 : 1};`, ...(o.d.kstart === 'begin' ? [`\tthread maps\\_fe::play_keys ("${o.id}");`] : [])) } }
  /** buildings and walls that come down during the mission are made of loose pieces */
  const falls = new Set<string>(); const seek = (v: any) => { if (Array.isArray(v)) v.forEach(seek); else if (v && typeof v === 'object') { if (v.t === 'collapse' && v.a?.o && v.a.how !== 'burn') falls.add(v.a.o); Object.values(v).forEach(seek) } }; seek(p.events); for (const o of p.objs) { seek(o.d.acts); if (o.t === 'use' && o.d.how !== 'burn') (o.d.kills ?? []).forEach((k: string) => falls.add(k)) }
  // shots and blasts: what they take away becomes something the game can hide, what they leave waits unseen
  const junk = new Map<string, string>(); for (const a of blasts(p)) { const q = inSquare(p, a, o => worldPos(g, o)); for (const k of [...a.gone ?? [], ...q.gone]) { junk.set(k, junkName(k)); if (!isJunk(k)) usedBy.add(k) } for (const k of q.guns) usedBy.add(k) }
  const org4 = (c: V3) => box(c[0] - 4, c[1] - 4, c[2] - 4, c[0] + 4, c[1] + 4, c[2] + 4, 'common/origin')
  /** cuts a structure into blocks that fall one by one and hides a heap of rubble under it */
  const loosen = (o: Obj, pr: Prim[], at: V3, yaw: number) => {
    const f = yaw * Math.PI / 180, c = Math.cos(f), s = Math.sin(f), mid = (q: Prim): V3 => { const v = q instanceof Brush ? q.verts() : q.rows.flat().map(z => (z as any).slice(0, 3)) as V3[]; const m = [0, 1, 2].map(i => (Math.min(...v.map(z => z[i])) + Math.max(...v.map(z => z[i]))) / 2) as V3, dx = m[0] - at[0], dy = m[1] - at[1]; return [dx * c + dy * s, -dx * s + dy * c, m[2] - at[2]] }
    const M = pr.map(mid), W = Math.max(48, ...M.map(m => Math.abs(m[0]))), L = Math.max(16, ...M.map(m => Math.abs(m[1]))), H2 = Math.max(48, ...M.map(m => m[2])), nx = Math.max(1, Math.min(4, Math.round(W / 130))), ny = Math.max(1, Math.min(4, Math.round(L / 130))), G2 = new Map<string, number[]>()
    M.forEach((m, i) => { const k = [Math.min(nx - 1, Math.floor((m[0] + W) / (2 * W + 1) * nx)), Math.min(ny - 1, Math.floor((m[1] + L) / (2 * L + 1) * ny)), Math.max(0, Math.floor(m[2] / 160))].join(); (G2.get(k) ?? G2.set(k, []).get(k)!).push(i) })
    for (const l of G2.values()) { const q = [0, 1, 2].map(k => Math.round(l.reduce((a, i) => a + M[i][k], 0) / l.length)) as V3, w = [at[0] + q[0] * c - q[1] * s, at[1] + q[0] * s + q[1] * c, at[2] + q[2]].map(Math.round) as V3; E('script_brushmodel', null, 0, { targetname: 'fe_' + o.id }, [...l.map(i => pr[i]), org4(w)]) }
    const votes = new Map<string, number>(); for (const q of pr) if (q instanceof Brush) for (const z of q.faces) if (!/^common|glass|window|roof|decal|masked|wood|trim|floor|ground/.test(z.sh)) votes.set(z.sh, (votes.get(z.sh) ?? 0) + 1); const sh = o.t === 'house' ? kit(o.d.style).out : [...votes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'normandy/brick@redbrick1', R = rng(o.id.length * 97 + M.length), X = new Xf(yaw, at), heap: Brush[] = []
    const n = Math.max(3, Math.min(26, Math.round(W * L / 9000) + 3)); for (let i = 0; i < n; i++) { const r = Math.min(26 + R() * 46, Math.max(W, 40)), hx = (R() * 2 - 1) * Math.max(0, W - r * .6), hy = (R() * 2 - 1) * Math.max(0, L - r * .5), k = 5 + Math.floor(R() * 3), a0 = R() * 6, top = 8 + R() * 24; for (let j = 0; j < 2; j++) heap.push(prism(Array.from({ length: k }, (_, z) => { const a = a0 + z / k * Math.PI * 2, q = r * (j ? .55 : 1) * (.8 + .2 * Math.cos(z * 2.1 + a0)); return [hx + Math.cos(a) * q, hy + Math.sin(a) * q] as [number, number] }), -8, top * (j ? 1.8 : 1), sh).moved(X)) }
    // what is left of the walls: uneven stumps that slope down into the rubble
    if (L > 60) for (const e of [0, 1, 2, 3]) { const len = e % 2 ? L : W, v = e % 2 ? W : L, v0 = e < 2 ? v - 12 : -v, v1 = v0 + 12; let h0 = 20 + R() * 60; for (let a = -len; a < len - 6; a += 22) { const b2 = Math.min(len, a + 22), h1 = Math.max(-6, Math.min(118, h0 + (R() - .56) * 58)), q: [number, number][] = e % 2 ? [[v0, a], [v1, a], [v1, b2], [v0, b2]] : [[a, v0], [b2, v0], [b2, v1], [a, v1]]; if (Math.max(h0, h1) > -2) heap.push(prism(q, -10, (e % 2 ? [h0, h0, h1, h1] : [h0, h1, h1, h0]).map(z => Math.max(-6, z)), sh).moved(X)); h0 = R() < .12 ? R() * 90 : h1 } }
    E('script_brushmodel', null, 0, { targetname: `fe_${o.id}_r`, script_noteworthy: 'fe_hide' }, [...heap, org4(at.map(Math.round) as V3)])
    doorCode.push('\tb = spawnstruct();', `\tb.w = ${N(W * 2)};`, `\tb.l = ${N(L * 2)};`, `\tb.h = ${N(H2)};`, `\tb.r = ${N(Math.hypot(W, L))};`, `\tb.c = ${String(Math.round(1e4 * c) / 1e4)};`, `\tb.s = ${String(Math.round(1e4 * s) / 1e4)};`, `\tlevel.fe_big["${o.id}"] = b;`, `\tlevel.fe_org["${o.id}"] = (${at.map(N).join(', ')});`)
  }
  /** only burning: the script just needs the size */
  const sizeOnly = (o: Obj, at: V3, w: number, l: number, h: number) => { if (!usedBy.has(o.id) || falls.has(o.id)) return; const f = o.yaw * Math.PI / 180; doorCode.push('\tb = spawnstruct();', `\tb.w = ${N(w)};`, `\tb.l = ${N(l)};`, `\tb.h = ${N(h)};`, `\tb.r = ${N(Math.hypot(w, l) / 2)};`, `\tb.c = ${String(Math.round(1e4 * Math.cos(f)) / 1e4)};`, `\tb.s = ${String(Math.round(1e4 * Math.sin(f)) / 1e4)};`, `\tlevel.fe_big["${o.id}"] = b;`, `\tlevel.fe_org["${o.id}"] = (${at.map(N).join(', ')});`); E('script_origin', at, 0, { targetname: 'fe_' + o.id }) }
  const burning: { o: Obj; p: V3; fx: string; every: number }[] = []
  const wreck = (o: Obj, r: Ruin, x: Xf, all: boolean) => { // all: heaps, beams and lights too; a house has put them in its own lists
    world.push(...r.marks.map(q => q.moved(x))); for (const q of r.fires) burning.push({ o, p: x.pt(q.p), fx: q.fx, every: q.every }); if (!all) return
    const pr = r.prims.map(q => q.moved(x)); world.push(...pr); blocks.push(...pr); for (const m of r.props) model({ ...m, p: x.pt(m.p), ang: [m.ang[0], m.ang[1] + o.yaw, m.ang[2]] }); for (const l of r.lights) E('light', x.pt(l.p), 0, { light: l.power, _color: hex(l.color).join(' '), overbrightShift: 1 })
  }
  const model = (m: Placed, ent?: Obj) => {
    const i = A.model(m.model); if (!i) { G.missing.add('model: ' + m.model); return }
    const x = new Xf(m.ang[1], m.p), c = i.mins.map((v, k) => v * m.scale + (k < 2 ? 1 : 0)) as V3, d = i.maxs.map((v, k) => v * m.scale - (k < 2 ? 1 : 0)) as V3, tree = /tree|spruce|pine|fir(high)?|poster|decal|shadow_|grass|foliage|ivy|vine/.test(m.model), sol = m.solid && d[2] > 14 && d[0] - c[0] > 6 && d[1] - c[1] > 6
    const turnM = m.ang[0] || m.ang[2] ? turnBy(m.ang[1], m.ang[0], m.ang[2], 0, 0) : null, put = (b: Brush) => { if (!turnM) return b.moved(x); const q = new Brush(b.faces.map(f => ({ ...f, p: f.p.map(v => turnM.map((r, k) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2] + m.p[k])) as [V3, V3, V3] }))); q.detail = b.detail; return q }
    const clip = tree ? box(-9, -9, 0, 9, 9, Math.min(160, d[2]), 'common/clip') : box(c[0], c[1], c[2], d[0], d[1], Math.max(d[2], c[2] + 4), 'common/clip_nosight')
    if (ent) {
      const k: Record<string, string | number> = { targetname: 'fe_' + ent.id }; if (ent.d.hide) k.script_noteworthy = 'fe_hide'; if (ent.d.crushed) k.script_noteworthy = 'fe_crush'; if (m.scale !== 1) k.modelscale = m.scale
      E('script_model', m.p, m.ang, { ...k, model: 'xmodel/' + m.model }); G.models.add(m.model); if (ent.d.shove) { const h = A.hull(m.model)!.map(v => v * m.scale); shoveIt(ent, m.p, m.ang[1], [h[0], h[1]], [h[2], h[3]]) }
      if (sol) { const org = m.p.map(Math.round) as V3; E('script_brushmodel', null, 0, { ...k, modelscale: '', spawnflags: 1 }, [put(clip), box(org[0] - 4, org[1] - 4, org[2] - 4, org[0] + 4, org[1] + 4, org[2] + 4, 'common/origin')]); blocks.push(put(clip)) }
      return
    }
    // the game hangs while loading when this one is a misc_model next to any other; the 1012 others are fine
    if (m.model === 'stalingrad_megaphone') { E('script_model', m.p, m.ang, { model: 'xmodel/' + m.model }); G.models.add(m.model) }
    else E('misc_model', m.p, m.ang, { model: 'xmodel/' + m.model, ...(m.scale !== 1 ? { modelscale: N(m.scale) } : {}) })
    if (sol) { const b = put(clip); blocks.push(b); if (!i.coll) world.push(b) }
  }
  const shoves: string[] = [], shoveIt = (o: Obj, at: V3, yaw: number, lo: number[], hi: number[]) => { const c = Math.cos(yaw * Math.PI / 180), q = Math.sin(yaw * Math.PI / 180), mx = (lo[0] + hi[0]) / 2, my = (lo[1] + hi[1]) / 2; shoves.push(o.id); gen.push('\ts = spawnstruct();', `\ts.org = (${N(at[0] + mx * c - my * q)}, ${N(at[1] + mx * q + my * c)}, ${N(at[2])});`, `\ts.c = ${N(c)};`, `\ts.s = ${N(q)};`, `\ts.w = ${N((hi[0] - lo[0]) / 2)};`, `\ts.l = ${N((hi[1] - lo[1]) / 2)};`, `\ts.how = "${o.d.shove}";`, `\ts.deg = ${o.d.sdeg ?? 75};`, `\ts.side = "${o.d.sside ?? ''}";`, `\ts.dist = ${o.d.sdist ?? 300};`, `\tlevel.fe_shove["${o.id}"] = s;`) }
  const doorCode: string[] = [], brks: string[] = [], empty: string[] = []
  const gen: string[] = doorCode
  // which side of an outer door is the inside: the men and the swing of the door go by that
  const roofs = live.flatMap(o => { const b = o.t === 'house' ? [-o.d.w / 2, -o.d.l / 2, o.d.w / 2, o.d.l / 2] : o.t === 'building' ? foot(o) : null; return b ? [{ c: Math.cos(o.yaw * Math.PI / 180), s: Math.sin(o.yaw * Math.PI / 180), p: o.p, b, m: o.t === 'house' ? 24 : 110 }] : [] })
  const doorIn = (tg: string, mid: V3, leaf: number) => { for (const r of roofs) { const dx = mid[0] - r.p[0], dy = mid[1] - r.p[1], x = dx * r.c + dy * r.s, y = dy * r.c - dx * r.s, E4 = [x - r.b[0], y - r.b[1], r.b[2] - x, r.b[3] - y], a = (leaf + 90) * Math.PI / 180, n = [Math.cos(a), Math.sin(a)], nx = n[0] * r.c + n[1] * r.s, ny = n[1] * r.c - n[0] * r.s
    if (Math.min(...E4) < -24) continue; const D = [[1, 0], [0, 1], [-1, 0], [0, -1]].map((q, i) => [q[0] * nx + q[1] * ny, E4[i]]).filter(q => Math.abs(q[0]) > .7).sort((u, v) => u[1] - v[1])[0]; if (!D || D[1] > r.m) continue
    const k = D[0] > 0 ? 1 : -1, mx = (r.b[0] + r.b[2]) / 2, my = (r.b[1] + r.b[3]) / 2; doorCode.push(`\td.inn = (${N(n[0] * k)}, ${N(n[1] * k)}, 0);`, `\td.bc = (${N(r.p[0] + mx * r.c - my * r.s)}, ${N(r.p[1] + mx * r.s + my * r.c)}, 0);`, `\td.bx = (${N(r.c)}, ${N(r.s)}, 0);`, `\td.bw = ${N((r.b[2] - r.b[0]) / 2)};`, `\td.bl = ${N((r.b[3] - r.b[1]) / 2)};`); return } }
  const leaves: Leaf[] = []
  const door = (o: Obj, key: string, tg: string, kind: string, mid: V3, leaf: number, half: number, hinge: V3) => { leaves.push({ tg, hinge, mid, leaf }); const s = o.d.dset?.[key.replace(/[lr]$/, '')] ?? {}, v = (k: string, d: number) => N(Number(s[k] ?? o.d[k] ?? d)), pair = /[lr]$/.test(key) ? tg.slice(0, -1) + (key.endsWith('l') ? 'r' : 'l') : ''; if (kind === 'bomb') for (const m of ['explosivepack', 'explosivepack_objective']) G.models.add(m)
    doorCode.push('\td = spawnstruct();', `\td.kind = "${kind}";`, `\td.org = (${N(mid[0])}, ${N(mid[1])}, ${N(mid[2])});`, `\td.leaf = ${N(((leaf % 360) + 360) % 360)};`, `\td.half = ${N(half)};`, `\td.fuse = ${v('dfuse', 8)};`, `\td.hold = ${v('dhold', 2)};`, `\td.hurt = ${v('dhurt', 0)};`, `\td.fall = "${s.dfall ?? o.d.dfall ?? 'fly'}";`, `\td.mate = "${pair}";`, `\td.ref = "${tg.slice(5)}";`, ...(/r$/.test(key) ? ['\td.right = 1;'] : []), `\tlevel.fe_door["${tg}"] = d;`); doorIn(tg, mid, leaf) }
  const hitBox = (tg: string, b: Brush) => E('trigger_damage', null, 0, { targetname: 'fe_doorhit', target: tg }, [b])
  for (const o of live) {
    const at = worldPos(g, o); g.from(o.p[2])
    if (o.t === 'ent') { if (usedBy.has(o.id)) { const k = o.d.keys0; if (!k.targetname) k.targetname = 'fe_' + o.id; gen.push(`\tlevel.fe_name["${o.id}"] = "${plain(k.targetname)}";`, `\tlevel.fe_org["${o.id}"] = (${at.map(N).join(', ')});`) } continue }
    switch (o.t) {
      case 'part': { const u = usedBy.has(o.id) || o.d.hide; E('script_brushmodel', at, [o.d.pitch ?? 0, o.yaw, o.d.roll ?? 0], { model: '*' + o.d.n, spawnflags: 1, ...(o.d.door ? { targetname: 'fe_door_' + o.id, target: `fe_d_${o.id}:0`, script_noteworthy: 'fe_door' } : u ? { targetname: 'fe_' + o.id, ...(o.d.hide ? { script_noteworthy: 'fe_hide' } : {}) } : {}) }); break }
      case 'prop': { const i = A.model(o.d.model), s = o.d.scale ?? 1, f = lean(g, o, i && [i.mins[0] * s, i.mins[1] * s, i.maxs[0] * s, i.maxs[1] * s], i ? -i.mins[2] * s : 0); model({ model: o.d.model, p: [at[0], at[1], at[2] + f.up], ang: [f.pitch, o.yaw, f.roll], scale: o.d.scale ?? 1, solid: o.d.solid }, o.d.live || usedBy.has(o.id) ? o : undefined); break }
      case 'edge': if (o === rim) { world.push(...edgeBrushes(o, g), ...edgeCards(o, g, cardCol)); edgeModels(o, g).forEach(m => model(m)) } break
      case 'plants': break // below: they go by what else there is to see
      case 'wall': {
        if (LINES[o.d.line]?.group === 'card') { world.push(...lineCards(o, g, cardCol)); break }
        if (o.d.crush && !falls.has(o.id)) { // short pieces, so that only the part that was hit breaks
          if (LINES[o.d.line].group === 'row') { rowModels(o, g).forEach(m => model(m, { ...o, d: { ...o.d, crushed: 1 } })); break }
          let P = linePts(o); if (o.d.closed && P.length > 2) P = [...P, P[0]]; const holes = live.filter(q => q.t === 'brk')
          for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 84)), q = (t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let j = 0; j < n; j++) { const c = q((j + .5) / n), bits = wallBrushes({ ...o, p: [0, 0, o.p[2]], yaw: 0, d: { ...o.d, closed: false, pts: [q(j / n), q((j + 1) / n)] } }, g); /* a hole was drawn here: this piece stays in the wall so that the hole can be cut out of it */ if (holes.some(h => breach(bits, h, worldPos(g, h)).hit)) { world.push(...bits); blocks.push(...bits); continue } E('script_brushmodel', null, 0, { targetname: 'fe_' + o.id, script_noteworthy: 'fe_crush', spawnflags: 1 }, [...bits, org4([Math.round(c[0]), Math.round(c[1]), Math.round(g.at(c[0], c[1]) + (o.d.h ?? 48) / 2)])]); blocks.push(...bits) } }
          doorCode.push(`\tlevel.fe_org["${o.id}"] = (${at.map(N).join(', ')});`); break
        }
        const w = wallBrushes(o, g), L = LINES[o.d.line]; if (L.group === 'row') { const r = rowModels(o, g); r.forEach(m => model(m)); } else { const q = linePts(o), xs = q.map(z => z[0]), ys = q.map(z => z[1]), ma = q.length > 1 ? Math.atan2(q[q.length - 1][1] - q[0][1], q[q.length - 1][0] - q[0][0]) * 180 / Math.PI : 0, m = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2] as [number, number], ct: V3 = [m[0], m[1], g.at(...m)]; if (falls.has(o.id)) loosen(o, w, ct, ma); else { world.push(...w); sizeOnly({ ...o, yaw: ma }, ct, Math.hypot(xs[0] - xs[xs.length - 1], ys[0] - ys[ys.length - 1]), 16, o.d.h ?? 100) } blocks.push(...w) } break }
      case 'river': world.push(...riverPrims(o, g)); break
      case 'bridge': { world.push(...bridgeBrushes(o, g)); const d = deckOf(o, g); if (d) for (const v of deckNodes(d)) nodes.push({ cls: 'node_pathnode', o: v, yaw: 0, way: true }); break }
      case 'road': world.push(...roadPatches(o, g, live)); break
      case 'border': { const w = borderBrushes(o, g), one = o.d.who === 'axis' || o.d.who === 'allies'; if (one) { const L = linePts(o), Q = o.d.closed && L.length > 2 ? [...L, L[0]] : L, len = Q.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - Q[i][0], q[1] - Q[i][1]), 0), D = evenLine(Q, Math.max(1, Math.min(12, Math.round(len / 90)))), E2 = evenLine(Q, Math.max(1, Math.min(32, Math.round(len / 60)))), r = Math.round(Math.max(56, len / 24 + 10)); D.forEach((q, i) => moves.push(`\tmaps\\_fe::ban ("${o.id}", ${i}, (${N(q[0])}, ${N(q[1])}, ${N(g.at(q[0], q[1]) - 20)}), ${r}, ${N(o.d.h ?? 340)}, "${o.d.who}");`)); E2.slice(1).forEach((q, i) => moves.push(`\tmaps\\_fe::ban_line ("${o.id}", ${i}, ${[E2[i], q].map(v => `(${N(v[0])}, ${N(v[1])}, ${N(g.at(v[0], v[1]))})`).join(', ')});`)); moves.push(`\tthread maps\\_fe::a_wallon ("${o.id}", ${o.d.off ? 0 : 1});`) } else if (o.d.off || usedBy.has(o.id)) { E('script_brushmodel', null, 0, { targetname: 'fe_' + o.id, spawnflags: 1 }, w); if (o.d.off) moves.push(`\tthread maps\\_fe::a_wallon ("${o.id}", 0);`) } else world.push(...w); break }
      case 'block': { if (o.d.shove) shoveIt(o, at, o.yaw, [-o.d.w / 2, -o.d.l / 2], [o.d.w / 2, o.d.l / 2]); const x = new Xf(o.yaw, at), pr = blockPrims(o).map(b => b.moved(x)); if (o.d.live || o.d.glass || usedBy.has(o.id)) { const c = at.map(Math.round) as V3; if (o.d.glass) { E('trigger_damage', null, 0, { targetname: 'fe_glass', target: 'fe_' + o.id }, [box(-o.d.w / 2 - 4, -o.d.l / 2 - 4, 0, o.d.w / 2 + 4, o.d.l / 2 + 4, o.d.h + 2, 'common/trigger').moved(x)]); glass.push(o) } E('script_brushmodel', null, 0, { targetname: 'fe_' + o.id, spawnflags: 1, ...(o.d.hide ? { script_noteworthy: 'fe_hide' } : {}) }, [...pr, box(c[0] - 4, c[1] - 4, c[2] - 4, c[0] + 4, c[1] + 4, c[2] + 4, 'common/origin')]) } else world.push(...pr); blocks.push(...pr); break }
      case 'water': { const x = new Xf(o.yaw, at); world.push(...waterPrims(o).map(b => b.moved(x))); break }
      case 'horn': { const x = new Xf(o.yaw, at), H = hornParts(o), pr = H.prims.map(b => b.moved(x)); for (const b of pr) b.detail = true; world.push(...pr); blocks.push(...pr); for (const m of H.props) model({ ...m, p: x.pt(m.p), ang: [m.ang[0], m.ang[1] + o.yaw, m.ang[2]] }); break }
      case 'ladder': { const x = new Xf(o.yaw, at), [c, ...r] = ladderPrims(o).map(b => b.moved(x)); c.detail = true; world.push(c, ...r); blocks.push(c); break }
      case 'climb': { const c = CLIMBS[o.d.how]; let yw = o.yaw; const sn = !c.dz ? climbSnap(o, live, c.fwd) : null; if (sn) { at[0] = sn[0]; at[1] = sn[1]; yw = sn[2] } const over = OVERS.includes(o.d.how) ? climbOver(o, live, c.fwd, g) : 0, how = over > 66 ? 'jump_over_high_wall' : o.d.how; const f = yw * Math.PI / 180, sx = -Math.sin(f) * 34, sy = Math.cos(f) * 34, b: V3 = [at[0] + Math.cos(f) * c.fwd, at[1] + Math.sin(f) * c.fwd, at[2] + c.dz], z = Math.abs(c.dz) < 60 && !p.base ? g.at(b[0], b[1]) : b[2]; b[2] = c.dz ? b[2] : Math.abs(z - at[2]) < 60 ? z : at[2]; const pair = (a: V3, e: V3, yaw: number, n: string) => { E('node_negotiation_begin', [a[0], a[1], a[2] + 24], yaw, { animscript: how, target: n }); E('node_negotiation_end', [e[0], e[1], e[2] + 24], yaw, { targetname: n }) }; if (usedBy.has(o.id)) gen.push('\tc = spawnstruct();', `\tc.org = (${at.map(N).join(', ')});`, `\tc.yaw = ${N(yw)};`, `\tc.fwd = ${c.fwd};`, `\tc.dz = ${c.dz};`, `\tc.how = "${o.d.how}";`, `\tc.top = ${N(over)};`, `\tlevel.fe_climb["${o.id}"] = c;`, `\tlevel.fe_org["${o.id}"] = c.org;`); if (over > NATURAL) break; pair(at, b, yw, `fe_${o.id}_e`); if (o.d.both && !c.dz) pair([b[0] + sx, b[1] + sy, b[2]], [at[0] + sx, at[1] + sy, at[2]], (yw + 180) % 360, `fe_${o.id}_f`); break }
      case 'house': {
        const h = buildHouse(o, !falls.has(o.id)), x = new Xf(o.yaw, [at[0], at[1], at[2] + 6]); for (const b of h.prims) if (b.fit) stretch(b, b.fit, A.size(b.faces[2].sh))
        if (o.d.noin) { const q = hideInside(h.prims); h.prims = [...q.prims as Brush[], ...falls.has(o.id) ? [] : fillInside(q.prims, q.sees)] }
        const pr = h.prims.map(b => b.moved(x)), down = falls.has(o.id); if (down) loosen(o, pr, x.pt([0, 0, 0]), o.yaw); else { world.push(...pr); sizeOnly(o, x.pt([0, 0, 0]), o.d.w, o.d.l, o.d.fl * 150) } blocks.push(...pr)
        for (const d of h.doors) {
          const c = x.pt(d.hinge).map(Math.round) as V3, tg = `fe_d_${o.id}:${d.key}`; for (const b of d.prims) if (b.fit) stretch(b, b.fit, A.size(b.faces[0].sh))
          E('script_brushmodel', null, 0, { targetname: 'fe_door_' + o.id, target: tg, script_noteworthy: 'fe_door', spawnflags: 1 }, [...d.prims.map(b => b.moved(x)), box(c[0] - 2, c[1] - 2, c[2] - 2, c[0] + 2, c[1] + 2, c[2] + 2, 'common/origin')])
          door(o, d.key, tg, d.kind, x.pt(d.mid), d.leaf + o.yaw, 1.5, x.pt(d.hinge)); if (breaks(d.kind)) { const [p, q] = d.size; hitBox(tg, box(Math.min(p[0], q[0]), Math.min(p[1], q[1]), p[2], Math.max(p[0], q[0]), Math.max(p[1], q[1]), q[2], 'common/trigger').moved(x)) }
        }
        for (const m of h.props) model({ ...m, p: x.pt(m.p), ang: [m.ang[0], m.ang[1] + o.yaw, m.ang[2]] }, down ? { ...o, d: {} } : junk.has(junkKey(o, m)) ? { ...o, id: junk.get(junkKey(o, m))!, d: {} } : undefined)
        for (const l of h.lights) E('light', x.pt(l.p), 0, { light: l.power, _color: hex(l.color).join(' '), overbrightShift: 1 })
        for (const n of h.nodes) nodes.push({ cls: 'node_pathnode', o: x.pt(n), yaw: 0, way: !h.fill.has(n) }); for (const n of houseWays(o, h)) nodes.push({ cls: 'node_pathnode', o: x.pt(n), yaw: 0, way: true })
        wreck(o, h.ruin, x, false)
        break
      }
      case 'building': {
        const b0 = A.building(o.d.b); if (!b0) { G.missing.add('bina: ' + o.d.b); break } const shut = !!o.d.noin, WA = o.d.winset || shut ? A.windows?.(o.d.b) ?? [] : [], WS = WA.filter(q => !q.door), b1 = WS.length ? { ...b0, prims: dropLeaves(o, WS, b0.prims) } : b0, b = pulled(o.d.caulk?.length ? { ...b1, prims: caulked(b1.prims, o.d.caulk) } : b1, o.d), wk = stretchOf(o.d), WP = WS.map(q => pulledSpot(q, wk)), WD = WP.flatMap(q => dress(q, winEff(o, q))), tight = WP.filter(q => { const s = winEff(o, q); return (s.pane || s.shut) && shutTight(q, s) }); for (const q of WD) if (q.fit) stretch(q, q.fit, A.size(q.faces[0].sh))
        let seen: ((p: V3) => boolean) | null = null; if (shut) { const D = WA.filter(q => q.door).map(q => plugDoor(pulledSpot(q, wk))); for (const q of D) stretch(q, q.fit!, A.size(q.faces[0].sh)); const h = hideInside([...b.prims, ...WD, ...D, ...b.ents.filter(e => e.k.targetname === 'fe_stockdoor').flatMap(e => e.prims.filter(q => !(q instanceof Brush && q.faces.some(f => f.sh === 'common/origin'))))]); b.prims = [...h.prims, ...falls.has(o.id) ? [] : fillInside(h.prims, h.sees)]; WD.length = 0; seen = h.sees }
        let nd = 0; const x = new Xf(o.yaw, [at[0], at[1], at[2] + (o.d.dz ?? 1)]), pr = [...b.prims, ...WD].map(q => q.moved(x)); if (falls.has(o.id)) loosen(o, pr, x.pt([0, 0, 0]), o.yaw); else { world.push(...pr); sizeOnly(o, x.pt([0, 0, 0]), b.box[2] - b.box[0], b.box[3] - b.box[1], 200) } blocks.push(...pr.filter((q): q is Brush => q instanceof Brush))
        if (o.d.ents !== false) for (const e of b.ents) { if (seen) { if (e.k.targetname === 'fe_stockdoor') continue; const q = e.k.origin?.split(' ').map(Number); if (q && !seen([q[0], q[1], q[2] + 12])) continue } const k = { ...e.k }; if (falls.has(o.id) && k.classname === 'misc_model') { k.classname = 'script_model'; k.targetname = 'fe_' + o.id; G.models.add(k.model.replace(/^xmodel\//, '')) } if (k.origin) k.origin = S(x.pt(k.origin.split(' ').map(Number) as V3)); const a = (k.angles ?? '0 0 0').split(' ').map(Number); k.angles = S([a[0], a[1] + o.yaw, a[2]]); const pm = e.prims.map(q => q.moved(x))
          if (k.targetname === 'fe_stockdoor') { const i = nd++, set = o.d.dset?.[i] ?? {}, kind = set.kind || o.d.dkind || 'open', tg = `fe_d_${o.id}:${i}`, V = pm.flatMap(q => q instanceof Brush && !q.faces.some(f => f.sh === 'common/origin') ? q.verts() : []), O = pm.flatMap(q => q instanceof Brush && q.faces.some(f => f.sh === 'common/origin') ? q.verts() : []), mid = (l: V3[]) => [0, 1, 2].map(i => l.reduce((s, v) => s + v[i], 0) / Math.max(1, l.length)) as V3, c = mid(V), h = O.length ? mid(O) : c; if (kind === 'none') continue; k.targetname = 'fe_door_' + o.id; k.target = tg; k.script_noteworthy = 'fe_door'; k.spawnflags = '1'; if (V.length) { const lo = [0, 1, 2].map(i => Math.min(...V.map(v => v[i]))), hi = [0, 1, 2].map(i => Math.max(...V.map(v => v[i]))); door(o, String(i), tg, kind, [c[0], c[1], lo[2]], Math.atan2(c[1] - h[1], c[0] - h[0]) * 180 / Math.PI, 2.5, h); if (breaks(kind)) hitBox(tg, box(lo[0] - 14, lo[1] - 14, lo[2], hi[0] + 14, hi[1] + 14, hi[2], 'common/trigger')) } }
          ents.push({ k, prims: pm }) }
        const ru = buildingRuin(shut ? { ...o, d: { ...o.d, rub: 0, hfire: 0 } } : o, b.box, b.nodes.filter(n => n.cls === 'node_pathnode').map(n => n.o)); wreck(o, ru, x, true)
        for (const n of b.nodes) if (seen && !seen([n.o[0], n.o[1], n.o[2] + 30])) continue; else if (ru.heaps.some(q => Math.abs(q.z - n.o[2]) < 50 && Math.hypot(q.x - n.o[0], q.y - n.o[1]) < q.r + 16)) continue; else if (n.cls !== 'node_pathnode' && tight.some(q => Math.hypot(q.p[0] - n.o[0], q.p[1] - n.o[1]) < 52 && q.p[2] > n.o[2] - 10 && q.p[2] < n.o[2] + 80)) nodes.push({ cls: 'node_pathnode', o: x.pt(n.o), yaw: n.yaw + o.yaw, fl: n.fl }); else if (n.cls === 'node_pathnode' || !/cover|conceal/.test(n.cls)) (n.cls === 'node_pathnode' ? nodes : covers).push({ cls: n.cls, o: x.pt(n.o), yaw: n.yaw + o.yaw, fl: n.fl })
        break
      }
      case 'window': { const x = new Xf(o.yaw, at), l = freeWindow(o); for (const b of l) if (b.fit) stretch(b, b.fit, A.size(b.faces[0].sh)); const pr = l.map(b => b.moved(x)); world.push(...pr); blocks.push(...pr); break }
      case 'door': {
        const d = freeDoor(o), x = new Xf(o.yaw, at), c = x.pt(d.hinge).map(Math.round) as V3, tg = `fe_d_${o.id}:0`; for (const b of d.prims) if (b.fit) stretch(b, b.fit, A.size(b.faces[0].sh))
        E('script_brushmodel', null, 0, { targetname: 'fe_door_' + o.id, target: tg, script_noteworthy: 'fe_door', spawnflags: 1 }, [...d.prims.map(b => b.moved(x)), box(c[0] - 2, c[1] - 2, c[2] - 2, c[0] + 2, c[1] + 2, c[2] + 2, 'common/origin')])
        door(o, '', tg, d.kind, x.pt(d.mid), d.leaf + o.yaw, 1.5, x.pt(d.hinge)); if (breaks(d.kind)) { const [p, q] = d.size; hitBox(tg, box(p[0], p[1], p[2], q[0], q[1], q[2], 'common/trigger').moved(x)) }
        for (const s of [-40, 0, 40]) nodes.push({ cls: 'node_pathnode', o: x.pt([0, s, 0]), yaw: 0 })
        break
      }
      case 'rubble': wreck(o, rubbleParts(o), new Xf(o.yaw, at), true); break
      case 'flak': { // the gun itself is made by the script; here its solid base, the box that is hit and the place for the bomb
        const x = new Xf(o.yaw, at), q = GUNS[o.d.gun ?? 'panzer'], B = (b: number[], sh: string) => box(b[0], b[1], b[2], b[3], b[4], b[5], sh).moved(x); world.push(B(q.clip, 'common/clip')); blocks.push(B([q.box[0], q.box[1], 0, q.box[3], q.box[4], 60], 'common/clip'))
        E('trigger_damage', null, 0, { targetname: 'fe_gunhit_' + o.id, wait: .05, spawnflags: 99 }, [B(q.box, 'common/trigger')])
        if (o.d.bomb !== false) { const m = x.pt(q.bomb as V3).map(Math.round) as V3; E('trigger_use', null, 0, { targetname: 'fe_gunbomb_' + o.id }, [box(m[0] - 34, m[1] - 34, m[2] - 40, m[0] + 34, m[1] + 34, m[2] + 30, 'common/trigger'), org4(m)]) }
        const b = x.pt([q.box[0] - 90, 0, 0]); nodes.push({ cls: 'node_pathnode', o: [b[0], b[1], g.at(b[0], b[1])], yaw: o.yaw }); break
      }
      case 'light': { const c = hex(o.d.color); E('light', at, 0, { light: o.d.power, _color: c.join(' '), overbrightShift: 1 }); if (o.d.corona) E('corona', at, 0, { scale: .3, zcutoff: -.15, zfadeout: -.25, color: c.join(' ') }); break }
      case 'item': {
        const w = WEAPONS.find(q => q[0] === o.d.item), it = ITEMS.find(q => q[0] === o.d.item), k = itemLook(o.d), F = lean(g, o), own = !!(o.d.pitch || o.d.roll), nm: Record<string, string> = usedBy.has(o.id) ? { targetname: 'fe_' + o.id } : {}; if (!w) { if (it) E(it[0], [at[0], at[1], at[2] + 4 + F.up], [F.pitch, o.yaw, F.roll], { model: 'xmodel/' + it[2], ...nm }); break }
        const md = k.box ? o.d.box : w[3], M = turnBy(o.yaw, F.pitch, F.roll, k.pitch, k.roll), low = (n: string, m: number[][]) => { const q = A.model(n); if (!q) return 0; let z = 1e9; for (let c = 0; c < 8; c++) z = Math.min(z, m[2][0] * (c & 1 ? q.maxs[0] : q.mins[0]) + m[2][1] * (c & 2 ? q.maxs[1] : q.mins[1]) + m[2][2] * (c & 4 ? q.maxs[2] : q.mins[2])); return -z }, up = F.up + (k.roll && !own ? 6 : low(md, own ? M : turnBy(o.yaw, 0, 0, k.pitch, k.roll))), ang = eulers(M); G.weapons.add(w[0])
        if (!isRack(o.d)) { E(w[2], [at[0], at[1], at[2] + up], ang, { model: 'xmodel/' + w[3], spawnflags: 1, ...nm }); break }
        // a box keeps its place and the weapon of the player leans beside it; a single one gives its place away
        const b = A.model(md), f = o.yaw * Math.PI / 180, side = k.box && b ? b.maxs[0] + 9 : 0, rest = k.box ? eulers(turnBy(o.yaw + 90, 0, 0, LEAN, 0)) : ang; G.models.add(md)
        const V = (v: number[]) => `(${v.map(N).join(', ')})`
        racks.push('\ts = spawnstruct();', `\ts.org = ${V([at[0], at[1], at[2] + up])};`, `\ts.ang = ${V(ang)};`, `\ts.model = "xmodel/${md}";`, `\ts.gun = "${w[0]}";`, `\ts.box = ${k.box ? 1 : 0};`, `\ts.left = ${o.d.cnt ? o.d.cnt : 9999};`, `\ts.swap = ${o.d.swap ? 1 : 0};`, `\ts.reach = ${o.d.reach ?? 80};`, `\ts.restorg = ${V(k.box ? [at[0] + Math.cos(f) * side, at[1] + Math.sin(f) * side, at[2] + 16] : [at[0], at[1], at[2] + up])};`, `\ts.restang = ${V(rest)};`, `\ts.stock = "${w[0] === 'panzerfaust' ? 'panzer' : 'back'}";`, '\ts.hint = "";', `\tlevel.fe_rack["${o.id}"] = s;`, `\tthread maps\\_fe::rack ("${o.id}");`); break
      }
      case 'mg': E('misc_mg42', [at[0], at[1], at[2]], o.yaw, { targetname: 'fe_' + o.id, weaponinfo: 'mg42_bipod_' + o.d.h, model: 'xmodel/mg42_bipod', convergencetime: 2, leftarc: o.d.arc, rightarc: o.d.arc, toparc: 25, bottomarc: 25, accuracy: .3, aiSpread: 2, playerSpread: 1 }); break
      case 'wp': nodes.push({ cls: 'node_pathnode', o: at, yaw: o.yaw, name: 'fe_' + o.id }); break
      case 'cover': covers.unshift({ cls: covClass(String(o.d.cov)), o: at, yaw: o.yaw, side: o.d.side }); break
      case 'coverzone': break
    }
    if (COVKINDS.includes(o.t)) for (const q of coversOf(o, g, { model: n => A.model(n), building: id => A.building(id)?.nodes ?? null })) covers.push(q)
  }
  { const L = [...sown.values()].flat(), fixed = ents.filter(e => e.k.classname === 'misc_model').map(e => e.k.origin.split(' ').map(Number).slice(0, 2) as [number, number]), keep = fitSight(L, fixed, half, { max: Math.round(SEEMAX * (opt.lean ?? 1)), far: seeFar(p), rim: rimL as [number, number][] | null })
    L.forEach((m, i) => { if (keep[i]) model({ ...m, p: m.p.map(v => Math.round(v)) as V3, ang: m.ang.map(v => Math.round(v)) as V3 }) }) }
  for (const a of blasts(p)) {
    const k = blastKey(a); if (G.ruins.has(k)) continue; const id = 'r' + G.ruins.size, T = by.get(String(a.p)), gun = by.get(a.m) ?? (T?.t === 'mg' ? T : undefined), t0 = gun ?? T; G.ruins.set(k, id); const sq = inSquare(p, a, o => worldPos(g, o))
    const F = FIRES[a.fire], host = t0 && by.get(t0.d.host ?? (t0.t === 'mg' ? gunHouse(t0, live, g, foot) : '')); if (F) G.fx.add(F.fx)
    if (a.rub && t0) { const c = blastSpot(gun, worldPos(g, t0)).map(Math.round) as V3; E('script_brushmodel', null, 0, { targetname: 'fe_ruin_' + id, script_noteworthy: 'fe_hide' }, [...heapAt(c, host?.t === 'house' ? kit(host.d.style).out : 'normandy/brick@redbrick1', id.length * 131 + G.ruins.size * 17), org4(c)]) }
    doorCode.push('\tr = spawnstruct();', `\tr.m = "${a.m}";`, `\tr.die = "${a.die}";`, `\tr.kall = ${a.kall ? 1 : 0};`, '\tr.guns = [];', ...sq.guns.map((q, i) => `\tr.guns[${i}] = "${q}";`), '\tr.gone = [];', ...[...new Set([...(a.gone ?? []) as string[], ...sq.gone])].map((q: string, i: number) => `\tr.gone[${i}] = "${junkName(q)}";`), `\tr.fire = "${F?.fx ?? ''}";`, `\tr.fn = ${F?.n ?? 0};`, `\tr.fsec = ${N(F?.every ?? 1)};`, `\tr.kz = "${a.kz}";`, `\tr.kme = ${a.kme ? 1 : 0};`, `\tr.kmen = ${a.kmen ? 1 : 0};`, `\tlevel.fe_ruin["${id}"] = r;`)
  }
  // sirens, calls and radios: each one with its place
  const tone = (d: Tone, own?: Obj): string => { const k = own ? own.id + toneKey(d) : toneKey(d); let id = G.tones.get(k); if (id) return id; if (!d.snd) return ''; id = 't' + G.tones.size; G.tones.set(k, id); const f = by.get(d.from) ?? own, q = f && worldPos(g, f), up = !f ? 0 : f.t === 'horn' ? f.d.h - 14 : f === own ? 180 : f.t === 'house' ? f.d.fl * 136 - 40 : f.t === 'building' ? 160 : 50, ends = (x: string) => d.how !== 'once' && [x, 'both'].includes(d.stop)
    doorCode.push('\tt = spawnstruct();', `\tt.snd = ${G.place(d.snd, d.range, d.vol, d.how === 'loop')};`, ...(q && d.from !== '@player' ? [`\tt.org = (${[q[0], q[1], q[2] + up].map(N).join(', ')});`] : []), `\tt.how = "${d.how}";`, `\tt.gap = ${N(d.gap)};`, `\tt.sec = ${ends('sec') ? N(d.sec) : 0};`, `\tt.sig = "${ends('sig') ? String(d.sig).replace(/["\\]/g, '') : ''}";`, `\tt.late = ${N(d.wait)};`, `\tlevel.fe_tone["${id}"] = t;`); return id }
  for (const d of tones(p)) tone(d)
  // ---- parts of walls that break: cut out of what stands there and made of loose pieces
  const aimed = JSON.stringify([p.events.map(e => e.acts), live.map(o => [o.d.acts, o.d.target])])
  for (const o0 of live) if (o0.t === 'brk' && o0.d.pts?.length > 2) {
    const o = o0.d.stay && aimed.includes(`"${o0.id}"`) ? { ...o0, d: { ...o0.d, stay: 'told' } } : o0, at = worldPos(g, o), r = breach(world, o, at), [y0, z0, y1, z1] = outlineBox(o.d.pts), X = new Xf(o.yaw, at), mid = X.pt([0, (y0 + y1) / 2, (z0 + z1) / 2]), n = X.vec([1, 0, 0]); if (!r.hit) { empty.push(o.id); continue }
    world.length = 0; for (const q of r.prims) world.push(q); for (const q of r.pieces) E('script_brushmodel', null, 0, { targetname: 'fe_' + o.id, spawnflags: 1 }, [...q.prims, org4(q.c)])
    E('trigger_damage', null, 0, { targetname: 'fe_brkhit_' + o.id, wait: .05, spawnflags: 99 }, [r.hit])
    // rubble at its foot, and a way through for soldiers when a man fits
    const foot = X.pt([0, (y0 + y1) / 2, z0]), gz = g.at(foot[0], foot[1]), low = foot[2] - gz < 60, D = o.d.depth ?? 32
    if (low && o.d.stay !== true && !B) { const R = rng(o.id.length * 31 + Math.round(y1 - y0)), heap: Brush[] = [], c = X.pt([-D / 2, (y0 + y1) / 2, 0]).map(Math.round) as V3; c[2] = Math.round(gz); for (let i = 0, k = Math.round((y1 - y0) / 11) + 4; i < k; i++) { const rr = 5 + R() * 11, x = -D - 26 + R() * (D + 60), y = y0 + R() * (y1 - y0), s = 4 + Math.floor(R() * 3), a0 = R() * 6, q = X.pt([x, y, 0]); heap.push(prism(Array.from({ length: s }, (_, j) => { const a = a0 + j / s * Math.PI * 2, w = rr * (.75 + .25 * Math.cos(j * 2.3 + a0)); return [q[0] + Math.cos(a) * w, q[1] + Math.sin(a) * w] as [number, number] }), g.at(q[0], q[1]) - 4, g.at(q[0], q[1]) + 7 + R() * 9, r.sh || 'normandy/brick@redbrick1')) } E('script_brushmodel', null, 0, { targetname: `fe_${o.id}_r`, script_noteworthy: 'fe_hide' }, [...heap, org4(c)]) }
    if (foot[2] - gz < 26 && z1 - z0 > 66 && y1 - y0 > 40) for (const x of [46, -D - 40]) { const q = X.pt([x, (y0 + y1) / 2, 0]); nodes.push({ cls: 'node_pathnode', o: [q[0], q[1], B ? foot[2] : g.at(q[0], q[1]) + (o.d.host && by.get(o.d.host)?.t === 'house' && x < 0 ? 6 : 0)], yaw: 0 }) }
    doorCode.push('\ts = spawnstruct();', `\ts.org = (${mid.map(N).join(', ')});`, `\ts.n0 = (${n.map(v => String(Math.round(v * 1e4) / 1e4)).join(', ')});`, `\ts.w = ${N((y1 - y0) / 2)};`, `\ts.h = ${N((z1 - z0) / 2)};`, `\ts.by = "${o.d.by ?? 'blast'}";`, `\ts.hits = ${o.d.hits ?? 12};`, `\ts.stay = ${o.d.stay ? 1 : 0};`, `\ts.veh = ${o.d.veh !== false && !o.d.stay ? 1 : 0};`, `\ts.how = "${o.d.how ?? 'in'}";`, `\ts.dust = ${o.d.dust !== false ? 1 : 0};`, `\tlevel.fe_brk["${o.id}"] = s;`, `\tlevel.fe_org["${o.id}"] = s.org;`); brks.push(o.id)
  }
  // ---- soldiers, vehicles
  if (leaves.length) { const S = solids([...blocks, ...world.filter((q): q is Brush => q instanceof Brush && !blocks.includes(q) && leaves.some(l => Math.hypot(q.faces[0].p[0][0] - l.mid[0], q.faces[0].p[0][1] - l.mid[1]) < 1200))]); for (const l of leaves) doorCode.push(`\tlevel.fe_door["${l.tg}"].tl = ${swing(S, l, 1)};`, `\tlevel.fe_door["${l.tg}"].tr = ${swing(S, l, -1)};`) }
  { const T = new Set([...JSON.stringify([p.events.map(e => e.enabled ? e.acts : []), live.map(o => o.d.acts)]).matchAll(/"t":"(?:kick|breakdoor)","a":\{[^}]*?"o":"([^"]+:[^"]+)"/g)].map(q => q[1])); const have = new Set(leaves.map(l => l.tg.slice(5))), both = (k: string) => { const b = bare(k); return [k, b, b + 'l', b + 'r'].filter(q => have.has(q)) }; for (const k of new Set([...T].flatMap(both))) doorCode.push(`\tlevel.fe_kept["fe_d_${k}"] = 1;`)
    for (const k of new Set([...JSON.stringify([p.events, live.map(o => o.d)]).matchAll(/"(\w+:[\w-]+)"/g)].map(q => q[1]))) if (!have.has(k) && both(k).length) doorCode.push(`\tlevel.fe_alias["${k}"] = "${both(k)[0]}";`)
    for (const o of live) if (o.t === 'house' && (o.d.dkind === 'none' || o.d.doors === false || Object.entries(o.d.dset ?? {}).some(([k, v]: [string, any]) => !k.startsWith('i-') && v?.kind === 'none'))) doorCode.push(`\tlevel.fe_walk["${o.id}"] = 1;`) }
  const officers = new Set<string>(), pre: string[] = [], mods = new Set<string>(), looks = new Set<string>(), aiEnt = (t: string, tn: string, at: V3, yaw: number) => { const h = heroOf(t); if (h && !looks.has(h)) { looks.add(h); gen.push(`\tlevel.fe_looks["fe_hero_${h}"] = character\\${h}::main;`); pre.push(`\tcharacter\\${h}::precache();`) } return E('actor_' + aiOf(t), [at[0], at[1], at[2] + 4], yaw, { targetname: tn, spawnflags: 3, count: 1, script_moveoverride: 1, ...(h ? { script_noteworthy: 'fe_hero_' + h, ...(HERONAMES[h] ? { script_friendname: HERONAMES[h] } : {}) } : {}), ...(t.startsWith('ally') ? { script_followmin: -1, script_followmax: 3 } : {}) }) }
  /** health of the man made last, where he has one of his own */
  const ownHp = (d: any, i: number) => { const n = manHp(d, i); if (n) ents[ents.length - 1].k.script_startinghealth = String(n) }
  // the plane of a jump: its way is a row of vehicle nodes
  const pl = live.find(o => o.t === 'player'), edge = p.base ? 0 : H - 700, plane = (o: Obj) => { const j = jumpPlan(o, p, (x, y) => g.at(x, y), edge), W = o.t === 'player' ? j.path.slice(j.cut) : j.path; chutes = true
    W.forEach((q, i) => { const n = W[i + 1] ?? q, b = W[i + 1] ? q : W[i - 1]; E('info_vehicle_node', q, Math.atan2(n[1] - b[1], n[0] - b[0]) * 180 / Math.PI, { targetname: `fe_air_${o.id}_${i}`, speed: Math.round(j.speed / 17.6), lookahead: 1, ...(i ? {} : { spawnflags: 1 }), ...(W[i + 1] ? { target: `fe_air_${o.id}_${i + 1}` } : {}) }) })
    gen.push('\tc = spawnstruct();', `\tc.node = "fe_air_${o.id}_0";`, `\tc.mid = (${j.mid.map(N).join(', ')});`, `\tc.dir = (${N(j.dir[0])}, ${N(j.dir[1])}, 0);`, `\tc.yaw = ${N(j.yaw)};`, `\tc.drift = ${j.drift};`, `\tc.gap = ${Math.round(j.speed * .4)};`, `\tc.fall = ${N(j.fall)};`, `\tc.fly = ${G.sound('c47_fly_by')};`, `\tc.snd = ${G.sound(o.t === 'player' ? 'parachute_land_player' : 'parachute_land_friendly')};`, `\tlevel.fe_air["${o.id}"] = c;`); return j }
  const team = (t: string) => t.startsWith('ally') ? 'allies' : 'axis'
  const unitCode = (id: string, tn: string, d: any, t: string) => {
    gen.push(`\tu = maps\\_fe::unit ("${id}");`, ...(/^ally_russian/.test(t) ? ['\tu.nat = "russian";'] : /^ally_british/.test(t) ? ['\tu.nat = "british";'] : []), `\tu.tn = "${tn}";`, `\tu.team = "${team(t)}";`, `\tu.hp = ${d.hp ?? 100};`, `\tu.acc = ${N((d.acc ?? 20) / 100)};`, `\tu.nades = ${d.nades ?? 0};`, `\tu.fdist = ${d.fdist ?? 280};`, `\tu.radius = ${d.radius ?? 200};`, `\tu.god = ${d.god ? 1 : 0};`, `\tu.calm = ${d.calm ? 1 : 0};`, ...(d.spare ? ['\tu.spare = 1;'] : []), `\tu.uname = "${plain(d.uname ?? '')}";`, `\tu.dropmed = ${d.dropmed === false ? 0 : 1};`, ...(d.sight ? [`\tu.sight = ${d.sight};`] : []), ...(d.still ? ['\tu.still = 1;'] : []), ...(d.first ? ['\tu.first = 1;'] : []), ...(d.unseen ? ['\tu.unseen = 1;'] : []), ...(d.tough ? ['\tu.tough = 1;'] : []), ...(d.gun === false ? ['\tu.keepgun = 1;'] : []), ...(d.born && d.born !== 'any' && !d.scn && !d.chute ? [`\tu.quiet = "${d.born}";`, `\tu.away = ${d.away ?? 450};`, `\tu.late = ${d.late ?? 0};`, ...(d.born === 'spots' ? (d.spots ?? []).filter((i: string) => by.has(i)).map((i: string, n: number) => `\tu.spots[${n}] = "${i}";`) : [])] : []),
      ...(d.gait ? [`\tu.gait = "${d.gait}";`] : []), ...(d.form ? [`\tu.form = "${d.form}";`, `\tu.formn = ${d.count ?? 1};`] : []), `\tu.task = "${d.task ?? 'hold'}";`, `\tu.wp = "${d.wp ?? ''}";`, `\tu.post = "${d.post ?? ''}";`, ...tagsOf(d).map(q => `\tu.tags["${plain(q)}"] = 1;`), `\tu.start = "${d.start ?? 'begin'}";`, `\tu.delay = ${d.delay ?? 0};`, `\tu.waves = ${d.waves ?? 0};`, `\tu.minalive = ${d.alive ?? 1};`, `\tu.gap = ${d.gap ?? 3};`)
    if (d.chute) gen.push('\tu.chute = 1;', `\tu.air = "${pl && sharesPlane({ id, t: 'soldier', d } as Obj, pl) ? pl.id : id}";`)
    if (d.scn) { const q = d.scn, r = q.r; r.loop.forEach((a: string, i: number) => { G.anims.add(a); if (!A.hasAnim(a)) G.missing.add('animasyon: ' + a); gen.push(`\tu.sc_loop[${i}] = "${a}";`) }); if (r.out) { G.anims.add(r.out); gen.push(`\tu.sc_out = "${r.out}";`) }
      gen.push(`\tu.sc = "${q.id}";`, `\tu.sc_n = ${q.n};`, `\tu.sc_i = ${q.i};`, `\tu.sc_near = ${q.near ?? 0};`, `\tu.sc_bare = ${r.bare ? 1 : 0};`, `\tu.sc_dead = ${r.dead ? 1 : 0};`, `\tu.sc_snd = ${G.sound(q.snd ?? '')};`, `\tu.sc_chute = "${q.chute ? 'xmodel/parachute_animrig_' + q.chute + 'guy' : ''}";`, `\tu.sc_yaw = ${N(q.yaw)};`); if (r.loop.includes('pisser_pissidle')) { gen.push('\tu.sc_lean = 1;'); G.models.add('piss_sequence_gunpose') }
      if (q.tag) { G.models.add(q.tag[0]); G.models.add(q.tag[1]); gen.push(`\tu.sc_prop = "xmodel/${q.tag[0]}";`, `\tu.sc_node = "xmodel/${q.tag[1]}";`, `\tu.sc_tag = "${q.tag[2]}";`) }
      if (q.chute) { G.models.add('parachute_animrig_' + q.chute + 'guy') } if (q.mortar) { gen.push('\tu.sc_mortar = 1;', `\tu.sc_target = "${q.mortar.t ?? ''}";`, `\tu.sc_dmg = ${q.mortar.dmg};`); G.used.add('mortar'); G.models.add('scripted_granatwerfer_shell'); pre.push('\tlevel._effect["fe_mflash"] = loadfx ("fx/muzzleflashes/mortarflash.efx");'); gen.push(`\tlevel.fe_msnd = ${G.sound('mortar_launch')};`) } }
    if (d.hero) { gen.push(`\tu.look = character\\${d.hero}::main;`); pre.push(`\tcharacter\\${d.hero}::precache();`) }
  }
const flak = new Set<string>(); let chutes = false
  const actsFn = (o: Obj, w: string) => { if (o.d.acts?.some((a: Act) => !a.off)) { const f = G.fn(o.d.acts, 'at_' + o.id); gen.push(`\t${w}.acts = ::${f};`); if (o.d.acts.some((a: Act) => !a.off && !a.bg && BLOCKING.has(a.t))) gen.push(`\t${w}.halt = 1;`) } }
  const figs = new Map<string, Set<string>>(), org = (o: Obj, z = 0) => { const a = worldPos(g, o); gen.push(`\tlevel.fe_org["${o.id}"] = (${N(a[0])}, ${N(a[1])}, ${N(a[2] + z)});`) }
  const boards = JSON.stringify([p.events.map(e => e.acts), p.objs.map(o => o.d.acts)]).includes('"t":"board"')
  const reliefs: string[] = [], alarms: string[] = []
  const collmaps = new Set<string>(), starts = new Set<string>(), linked = new Set<string>(), mgs: string[] = [], uses: string[] = [], fxs: string[] = [], noises: string[] = [], hurts: string[] = []
  for (const o of live) if (o.t === 'vehicle' && o.d.route) starts.add(o.d.route)
  for (const o of live) {
    const at = worldPos(g, o); g.from(o.p[2])
    if (o.t === 'soldier') {
      const f = o.yaw * Math.PI / 180, k = o.d.count, cols = Math.ceil(Math.sqrt(k)); unitCode(o.id, `fe_${o.id}_s`, o.d, o.d.ai); org(o); if (o.d.lead) gen.push(`\tu.lead = "${plain(o.d.lead)}";`, `\tu.lname = "${plain(leadName(o))}";`)
      const clear = (q: V3): V3 => { for (const r of roofs) if (r.m === 24) { const dx = q[0] - r.p[0], dy = q[1] - r.p[1], x = dx * r.c + dy * r.s, y = dy * r.c - dx * r.s, w = r.b[2], l = r.b[3], ox = Math.abs(x) - w, oy = Math.abs(y) - l; if (Math.max(ox, oy) > -4 && ox < 30 && oy < 30) { const X = ox > oy ? Math.sign(x) * (w + 30) : x, Y = ox > oy ? y : Math.sign(y) * (l + 30); return [r.p[0] + X * r.c - Y * r.s, r.p[1] + X * r.s + Y * r.c, q[2]] } } return q }
      const man = (i: number, q0: V3) => { const q = clear(q0); aiEnt(manAi(o.d, i), `fe_${o.id}_s`, q, o.yaw); if (o.d.lead && !i && !heroOf(manAi(o.d, i))) ents[ents.length - 1].k.script_noteworthy = 'fe_lead'; const nm = plain(manName(o, i)); if (nm) ents[ents.length - 1].k.script_friendname = nm; ownHp(o.d, i); if (/officer/.test(manAi(o.d, i))) officers.add(aiOf(manAi(o.d, i))) }
      if (o.d.chute) { const j = pl && sharesPlane(o, pl) ? jumpPlan(o, p, (x, y) => g.at(x, y)) : plane(o); j.land.forEach((l, i) => man(i, [l[0], l[1], l[2] + (p.base ? 0 : o.p[2])])); continue }
      for (let i = 0; i < k; i++) { const u = -Math.floor(i / cols) * 52, v = ((i % cols) - (Math.min(cols, k) - 1) / 2) * 52, x = at[0] + Math.cos(f) * u - Math.sin(f) * v, y = at[1] + Math.sin(f) * u + Math.cos(f) * v; man(i, [x, y, g.at(x, y) + (p.base ? 0 : o.p[2])]) }
    } else if (o.t === 'vehicle') {
      const v = VEH[o.d.veh]; mods.add(v.mod === 'halftrack' ? 'truck' : v.mod); collmaps.add(o.d.veh); pre.push(`\tprecachevehicle ("${v.type}");`, `\tprecachemodel ("xmodel/${v.model}");`); if (v.dead) pre.push(`\tprecachemodel ("xmodel/${v.dead}");`);
      const S = SEATS[o.d.veh] ?? [], men = menOf(o.d).map((a, i) => [a, i] as [string, number]).filter(q => q[0]), st = o.d.route && by.get(o.d.route) ? worldPos(g, by.get(o.d.route)!) : at, mgOn = v.mg && o.d.mg !== false
      const stock = v.mod === 'truck' && men[0]?.[1] === 0 && men.every((q, i) => q[1] === i)
      if (men.length) { unitCode(o.id + '_c', `fe_${o.id}_c`, { start: 'event', hp: o.d.crewhp ?? 100, radius: 400, dropmed: team(men[0][0]) === 'axis' }, men[0][0]); men.forEach(([a], i) => { g.from(st[2]); const x = st[0] + ((i % 4) - 1.5) * 56, y = st[1] + 150 + Math.floor(i / 4) * 56; aiEnt(a, `fe_${o.id}_c${i}`, [x, y, g.at(x, y)], o.yaw); ownHp(o.d, men[i][1]) }) }
      if (v.mg) { const w = v.mod === 'halftrack' ? 'mg42_tiger_tank' : 'mg42_panzerIV_tank'; pre.push(`\tprecacheturret ("${w}");`, '\tprecachemodel ("xmodel/vehicle_tank_panzeriv_machinegun");') } if (o.d.veh === 'halftrack' && mgOn) G.models.add('mg42_bipod'), G.models.add('vehicle_halftrack_shield')
      gen.push(`\tv = maps\\_fe::veh ("${o.id}");`, `\tv.model = "xmodel/${v.model}";`, `\tv.type = "${v.type}";`, ...(h => [`\tv.front = ${Math.round(h[2])};`, `\tv.back = ${Math.round(-h[0])};`, `\tv.half = ${Math.round((h[3] - h[1]) / 2)};`])(A.hull(v.model) ?? [v.box[0], v.box[1], v.box[3], v.box[4]]), `\tv.mod = "${v.mod}";`, `\tv.dead = "${v.dead ? 'xmodel/' + v.dead : ''}";`, ...(f => [`\tv.org = (${N(at[0])}, ${N(at[1])}, ${N(at[2] + 2 + f.up)});`, `\tv.pitch = ${N(f.pitch)};`, `\tv.roll = ${N(f.roll)};`])(lean(g, o)), `\tv.yaw = ${N(o.yaw)};`, `\tv.route = "${o.d.move ? '' : o.d.route ?? ''}";`, ...(v.air ? [`\tv.sky = "${o.d.veh}";`, `\tv.move = "${o.d.move ?? ''}";`, `\tv.mto = "${String(o.d.mto ?? '').replace(/^#/, '')}";`, `\tv.mside = "${o.d.mside ?? 'left'}";`, `\tv.mh = ${N(o.d.mh ?? 1200)};`, `\tv.msec = ${N(o.d.msec ?? 20)};`, `\tv.mdmg = ${N(o.d.mdmg ?? 120)};`] : []), `\tv.speed = ${o.d.speed};`, `\tv.hp = ${o.d.hp};`, `\tv.god = ${o.d.god ? 1 : 0};`, ...(o.d.enter ? [`\tv.enter = "${o.d.enter}";`, `\tv.leave = "${o.d.leave ?? 'free'}";`, `\tv.truck = ${/truck|opel|blitz|kfz/i.test(o.d.veh) ? 1 : 0};`, `\tv.near = ${Math.round(Math.max(v.box[3], v.box[4]) + 70)};`] : []), `\tv.team = "${men.length ? team(men[0][0]) : v.ally ? 'allies' : 'axis'}";`, `\tv.air = ${v.air ? 1 : 0};`, `\tv.gun = ${v.gun ? 1 : 0};`, `\tv.stock = ${stock ? 1 : 0};`, `\tv.mg = ${mgOn ? 1 : 0};`, ...(o.d.enterby === 'near' ? ['\tv.auto = 1;'] : []), ...(o.d.pseat && o.d.pseat !== 'std' ? [`\tv.pseat = (${(o.d.pseat === 'own' ? [o.d.px ?? -60, o.d.py ?? 0, o.d.pz ?? 40] : seatAt(o.d.veh, o.d.pseat)).join(', ')});`] : []), `\tv.chase = ${o.d.lead && o.d.chase ? 1 : 0};`, `\tv.crash = "${o.d.crash || (o.d.flip ? 'flip' : '')}";`, `\tv.pf = ${o.d.lead && o.d.chase ? o.d.pf ?? 0 : 0};`, `\tv.rshoot = ${o.d.veh === 'truck' && (o.d.rshoot || o.d.lead && o.d.chase) ? 1 : 0};`, `\tv.lead = "${o.d.lead ?? ''}";`, `\tv.space = ${o.d.space ?? 450};`, ...men.flatMap(([, i], k) => { const q = S[i]; for (const a of [q.sit, q.out]) if (a) G.anims.add(a); return [`\tv.spn[${k}] = "fe_${o.id}_c${k}";`, ...(stock ? [] : [`\tv.tag[${k}] = "${q.tag ?? ''}";`, `\tv.off[${k}] = (${q.at.join(', ')});`, `\tv.turn[${k}] = ${q.yaw ?? 0};`, `\tv.sit[${k}] = "${q.sit}";`, `\tv.out[${k}] = "${q.out ?? ''}";`, `\tv.gunner[${k}] = ${q.mg ? 1 : 0};`])] }), ...men.map(([, i], k) => `\tv.seatno[${k}] = ${i};`), ...(boards && S.length ? [`\tv.seats = ${S.length};`, ...S.flatMap((q, i) => { for (const a of [q.sit, q.out]) if (a) G.anims.add(a); const k = 100 + i; return [`\tv.tag[${k}] = "${q.tag ?? ''}";`, `\tv.off[${k}] = (${q.at.join(', ')});`, `\tv.turn[${k}] = ${q.yaw ?? 0};`, `\tv.sit[${k}] = "${q.sit}";`, `\tv.out[${k}] = "${q.out ?? ''}";`, `\tv.gunner[${k}] = ${q.mg ? 1 : 0};`] })] : []), `\tv.crewwp = "${o.d.crewwp ?? ''}";`, `\tv.crewdo = "${o.d.crewdo ?? 'fight'}";`, `\tv.start = "${o.d.start}";`, `\tv.delay = ${o.d.delay};`, `\tv.hidden = ${o.d.start === 'begin' || o.d.born === 'any' ? 0 : 1};`, `\tv.late = ${o.d.late ?? 10};`, ...tagsOf(o.d).map(q => `\tv.tags["${plain(q)}"] = 1;`), `\tv.sound = ${G.sound(ENGINE[o.d.veh] ?? '')};`,
        ...(f => [`\tv.fire = "${f[0]}";`, `\tv.mgfire = "${f[1]}";`])(firing(o.d)), `\tv.firewp = "${o.d.firewp ?? ''}";`, `\tv.firezone = "${o.d.firezone ?? ''}";`, `\tv.target = "${String(o.d.target ?? '@player').replace(/^#/, '')}";`, `\tv.rate = ${o.d.rate};`, `\tv.miss = ${o.d.miss};`); org(o)
    } else if (o.t === 'wp' || o.t === 'vwp') {
      gen.push(`\tw = maps\\_fe::way ("${o.id}", (${S(at).replaceAll(' ', ', ')}), ${o.d.r ?? 48}, "${o.d.pick}", "${o.d.pace ?? 'run'}");`); if (o.t === 'vwp') gen.push(`\tw.speed = ${o.d.speed || 0};`); if (o.d.nofight) gen.push('\tw.nofight = 1;'); if (o.d.only) gen.push(`\tw.only = "${o.d.only}";`)
      for (const l of o.d.links ?? []) if (by.has(l.to)) gen.push(`\tw maps\\_fe::link ("${l.to}", ${l.w ?? 1});`)
      actsFn(o, 'w')
      if (o.t === 'vwp') (o.d.links ?? []).forEach((l: any, i: number) => { if (i) starts.add(l.to); else linked.add(l.to) })
    } else if (o.t === 'zone') {
      const f = o.yaw * Math.PI / 180; org(o); gen.push('\tz = spawnstruct();', `\tz.org = level.fe_org["${o.id}"];`, `\tz.c = ${Math.round(Math.cos(f) * 1e4) / 1e4};`, `\tz.s = ${Math.round(Math.sin(f) * 1e4) / 1e4};`, `\tz.w = ${o.d.w / 2};`, `\tz.l = ${o.d.l / 2};`, `\tz.h = ${o.d.h};`, `\tz.fx = "${o.d.fx}";`, ...(o.d.fx === 'none' ? [] : [['hitme', 'safe_me'], ['hitally', 'safe_allies'], ['hitaxis', 'safe_axis']].filter(q => o.d[q[0]] === false).map(q => `\tz.${q[1]} = 1;`)), ...(areaPts(o) ? ['\tz.px = [];', '\tz.py = [];', ...areaPts(o)!.flatMap((q, i) => [`\tz.px[${i}] = ${N(q[0])};`, `\tz.py[${i}] = ${N(q[1])};`])] : []), `\tlevel.fe_zone["${o.id}"] = z;`); if (o.d.fx !== 'none') hurts.push(o.id); if (o.d.fx === 'mines') { G.fx.add(MINEFX); mineSigns(o, g, live, foot, snowy(p.terrain?.paint)).forEach(m => model(m)) }
    } else if (o.t === 'mg') {
      org(o); const host = gunHouse(o, live, g, foot); if (host) gen.push(`\tlevel.fe_gunhouse["${o.id}"] = "${host}";`); if (!o.d.manned) continue
      const f = o.yaw * Math.PI / 180, b: V3 = [at[0] - Math.cos(f) * 48, at[1] - Math.sin(f) * 48, at[2]]; b[2] = Math.max(g.at(b[0], b[1]), at[2] - 60); unitCode(o.id, `fe_${o.id}_s`, { start: 'event', hp: 100, radius: 32 }, o.d.ai); aiEnt(o.d.ai, `fe_${o.id}_s`, b, o.yaw); gen.push('\tm = spawnstruct();', `\tm.refill = ${o.d.refill};`, `\tm.gap = ${o.d.gap ?? 10};`, `\tlevel.fe_mg["${o.id}"] = m;`); mgs.push(o.id)
    } else if (o.t === 'use') {
      const d = o.d, md = d.mode, ob = d.obj ? by.get(d.obj) : undefined; if (ob) { const a = worldPos(g, ob), q = A.model(ob.d.model), z = q ? (q.mins[2] + q.maxs[2]) / 2 * (ob.d.scale ?? 1) : 20; gen.push(`\tlevel.fe_org["${o.id}"] = (${N(a[0])}, ${N(a[1])}, ${N(a[2] + z)});`) } else org(o, 10)
      const m = md === 'bomb' ? (d.pack === 'explosivepack' ? 'explosivepack_objective' : 'explosivepack_objective') : md === 'defuse' ? d.pack : ob ? '' : d.model, src = ob ? ob.d.model : m, base = src?.replace(/_objective$/, ''), aft = d.after || (['hold', 'shoot'].includes(md) && base ? [ob?.d.dead, base + '_d'].find(q => q && A.model(q)) ?? '' : ''); for (const q of [m, aft, md === 'bomb' ? d.pack : '']) if (q) G.models.add(q)
      gen.push('\ts = spawnstruct();', `\ts.org = level.fe_org["${o.id}"];`, `\ts.yaw = ${N(o.yaw)};`, `\ts.mode = "${md}";`, `\ts.model = "${m ? 'xmodel/' + m : ''}";`, `\ts.pack = "${md === 'bomb' ? 'xmodel/' + d.pack : ''}";`, `\ts.after = "${aft ? 'xmodel/' + aft : ''}";`, `\ts.obj = "${ob ? ob.id : ''}";`, `\ts.need = "${d.need ?? ''}";`, `\ts.hint = ${d.hint?.trim() ? G.text(/%s/.test(d.hint) ? d.hint : (p.lang === 'en' ? 'Press [%s] ' : 'Bas: [%s] ') + d.hint.trim().replace(/^F\s*:\s*/i, '').replace(/^./, (c: string) => c.toLocaleUpperCase(p.lang ?? 'tr'))) : '""'};`, `\ts.stock = "${md !== 'take' ? '' : /document|bookopen|codebook/.test(src ?? '') ? 'documents' : /explosivepack|bomb/.test(src ?? '') ? 'explosives' : /patrol_log/.test(src ?? '') ? 'log' : ''}";`, `\ts.snd = ${G.sound(d.snd ?? '')};`, `\ts.hold = ${['bomb', 'hold', 'defuse'].includes(md) ? d.hold ?? 0 : 0};`, `\ts.reach = ${(d.reach ?? 90) + (ob ? 20 : 0)};`, `\ts.again = ${d.again ? 1 : 0};`, `\ts.hits = ${d.hits ?? 2};`, `\ts.blow = ${d.blow ? 1 : 0};`, `\ts.r = ${d.r ?? 420};`, `\ts.fuse = ${d.fuse};`, `\ts.dmg = ${d.dmg};`, `\ts.how = "${d.how ?? 'auto'}";`, '\ts.kills = [];', ...(Array.isArray(d.kills) ? d.kills : d.kills ? [d.kills] : []).map((k: string, i: number) => `\ts.kills[${i}] = "${k}";`), `\ts.on = ${d.off ? 0 : 1};`, `\tlevel.fe_use["${o.id}"] = s;`); if (d.acts?.some((a: Act) => !a.off)) gen.push(`\ts.acts = ::${G.fn(d.acts, 'at_' + o.id)};`)
      if (md === 'shoot') { const q = A.model(src), z = ob ? ob.d.scale ?? 1 : 1, X = new Xf(ob ? ob.yaw : o.yaw, ob ? worldPos(g, ob) : [at[0], at[1], at[2] + 10]); E('trigger_damage', null, 0, { targetname: 'fe_shoot', target: 'fe_shoot_' + o.id }, [(q ? box(q.mins[0] * z - 3, q.mins[1] * z - 3, q.mins[2] * z - 1, q.maxs[0] * z + 3, q.maxs[1] * z + 3, q.maxs[2] * z + 3, 'common/trigger') : box(-16, -16, 0, 16, 16, 32, 'common/trigger')).moved(X)]) }
      uses.push(o.id)
    } else if (o.t === 'flak') {
      org(o, 40); const d = o.d, kind: string = d.gun ?? 'panzer', q = GUNS[kind], x = new Xf(o.yaw, at), men = crewOf(d).map((a, i) => [a, i] as [string, number]).filter(m => m[0]), bk = x.pt([q.box[0] - 90, 0, 0]), T = 'fe_' + o.id + '_c'; flak.add(kind); G.models.add(q.model); G.models.add(q.dead); if (q.type) pre.push(`\tprecachevehicle ("${q.type}");`)
      gen.push(`\tlevel.fe_org["${o.id}_post"] = (${N(bk[0])}, ${N(bk[1])}, ${N(g.at(bk[0], bk[1]))});`)
      if (men.length) { unitCode(o.id, T, { ...d, hp: d.chp ?? 100, god: false, radius: 300, start: d.start ?? 'begin', task: d.task ?? 'guard', post: d.post && by.has(d.post) ? d.post : o.id + '_post' }, men[0][0]); gen.push('\tu.crew = 1;'); men.forEach(([a], i) => { const y = x.pt([q.box[0] - 60, (i - (men.length - 1) / 2) * 52, 0]); aiEnt(a, T + i, [y[0], y[1], g.at(y[0], y[1])], o.yaw); ownHp(d, men[i][1]) }) }
      gen.push(`\tg = maps\\_fe::gun ("${o.id}");`, `\tg.kind = "${kind}";`, `\tg.model = "xmodel/${q.model}";`, `\tg.dead = "xmodel/${q.dead}";`, `\tg.type = "${q.type}";`, `\tg.org = (${N(at[0])}, ${N(at[1])}, ${N(at[2] + 1)});`, `\tg.yaw = ${N(o.yaw)};`, `\tg.crew = ${men.length};`, ...men.flatMap(([, s], i) => [`\tg.seat[${i}] = ${s};`, `\tg.spn[${i}] = "${T}${i}";`]), `\tg.job = "${kind === 'panzer' && d.job === 'target' ? 'sky' : d.job ?? 'sky'}";`, `\tg.target = "${String(d.target ?? '@player').replace(/^#/, '')}";`, `\tg.rate = ${d.rate ?? 6};`, `\tg.miss = ${d.miss ?? 80};`, `\tg.usable = ${q.use && d.puse !== false ? 1 : 0};`, `\tg.hp = ${d.hp ?? 1000};`, `\tg.htank = ${d.htank === false ? 0 : 1};`, `\tg.hrocket = ${d.hrocket === false ? 0 : 1};`, `\tg.hblast = ${d.hblast ? 1 : 0};`, `\tg.fuse = ${d.fuse ?? 5};`,
        `\tg.tree = ::gun_tree_${kind};`, `\tg.moves = ::gun_moves_${kind};`, `\tg.seats = ::gun_seats_${kind};`)
      if (d.bomb !== false) { const m = x.pt(q.bomb as V3); gen.push(`\tg.bombat = (${m.map(N).join(', ')});`, `\tg.bombang = (${kind === 'panzer' ? 316 : 0}, ${N(o.yaw + 1)}, 0);`, `\tg.bombs = "xmodel/${kind === 'panzer' ? 'bomb_objective_incomplete' : 'explosivepack_objective'}";`, `\tg.bombd = "xmodel/${kind === 'panzer' ? 'bomb' : 'explosivepack'}";`); for (const w of kind === 'panzer' ? ['bomb_objective_incomplete', 'bomb'] : ['explosivepack_objective', 'explosivepack']) G.models.add(w) }
    }
    else if (o.t === 'fx') { org(o); G.fx.add(o.d.fx); gen.push('\tf = spawnstruct();', `\tf.org = level.fe_org["${o.id}"];`, `\tf.fx = "${o.d.fx}";`, `\tf.every = ${Math.max(.1, o.d.every)};`, `\tf.on = ${o.d.off ? 0 : 1};`, `\tlevel.fe_fx["${o.id}"] = f;`); fxs.push(o.id) }
    else if (o.t === 'noise') { if (!o.d.sound) continue; org(o, 40); gen.push('\tn = spawnstruct();', `\tn.org = level.fe_org["${o.id}"];`, `\tn.snd = ${G.place(o.d.sound, o.d.range ?? 2000, o.d.vol ?? 100, o.d.mode !== 'random')};`, `\tn.on = ${o.d.off ? 0 : 1};`, `\tn.gap = ${o.d.mode === 'random' ? o.d.gap ?? 10 : 0};`, `\tn.range = ${o.d.range ?? 2000};`, `\tlevel.fe_noise["${o.id}"] = n;`); noises.push(o.id) }
    else if (o.t === 'part') { if (usedBy.has(o.id)) org(o) }
    else if (o.t === 'prop') { if (o.d.live || usedBy.has(o.id)) { org(o); if (o.d.dead) { G.models.add(o.d.dead); gen.push(`\tlevel.fe_dead["${o.id}"] = "xmodel/${o.d.dead}";`) } } }
    else if (o.t === 'live' && typeof o.d.scn !== 'string') { // a figure of an original scene: it has its own list of animations
      const q = o.d.scn, r = q.r, tr = A.animTree?.(r.loop[0]) ?? ''; if (!tr) { G.missing.add('animasyon: ' + r.loop[0]); continue }
      org(o); G.crowd.add(o.d.ai); (figs.get(tr) ?? figs.set(tr, new Set()).get(tr)!).add(r.loop[0]); for (const x of r.loop) figs.get(tr)!.add(x)
      gen.push('\tf = spawnstruct();', ...r.loop.map((x: string, i: number) => `\tf.sc_loop[${i}] = "${x}";`), `\tf.id = "${q.id}";`, `\tf.dead = ${r.dead ? 1 : 0};`, `\tf.tree = ::tree_${tr.toLowerCase()};`, `\tf.ai = "${o.d.ai}";`, `\tf.start = "${o.d.start}";`, `\tf.delay = ${o.d.start === 'timer' ? N(o.d.delay ?? 0) : 0};`, `\tlevel thread maps\\_fe::figure (f, level.fe_org["${o.id}"], ${N(q.yaw)});`)
    }
    else if (o.t === 'relief') {
      const F = (o.d.from ?? []).map((i: string) => by.get(i)).filter(Boolean) as Obj[], S0 = F.length ? F : [o], T = reliefAis(o.d), K = [...new Set(T)], two = K.length * S0.length <= 32 ? [[0, 0], [52, 0]] : [[0, 0]]; unitCode(o.id, `fe_${o.id}_s`, { ...o.d, task: 'squad', start: 'event', radius: 300, dropmed: false }, T[0]); S0.forEach(s => { const a = worldPos(g, s); g.from(s.p[2]); for (const k of K) for (const [dx, dy] of two) aiEnt(k, `fe_${o.id}_s`, [a[0] + dx, a[1] + dy, g.at(a[0] + dx, a[1] + dy)], s.yaw) })
      gen.push('\tr = spawnstruct();', '\tr.ais = [];', ...T.map((k, i) => `\tr.ais[${i}] = "actor_${aiOf(k)}";`), '\tr.heroes = [];', ...T.map((k, i) => `\tr.heroes[${i}] = "${heroOf(k) ? 'fe_hero_' + heroOf(k) : ''}";`), `\tr.min = ${o.d.min};`, `\tr.gap = ${o.d.gap};`, `\tr.left = ${o.d.total || 100000};`, `\tr.on = ${o.d.off ? 0 : 1};`, `\tlevel.fe_relief["${o.id}"] = r;`); reliefs.push(o.id); org(o)
    } else if (o.t === 'alarm') { org(o); alarms.push(o.id); gen.push('\ta = spawnstruct();', `\ta.org = (${at.map(N).join(', ')});`, `\ta.r = ${o.d.r};`, `\ta.who = "${String(o.d.who ?? '@axis').replace(/^#/, '')}";`, ...(['all', 'quiet', 'shot', 'hurt'] as const).map(k => `\ta.${k} = ${o.d[k] ? 1 : 0};`), `\ta.see = ${o.d.see};`, `\ta.long = ${N(o.d.long)};`, `\ta.then = "${o.d.then}";`, '\ta.tones = [];', ...alarmTones(o.d).map(d => tone(d, o)).filter(Boolean).map((q, i) => `\ta.tones[${i}] = "${q}";`), `\tlevel.fe_alarm["${o.id}"] = a;`)
    } else if (o.t === 'siege') {
      const d = { ...defaults(KINDS.siege.fields), ...o.d }, T = ((d.ais ?? []) as string[]).filter(Boolean).slice(0, 12), F = ((d.from ?? []) as string[]).filter(i => by.has(i)).slice(0, 24), tid = d.goal === 'place' ? d.to : d.goal === 'allies' ? d.near : '', w = by.get(tid); if (!T.length || !F.length) continue
      const s0 = worldPos(g, by.get(F[0])!), D = { ...d, task: 'siege', start: 'event', radius: 300, born: d.hid ? 'spots' : 'any', spots: F, count: T.length }; unitCode(o.id, `fe_${o.id}_s`, D, T[0]); org(o); T.forEach((a, i) => { const x = s0[0] + (i % 4 - 1.5) * 40, y = s0[1] + Math.floor(i / 4) * 40; aiEnt(a, `fe_${o.id}_s`, [x, y, g.at(x, y) + (p.base ? 0 : by.get(F[0])!.p[2])], by.get(F[0])!.yaw) })
      gen.push('\ts = spawnstruct();', '\ts.from = [];', '\ts.pts = [];', ...F.map((i, n) => `\ts.from[${n}] = "${i}";`), `\ts.goal = "${d.goal}";`, `\ts.to = "${w ? w.id : ''}";`, `\ts.end = "${d.end}";`, `\ts.total = ${d.n};`, `\ts.obj = ${d.obj};`, `\ts.sec = ${N(d.sec)};`, `\ts.clean = ${d.clean ? 1 : 0};`, `\ts.alive = ${d.alive};`, `\ts.gap = ${N(d.gap)};`, `\ts.take = ${N(d.take)};`, `\ts.takers = ${d.takers};`, `\ts.lose = ${d.lose && d.take > 0 && d.goal === 'place' ? 1 : 0};`, `\ts.ltext = ${d.goal === 'place' && d.lose ? G.text(String(d.ltext ?? '')) : '""'};`, `\ts.warn = ${d.goal === 'place' && d.take > 0 ? G.text(String(d.warn ?? '')) : '""'};`, `\ts.o = ${d.o};`, `\ts.left = ${d.left && d.end === 'count' ? 1 : 0};`, `\ts.text = ${d.o > 0 ? G.text(d.left && d.end === 'count' ? counted(d.text ?? '', p.lang) : String(d.text ?? '')) : '""'};`, `\ts.r = ${d.r};`)
      if (w) {
        const at2 = worldPos(g, w), f = w.yaw * Math.PI / 180, fb = w.t === 'building' ? foot(w) : null, hw = w.t === 'point' ? d.r : fb ? (fb[2] - fb[0]) / 2 : w.d.w / 2, hl = w.t === 'point' ? d.r : fb ? (fb[3] - fb[1]) / 2 : w.d.l / 2, off = fb ? [(fb[0] + fb[3]) / 2, (fb[1] + fb[4]) / 2] : [0, 0], ce: V3 = [at2[0] + off[0] * Math.cos(f) - off[1] * Math.sin(f), at2[1] + off[0] * Math.sin(f) + off[1] * Math.cos(f), at2[2]], h = w.t === 'zone' ? w.d.h : w.t === 'house' ? (w.d.fl ?? 1) * 144 + 40 : fb ? fb[5] - fb[2] + 40 : 200
        const P = w.t === 'point' ? [] : w.t === 'zone' ? areaPosts(w, p, g, { model: n => A.model(n), building: q => A.building(q)?.nodes ?? null }).map(q => q.o) : placeOf(w, w.t === 'building' ? stockOf(A, w.d.b) : null).posts.map(q => placeAt(w, g).pt(q.o)), step = Math.max(1, Math.ceil(P.length / 14))
        gen.push(`\ts.org = (${ce.map(N).join(', ')});`, ...P.filter((_, i) => i % step === 0).map((q, i) => `\ts.pts[${i}] = (${q.map(N).join(', ')});`), '\tz = spawnstruct();', '\tz.org = s.org;', `\tz.c = ${Math.round(Math.cos(f) * 1e4) / 1e4};`, `\tz.s = ${Math.round(Math.sin(f) * 1e4) / 1e4};`, `\tz.w = ${N(hw)};`, `\tz.l = ${N(hl)};`, `\tz.h = ${N(h)};`, '\ts.zone = z;', ...(w.t !== 'point' ? [`\ts.r = ${Math.round(Math.max(hw, hl))};`] : []))
      } else gen.push(`\ts.org = level.fe_org["${o.id}"];`)
      gen.push(`\tlevel.fe_siege["${o.id}"] = s;`)
    } else if (o.t === 'spawnpt') { org(o); gen.push(`\tlevel.fe_yaw["${o.id}"] = ${N(o.yaw)};`) }
    else if (o.t === 'block') { if (o.d.live || usedBy.has(o.id)) org(o) }
    else if (o.t === 'point' || o.t === 'player') { org(o); gen.push(`\tlevel.fe_yaw["${o.id}"] = ${N(o.yaw)};`) }
  }
  // vehicle path nodes: the first link is the path itself, further links are reached with setSwitchNode
  for (const o of live) if (o.t === 'vwp') { const L = (o.d.links ?? []).filter((l: any) => by.get(l.to)?.t === 'vwp'), at = worldPos(g, o), n = L[0] && by.get(L[0].to)!, yaw = n ? Math.atan2(n.p[1] - o.p[1], n.p[0] - o.p[0]) * 180 / Math.PI : o.yaw
    E('info_vehicle_node', [at[0], at[1], at[2] + 4], yaw, { targetname: 'fe_' + o.id, speed: 20, lookahead: 1, ...(starts.has(o.id) || !linked.has(o.id) ? { spawnflags: 1 } : {}), ...(n ? { target: 'fe_' + n.id } : {}) }) }
  for (const k of collmaps) { const v = VEH[k], b = v.box, c = 'common/clip_nosight_metal'; if (v.air) continue; E('script_vehicle_collmap', null, 0, { targetname: 'xmodel/' + v.model }, k === 'sovtruck' ? [box(-122, -52, 20, 14, 50, 43, c), box(-122, 45, 43, 14, 50, 76, c), box(-122, -55, 43, 14, -50, 76, c), box(14, -46, 20, 136, 46, 62, c), box(14, -46, 62, 62, 46, 92, c)] : k === 'truck' ? [box(-145, -44, 24, 4, 45, 47, c), box(-145, 40, 45, 4, 45, 90, c), box(-145, -44, 45, 4, -39, 90, c), box(4, -42, 20, 121, 43, 72, c), box(4, -40, 72, 50, 41, 104, c)] : v.gun ? [box(b[0], b[1], 18, b[3], b[4], b[5] * .72, c), box(b[0] * .5, b[1] * .62, b[5] * .72, b[3] * .55, b[4] * .62, b[5], c)] : [box(b[0], b[1], 16, b[3], b[4], b[5] * .8, c)]) }
  // ---- player
  const from = opt.from ? by.get(opt.from) : undefined, start = from ?? pl
  if (start) { const a = worldPos(g, start); E('info_player_start', [a[0], a[1], a[2] + 8], start.yaw) } else E('info_player_start', [0, 0, g.at(0, 0) + 8], 0)
  if (start && start === pl && pl.d.chute) { const a = worldPos(g, pl); plane(pl); gen.push('\tlevel.fe_chute = 1;', `\tlevel thread maps\\_fe::chute_player ("${pl.id}", (${N(a[0])}, ${N(a[1])}, ${N(a[2])}));`) }
  if (chutes) { G.models.add('parachute_animrig'); G.models.add('c47'); pre.push('\tprecachevehicle ("c47");') }
  // ---- path nodes
  const hit = solidTest(blocks, B && (nodes.length || covers.length) ? B.solids() : []), taken = new Map<string, V3[]>(), key = (x: number, y: number) => Math.floor(x / 128) + ',' + Math.floor(y / 128), out: typeof nodes = []
  const close = (o: V3, r: number) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of taken.get(key(o[0] + a * 128, o[1] + b * 128)) ?? []) if (Math.abs(q[2] - o[2]) < 60 && Math.hypot(q[0] - o[0], q[1] - o[1]) < r) return true; return false }
  const add = (n: typeof nodes[0]) => { if (g.decks.length && !n.name && !n.way && g.deck(n.o[0], n.o[1], 26) !== null && g.deck(n.o[0], n.o[1], -24) === null) return /* in the railing or the side of a bridge */; if (!p.base) if (Math.abs(n.o[0]) > half - 40 || Math.abs(n.o[1]) > half - 40 || holes && g.gone(n.o[0], n.o[1]) && !housed!(n.o[0], n.o[1])) return; const k = key(n.o[0], n.o[1]); (taken.get(k) ?? taken.set(k, []).get(k)!).push(n.o); out.push(n) }
  let keep = B ? p.whole ? wholeEnts(B.bsp, live) : B.keep : []
  if (B) { // stock path points stay, except inside new solids; the engine allows 2048
    const own = blocks.length ? solidTest(blocks) : null, at = (k: Record<string, string>) => k.origin.split(' ').map(Number) as V3; keep = keep.filter(k => { if (!/^node_/.test(k.classname) || !k.origin) return true; const o = at(k); if (blocks.length && own!(o[0], o[1], o[2] - 24, 14)) return false; const q = key(o[0], o[1]); (taken.get(q) ?? taken.set(q, []).get(q)!).push([o[0], o[1], o[2] - 24]); return true })
  }
  for (const n of nodes) if (n.name) add(n)
  // every cover is tried on the finished walls: he has to see out from it, or he comes nearer to the edge, or it is only a point on the way
  const swung = live.filter(o => o.t === 'house' && !o.d.noin).flatMap(o => { const X = placeAt(o, g); return buildHouse(o).doors.filter(d => !d.off).map(d => ({ ...d, mid: X.pt(d.mid), hinge: X.pt(d.hinge), leaf: d.leaf + o.yaw })) })
  const fits = (q: V3) => !hit(q[0], q[1], q[2], 14) && !underLeaf(swung, q, 20)
  for (let i = covers.length - 1; i >= 0; i--) if (covers[i].up && !hit(covers[i].o[0], covers[i].o[1], covers[i].o[2], 4, -16, -1)) covers.splice(i, 1)
  covers.forEach((n, i) => { covers[i] = mend(hit, n, fits) })
  // places drawn by hand go before those the program finds
  covers.unshift(...live.filter(o => o.t === 'coverzone').flatMap(o => zoneCovers(o, g, hit)))
  const named = new Map<string, string>()
  // stairs and doorways: a man who stands there, or his point, would cut the way to the other floor
  const passage = (o: V3) => nodes.some(n => n.way && Math.abs(n.o[2] - o[2]) < 60 && Math.hypot(n.o[0] - o[0], n.o[1] - o[1]) < 46)
  const sided: { o: V3; side: string }[] = [], placed: { o: V3; side: string }[] = []
  // men who take position in a house or an area: the places are worked out here, each with a point of its own
  for (const a of garrisons(p)) {
    const o = by.get(a.o), k = planKey(a); if (!o || G.plans.has(k)) continue; const id = 'g' + G.plans.size; G.plans.set(k, id); g.from(o.p[2])
    const X = o.t === 'zone' ? null : placeAt(o, g), P1 = o.t === 'zone' ? { posts: areaPosts(o, p, g, { model: n => A.model(n), building: q => A.building(q)?.nodes ?? null }, hit), doors: [], floors: 1 } : placeOf(o, o.t === 'building' ? stockOf(A, o.d.b) : null)
    // in the world, tried on the walls; those who see something come before those who do not
    const all = P1.posts.map(q => mend(hit, { ...q, o: X ? X.pt(q.o) : q.o, yaw: ((q.yaw + (X ? o.yaw : 0)) % 360 + 360) % 360 }, fits)), blind = (q: { cls?: string }) => q.cls === 'node_pathnode', P0 = { ...P1, posts: [...all.filter(q => !blind(q)), ...all.filter(q => blind(q) && q.kind !== 'win')] }
    // men who hold a building of the game stay under its roof; an open ruin keeps all its places
    const free = (q: { o: V3 }) => !hit(q.o[0], q.o[1], q.o[2], 14), roofed = (q: { o: V3 }) => hit(q.o[0], q.o[1], q.o[2], 2, 90, 420), inn = o.t === 'building' ? new Set(P0.posts.filter(q => free(q) && roofed(q))) : null
    // men with a place of their own come first; nobody else gets that place
    const own = ownList(a.plan ?? {}).flatMap(({ who, w }) => { const q = ownPost(p, g, o, P1, w); return q ? [{ ...mend(hit, q, fits), who }] : [] }), theirs = (q: { o: V3 }) => own.some(w => Math.abs(w.o[2] - q.o[2]) < 60 && Math.hypot(w.o[0] - q.o[0], w.o[1] - q.o[1]) < 44)
    const first: (typeof all[number] & { who?: string })[] = [...own, ...planPosts(P0, a.plan ?? {}, q => !theirs(q) && free(q) && (!inn || inn.size < 4 || inn.has(q)))], more = a.fix ? [] : moreSpots(P0, first, z => free(z) && (!inn || roofed(z)) && !passage(z.o))
    for (const [L, fn] of [[first, 'post'], [more, 'spot']] as const) L.forEach((q, i) => {
      let w = q.o, yaw = q.yaw, cls = q.cls; const old = out.find(n => n.name?.startsWith('fe_post_') && Math.abs(n.o[2] - w[2]) < 60 && Math.hypot(n.o[0] - w[0], n.o[1] - w[1]) < 34); if (old) { w = old.o; yaw = old.yaw; cls = old.cls } // an area and a house in it share their places
      const at = w.map(Math.round).join(), same = named.get(at), name = same ?? (fn === 'post' || cls ? `fe_post_${id}_${fn === 'post' ? '' : 'm'}${i}` : '')
      if (!same && name) { named.set(at, name); add({ cls: cls ?? 'node_pathnode', o: w, yaw, name }) }
      gen.push(`\tmaps\\_fe::${fn} ("${id}", "${name}", (${w.map(N).join(', ')}), ${N(yaw)}, "${q.kind}", ${q.fl}, (${eyeOf({ o: w, yaw, cls }).map(N).join(', ')}));`)
      if ('who' in q && q.who) gen.push(`\tmaps\\_fe::post_own ("${id}", ${i}, "${q.who}");`)
    })
  }
  // doorways and stairs first: a window post beside them must not take their place
  for (const n of nodes) if (n.way && !n.name && g.deep(n.o[0], n.o[1]) <= 44 && !close(n.o, 20) && !hit(n.o[0], n.o[1], n.o[2], 14)) add(n)
  let nc = 0; for (const n of covers) if (nc < 600 && g.deep(n.o[0], n.o[1]) <= 44 && !close(n.o, 44) && !hit(n.o[0], n.o[1], n.o[2], 14)) { add(n); nc++; const c = { o: n.o, side: String(n.side ?? 'both') }; placed.push(c); if (c.side === 'allies' || c.side === 'axis') sided.push(c) }
  for (const c of coverGroups(sided, placed)) gen.push(`\tmaps\\_fe::cover_side ((${c.o.map(N).join(', ')}), "${c.side === 'axis' ? 'allies' : 'axis'}", ${Math.ceil(c.r + 30)});`)
  for (const n of nodes) if (!n.name && !n.way && g.deep(n.o[0], n.o[1]) <= 44 && !close(n.o, 40) && !hit(n.o[0], n.o[1], n.o[2], 14)) add(n)
  // where people walk, fight or live
  const hot = live.filter(o => ['wp', 'soldier', 'zone', 'player', 'building', 'house', 'mg', 'point', 'spawnpt', 'relief', 'block', 'use', 'vehicle', 'cover', 'coverzone'].includes(o.t)).map(o => [o.p[0], o.p[1]] as [number, number]); for (const o of live) if (o.t === 'wall' || o.t === 'road' || o.t === 'bridge') hot.push(...linePts(o))
  // along the links between waypoints
  for (const o of live) if (o.t === 'wp') for (const l of o.d.links ?? []) { const b = by.get(l.to); if (!b) continue; const d = Math.hypot(b.p[0] - o.p[0], b.p[1] - o.p[1]), k = Math.floor(d / 88); for (let i = 1; i < k; i++) { const x = o.p[0] + (b.p[0] - o.p[0]) * i / k, y = o.p[1] + (b.p[1] - o.p[1]) * i / k; g.from(o.p[2] + (b.p[2] - o.p[2]) * i / k); const z = g.at(x, y); if (!close([x, y, z], 56) && !hit(x, y, z, 17)) add({ cls: 'node_pathnode', o: [x, y, z], yaw: 0 }) } }
  const heat = (x: number, y: number) => { let b = 1e9; for (const q of hot) { const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < b) b = d } return Math.sqrt(b) }
  const steep = (x: number, y: number) => Math.max(Math.abs(g.at(x + 40, y) - g.at(x - 40, y)), Math.abs(g.at(x, y + 40) - g.at(x, y - 40))) > 80
  const cand: [number, V3, number][] = []; const lim = p.base ? -1 : Math.min(half - 96, 12000); for (let x = -lim, i = 0; x < lim; x += 104, i++) for (let y = -lim, j = 0; y < lim; y += 104, j++) { if (rimL && !inLine(x, y, rimL)) continue; const d = heat(x, y); if (d > 2600) continue; const far = d > 800 ? 208 : 104; if (far === 208 && (i % 2 || j % 2)) continue; cand.push([d, [x, y, g.at(x, y)], far === 208 ? 150 : 66]) }
  const far: V3[] = []; cand.sort((a, b) => a[0] - b[0]); for (const [, o, r] of cand) { if (out.length >= 1900) { if (far.length < 400 && !close(o, r) && !hit(o[0], o[1], o[2], 18) && !far.some(q => Math.hypot(q[0] - o[0], q[1] - o[1]) < 380)) far.push(o); continue } if (!close(o, r) && !steep(o[0], o[1]) && !hit(o[0], o[1], o[2], 18)) add({ cls: 'node_pathnode', o, yaw: 0 }) }
  if (B) { // make room for the new points: plain stock points next to them go first
    let over = keep.filter(k => /^node_/.test(k.classname)).length + out.length - 2040; if (over > 0) { const free = keep.map((k, i) => [k, i] as const).filter(([k]) => k.classname === 'node_pathnode' && !k.targetname && !k.target).map(([k, i]) => { const o = k.origin.split(' ').map(Number); return [Math.min(1e9, ...out.map(n => Math.hypot(n.o[0] - o[0], n.o[1] - o[1], n.o[2] - o[2]))), i] }).sort((a, b) => a[0] - b[0]).slice(0, over).map(q => q[1]), gone = new Set(free); keep = keep.filter((_, i) => !gone.has(i)) }
  }
  for (const n of uncrowd(out, keep.filter(k => /^node_/.test(k.classname) && k.origin).map(k => { const o = k.origin.split(' ').map(Number); return [o[0], o[1], o[2] - 24] as V3 }))) E(n.cls, [n.o[0], n.o[1], n.o[2] + 24], n.yaw, { ...(n.name ? { targetname: n.name } : {}), ...(n.fl ? { spawnflags: n.fl } : {}) })
  // ---- light and sky
  const e = p.env, sun = hex(e.suncolor), amb = hex(e.ambcolor)
  let helper: Ent[] | undefined
  if (B) {
    if (world.length || ents.some(q => q.prims.length)) {
      const lo2 = [1e9, 1e9, 1e9], hi2 = [-1e9, -1e9, -1e9]; for (const q of [...world, ...ents.flatMap(x => x.prims)]) for (const v of q instanceof Brush ? q.verts() : q.rows.flat()) for (let k = 0; k < 3; k++) { lo2[k] = Math.min(lo2[k], v[k]); hi2[k] = Math.max(hi2[k], v[k]) }
      const a = lo2.map(v => Math.floor(v / 64) * 64 - 512), b = hi2.map(v => Math.ceil(v / 64) * 64 + 512), room: Brush[] = [], sky2 = 'sky/burnvilledawn', put = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => { const s = 2048; for (let x = x0; x < x1; x += s) for (let y = y0; y < y1; y += s) for (let z = z0; z < z1; z += s) { const q = box(x, y, z, Math.min(x1, x + s), Math.min(y1, y + s), Math.min(z1, z + s), sky2); q.detail = false; room.push(q) } }
      put(a[0], a[1], a[2] - 16, b[0], b[1], a[2]); put(a[0], a[1], b[2], b[0], b[1], b[2] + 16); put(a[0] - 16, a[1], a[2], a[0], b[1], b[2]); put(b[0], a[1], a[2], b[0] + 16, b[1], b[2]); put(a[0], a[1] - 16, a[2], b[0], a[1], b[2]); put(a[0], b[1], a[2], b[0], b[1] + 16, b[2])
      const ws = { ...(keep.find(k => k.classname === 'worldspawn') ?? { classname: 'worldspawn' }) }, inside = (k: Record<string, string>) => { const o = (k.origin ?? '').split(' ').map(Number); return o.length === 3 && o.every((v, i) => v > a[i] && v < b[i]) }
      helper = [{ k: ws, prims: [...room, ...world] }, { k: { classname: 'info_player_start', origin: S([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, b[2] - 100]) }, prims: [] }, ...keep.filter(k => k.classname === 'light' && inside(k)).map(k => ({ k, prims: [] })), ...ents.filter(q => q.prims.length || q.k.classname === 'light')]
    }
  } else ents.unshift({ k: { classname: 'worldspawn', ambient: N(e.amb), _color: amb.join(' '), sunlight: N(e.sun), suncolor: sun.join(' '), sundirection: `-${N(e.sunpitch)} ${N(e.sunyaw)} 0`, sundiffusecolor: amb.join(' '), diffusefraction: '.5', northyaw: '90' }, prims: world })
  // ---- scenario
  p.events.forEach(v => gen.push(`\tlevel.fe_ev["${v.id}"] = ::${v.host || v.on.t === 'called' ? 'run' : 'do'}_${v.id};`)); p.talks.forEach(t => gen.push(`\tlevel.fe_talk["${t.id}"] = ::talk_${t.id};`))
  for (const t of p.talks) G.fns.push(`talk_${t.id} ()\n{\n${t.lines.map(l => {
    const w = `"${String(l.who || '@self').replace(/^#/, '')}"`; let o = ''
    if (l.look) o += `\tself thread maps\\_fe::a_look (${w}, "${l.look}", ${Math.max(2, l.secs || 3)});\n`
    if (l.anim) { G.anims.add(l.anim); if (!A.hasAnim(l.anim)) G.missing.add('animasyon: ' + l.anim); o += `\tself thread maps\\_fe::a_anim (${w}, "${l.anim}", 0);\n` }
    return o + `\tself maps\\_fe::a_say (${G.say(w, l.sound, l.text, l.secs || 0, G.val({ k: 'face', l: ['', ''], f: 'anim' } as any, l.face))});\n` + (l.pause ? `\twait (${N(l.pause)});\n` : '')
  }).join('')}}\n`)
  for (const a of officers) gen.push(`\tlevel.fe_officer["actor_${a}"] = 1;`)
  const evs = [...p.events.map(v => evCode(v)), ...[...seqd.seqs.values()].map(seqCode)]
  function evCode(v: Ev) {
    const c = v.conds.map(q => `${q.not ? '!' : ''}(who ${G.call('c', CONDS, q.t, q.a)})`).join(v.any ? ' || ' : ' && '), ex = G.call('e', EVENTS, v.on.t, v.on.a, `"${v.id}"`), S0 = seqd.seqs.get(v.id + '|start'), S1 = seqd.seqs.get(v.id + '|end'), TH = [...seqd.seqs.values()].find(s => `${s.o}_${s.k}` === v.id), who = usesSelf(v.acts) || S0 || S1 || TH ? 'who' : 'level', each = TH && v.on.t === 'arrive' // every one who gets there has a run of his own
    if (S0 || S1 || TH) { G.fn(v.acts, 'doing_' + v.id); G.fns.push(`do_${v.id} ()\n{\n${S0 ? `\tself thread ${S0.fn} ();\n` : ''}\tself doing_${v.id} ();\n${S1 ?? TH ? `\tself ${(S1 ?? TH)!.fn} ();\n` : ''}}\n`) } else G.fn(v.acts, 'do_' + v.id)
    // an event that others start: in its turn, and only if its conditions hold
    if (v.host || v.on.t === 'called') { const once = v.host && !v.repeat && !p.events.some(q => q.id === v.host!.o), K = `level.fe_done["once_${v.id}"]`
      G.fns.push(`run_${v.id} ()\n{\n\tif (!maps\\_fe::ev_on ("${v.id}")${once ? ` || isdefined (${K})` : ''})\n\t\treturn;\n${v.delay > 0 ? `\twait (${N(v.delay)});\n` : ''}${c ? '\twho = self maps\\_fe::me();\n' + (v.keep ? `\twhile (!(${c}))\n\t\twait (0.2);\n` : `\tif (!(${c}))\n\t\treturn;\n`) : ''}${once ? `\tif (isdefined (${K}))\n\t\treturn;\n\t${K} = 1;\n` : ''}\tmaps\\_fe::ev_ran ("${v.id}");\n\tself do_${v.id} ();\n}\n`); return `// ${plain(v.name)}\nwhen_${v.id} ()\n{\n}\n` }
    const I = v.conds.length ? '\t\t\t' : '\t\t', body = (v.delay > 0 ? `${I}wait (${N(v.delay)});\n` : '') + `${I}maps\\_fe::ev_ran ("${v.id}");\n` + (opt.trace ? `${I}println ("FE RUN e_${v.on.t}${v.conds.map(q => ' c_' + q.t).join('')}");\n` : '') + `${who === 'who' ? `${I}who = maps\\_fe::actor (who);\n` : ''}${I}${who} ${each ? 'thread ' : ''}do_${v.id} ();\n` + (each ? '' : v.repeat ? `${I}while (${ex})\n${I}\twait (0.2);\n` : `${I}return;\n`)
    return `// ${plain(v.name)}\nwhen_${v.id} ()\n{\n\twhile (1)\n\t{\n\t\twhile (!maps\\_fe::ev_on ("${v.id}") || !${ex})\n\t\t\twait (0.1);\n\t\twho = maps\\_fe::who();\n` + (c && v.keep ? `\t\twhile (!(${c}))\n\t\t\twait (0.2);\n${body.replace(/^\t/gm, '')}` : c ? `\t\tif (${c})\n\t\t{\n${body}\t\t}\n` : body) + '\t\twait (0.1);\n\t}\n}\n'
  }
  // ---- script file
  const st = p.start, slot = (w: string) => /^(colt|luger)$/i.test(w) ? 1 : /grenade|frag/i.test(w) ? 2 : 0, room = [2, 1, 1], give: string[] = [...new Set<string>(st.weapons ?? ['m1garand', 'colt', 'fraggrenade'])].filter(w => room[slot(w)]-- > 0); /* the game stops when a slot is full */ give.forEach(w => G.weapons.add(w))
  if (G.used.has('rocket') || p.objs.some(o => o.t === 'vehicle' && o.d.pf)) { G.models.add('weapon_panzerfaust_rocket'); G.models.add('weapon_panzerfaust'); pre.push('\tlevel._effect["fe_trail"] = loadfx ("fx/smoke/smoke_panzerfaust.efx");') }
  if (G.used.has('tankhunt')) for (const a of ['tigertank_runup_gunguy', 'tigertank_waitloop_gunguy', 'tigertank_hatchopencloseandrun_gunguy', 'tigertank_runup_grenadeguy', 'tigertank_hatchopencloseandrun_grenadeguy', 'death_explosion_back13']) G.anims.add(a)
  if (G.used.has('tankhunt')) { for (const m of ['weapon_mk2fraggrenade', 'weapon_nebelhandgrenate', 'weapon_russian_handgrenade']) G.models.add(m); pre.push('\tlevel._effect["fe_pistol"] = loadfx ("fx/muzzleflashes/standardflashworld.efx");') }
  if (G.used.has('fly') || G.used.has('planedo') || planes.some(o => o.d.move)) {
    gen.push(`\tlevel.fe_skyh = ${p.base ? 0 : H - 60};`, `\tlevel.fe_skyt = ${p.base ? 0 : zt - 260};`, ...Object.entries({ siren: 'stalingrad_flyover1', hit: 'Stuka_hit', crash: 'plane_crash', die: 'Plane_engine_die', engine: 'condor_highengine', chute: 'parachute_land_player' }).map(([k, a]) => `\tlevel.fe_sky["${k}"] = ${A.alias(a) ? G.sound(a) : '"fe_snd_boom"'};`))
    for (const [k, f] of Object.entries(FLYER)) { const v = VEH[k]; pre.push(`\tprecachevehicle ("${v.type}");`); G.models.add(v.model); if (v.dead) G.models.add(v.dead); gen.push('\ts = spawnstruct();', `\ts.model = "xmodel/${v.model}";`, `\ts.type = "${v.type}";`, `\ts.dead = "${v.dead ? 'xmodel/' + v.dead : ''}";`, ...(['low', 'sit', 'speed', 'turn'] as const).map(q => `\ts.${q} = ${N(f[q])};`), `\ts.fly = ${A.alias(f.fly) ? G.sound(f.fly) : '""'};`, `\tlevel.fe_sky["${k}"] = s;`) }
    for (const m of ['ship_38cm_shell', 'crate_misc_green1', 'parachute_animrig']) G.models.add(m)
    pre.push('\tlevel._effect["fe_strafe"] = loadfx ("fx/impacts/stukastrafe_dirt.efx");', '\tlevel._effect["fe_mortar"] = loadfx ("fx/impacts/newimps/dirthit_mortar2daymarked.efx");', '\tlevel._effect["fe_planesmoke"] = loadfx ("fx/tagged/tailsmoke_flameout2.efx");', '\tlevel._effect["fe_planeboom"] = loadfx ("fx/tagged/stukka_boom1.efx");', '\tlevel._effect["fe_planedown"] = loadfx ("fx/explosions/aircraft_down.efx");')
  }
  if (G.used.has('skyflak')) pre.push('\tlevel._effect["fe_flak"] = loadfx ("fx/atmosphere/flash2flak_slow.efx");', '\tlevel._effect["fe_aatr"] = loadfx ("fx/atmosphere/antiair_tracers.efx");'); if (G.used.has('airraid')) pre.push('\tlevel._effect["fe_strafe"] = loadfx ("fx/impacts/stukastrafe_dirt.efx");'); if (G.used.has('blink')) pre.push('\tlevel._effect["fe_dot"] = loadfx ("fx/misc/morsecode_dot_ship.efx");', '\tlevel._effect["fe_dash"] = loadfx ("fx/misc/morsecode_dash_ship.efx");'); if (G.used.has('search')) G.models.add('searchlight_large_off')
  if (G.used.has('boom')) G.models.add('ship_38cm_shell')
  if (['mortar', 'airraid', 'leash'].some(k => G.used.has(k))) pre.push('\tlevel._effect["fe_mortar"] = loadfx ("fx/impacts/newimps/dirthit_mortar2daymarked.efx");'); if (G.used.has('shock')) pre.push('\tprecacheshellshock ("default");'); if (G.used.has('kick') || garrisons(p).some(a => a.dr && a.dhow !== 'open')) for (const a of ['chateau_kickdoor1', 'crouch_alert_a_idle']) G.anims.add(a); if (G.used.has('hop')) for (const a of ['fenceclimb', 'jump_over_low_wall', 'jump_over_high_wall', 'windowclimb', 'jump_down_56', 'jump_down_96', 'jump_across_72', 'ladder_climbup']) G.anims.add(a)
  if (flak.size) { pre.push('\tlevel._effect["fe_flakblow"] = loadfx ("fx/explosions/metal_b.efx");', '\tlevel._effect["fe_flakflash"] = loadfx ("fx/muzzleflashes/flakkflash.efx");', '\tprecacheshader ("gfx/hud/hud@fire_ready_shell.tga");', '\tprecachestring (&"SCRIPT_HINTSTR_PLANTEXPLOSIVES");', '\tif (!isdefined (level.flakactive))', '\t\tlevel.flakactive = [];', '\tif (!isdefined (level.flakanim))', '\t\tlevel.flakanim = [];') }
  if (flak.has('panzer')) { G.models.add('panzerflak_ammo'); pre.push('\tlevel._effect["flak_burst"] = loadfx ("fx/muzzleflashes/flaktemp.efx");', '\tlevel._effect["flak_burst_lite"] = loadfx ("fx/muzzleflashes/flaktemp_nolight.efx");') } if (flak.has('vier')) G.anims.add('bmw_driver_idle')
  for (const q of G.used) if (q.startsWith('img:')) pre.push(`\tprecacheshader ("${q.slice(4)}");`)
  // ---- things that pulse
  for (const o of live) if (o.t === 'item' && usedBy.has(o.id)) org(o, 10)
  const glow: Built['glow'] = [], asked = new Set<string>(); const ask = (v: any) => { if (Array.isArray(v)) v.forEach(ask); else if (v && typeof v === 'object') { if (v.t === 'glow' && v.a?.o) asked.add(v.a.o); Object.values(v).forEach(ask) } }; ask(p.events); for (const o of p.objs) { ask(o.d.acts); ask(o.d.kills) }
  for (const o of live) if (['prop', 'use', 'item'].includes(o.t) && (o.d.glow || asked.has(o.id))) {
    const ob = o.t === 'use' && o.d.obj ? by.get(o.d.obj) : undefined, m = ob ? ob.d.model : o.t === 'prop' ? o.d.model : o.t === 'item' ? itemLook(o.d).box ? o.d.box : (WEAPONS.find(q => q[0] === o.d.item)?.[3] ?? ITEMS.find(q => q[0] === o.d.item)?.[2]) : ['bomb', 'defuse'].includes(o.d.mode) ? (o.d.mode === 'bomb' ? 'explosivepack' : o.d.pack) : o.d.model; if (!m || !A.model(m)) continue
    const color = o.d.glow || 'yellow', sec = o.d.glowsec ?? 1, name = `fe_glow_${color}_${Math.round(sec * 10)}_${m}`; if (!glow.some(q => q.name === name)) glow.push({ model: m, color, sec, name }); G.models.add(name); gen.push(`\tmaps\\_fe::glow_def ("${o.id}", "xmodel/${name}", ${o.d.glow && o.d.glowon !== 'event' ? 1 : 0});`)
  }
  { const s = live.find(o => o.t === 'player'), q = s ? worldPos(g, s) : [0, 0, 64] as V3, b: V3 = [Math.round(q[0]), Math.round(q[1]), Math.round(q[2]) + 40]; if (racks.length || uses.length || live.some(o => o.t === 'vehicle' && o.d.enter) || JSON.stringify(live.map(o => o.d)).includes('bomb')) { for (const k of ['SCRIPT_HINTSTR_PLANTEXPLOSIVES', 'DAWNVILLE_CAR', 'DAM_GET_IN_TRUCK', 'DAWNVILLE_PANZER', 'SCRIPT_HINTSTR_DOCUMENTS', 'SCRIPT_HINTSTR_PICKUPEXPLOSIVES', 'SCRIPT_HINTSTR_PICKUPPATROLLOGS']) pre.push(`\tprecachestring (&"${k}");`); E('trigger_use', null, 0, { targetname: 'fe_prompt' }, [box(b[0] - 40, b[1] - 40, b[2] - 40, b[0] + 40, b[1] + 40, b[2] + 40, 'common/trigger'), box(b[0] - 4, b[1] - 4, b[2] - 4, b[0] + 4, b[1] + 4, b[2] + 4, 'common/origin')]) } }
  gen.push(...racks); gen.push(...moves); if (glass.length) { pre.push('\tlevel._effect["fe_glass"] = loadfx ("fx/impacts/glass_shatter2.efx");'); for (const o of glass) gen.push(`\tlevel.fe_glass["fe_${o.id}"] = (${o.d.w}, ${Math.round(o.yaw)}, ${o.d.h});`) }
  if (G.crowd.size) pre.push('\tlevel._effect["fe_flesh"] = loadfx ("fx/impacts/flesh_hit.efx");'); for (const a of G.crowd) { const c = A.character?.(a); if (!c) { G.missing.add('asker: ' + a); continue } pre.push(`\tcharacter\\${c}::precache();`); gen.push(`\tlevel.fe_char["${a}"] = character\\${c}::main;`) }
  G.fx.add('explosions/explosion1'); const fog = hex(e.fogcolor), amba = e.ambient ? G.background(e.ambient) : '', mus = e.music ? G.background(e.music) : ''
  for (const s of Object.values(LINESTOCK).flatMap(q => q.split(' '))) if (!A.alias(s)) G.missing.add('ses: ' + s)
  const L: string[] = [], arr = (n: string, a: string[]) => { gen.push(`\tlevel.${n} = [];`); a.forEach((v, i) => gen.push(`\tlevel.${n}[${i}] = "${v}";`)) }
  { const loud = new Set<string>(); burning.forEach((b, i) => { // fires and smoke that belong to a house or a heap
    const id = `${b.o.id}_f${i}`, on = b.o.d.hoff ? 0 : 1; G.fx.add(b.fx); gen.push('\tf = spawnstruct();', `\tf.org = (${b.p.map(N).join(', ')});`, `\tf.fx = "${b.fx}";`, `\tf.every = ${b.every};`, `\tf.on = ${on};`, `\tf.own = "${b.o.id}";`, `\tlevel.fe_fx["${id}"] = f;`); fxs.push(id)
    if (loud.has(b.o.id) || !b.fx.startsWith('fire/')) return; loud.add(b.o.id); gen.push('\tn = spawnstruct();', `\tn.org = (${b.p.map(N).join(', ')});`, `\tn.snd = ${G.place('bigfire', 900, 70, true)};`, `\tn.on = ${on};`, '\tn.gap = 0;', '\tn.range = 900;', `\tlevel.fe_noise["${b.o.id}_s"] = n;`); noises.push(b.o.id + '_s')
  }) }
  arr('fe_brkids', brks); arr('fe_reliefids', reliefs); arr('fe_alarmids', alarms); if (alarms.length || p.events.some(e => e.enabled && e.on.t === 'shot')) gen.push('\tlevel.fe_shots = 1;'); arr('fe_shoveids', shoves); arr('fe_mgids', mgs); arr('fe_useids', uses); arr('fe_fxids', fxs); arr('fe_noiseids', noises); arr('fe_hurtids', hurts); arr('fe_weapons', [...G.weapons].filter(w => !w.startsWith('item_')))
  for (const a of G.anims) gen.push(`\tlevel.fe_anim["${a}"] = %${a};`)
  gen.push(`\tlevel.fe_fogc = (${fog.join(', ')});`, `\tlevel.fe_fog = ${e.fog > 0 ? e.fog : 60000};`); p.events.forEach((v, i) => gen.push(`\tlevel.fe_events[${i}] = ::when_${v.id};`)); for (const v of p.vars) gen.push(`\tlevel.fe_var["${plain(v.name)}"] = ${v.v};`); for (const v of p.events) if (!v.enabled) gen.push(`\tlevel.fe_off["${v.id}"] = 1;`)
  const W = G.word, strs: [string, string][] = [['SAVE', plain(p.title).replace(/\n/g, ' ')], ...(p.lang === 'en' ? [['PRESS', 'Press [%s] to use.'], ['TAKE', 'Press [%s] to pick it up.'], ['HOLD', 'Press [%s] to work on it.'], ['DEFUSE', 'Press [%s] to defuse the bomb.'], ['BACK', 'Press [%s] to swap weapons.'], ['OUT', 'Press [%s] to get out.'], ['NEED', 'You have to find something else first.']] : [['PRESS', 'Bas: [%s] Kullan.'], ['TAKE', 'Bas: [%s] Al.'], ['HOLD', 'Bas: [%s] Islem yap.'], ['DEFUSE', 'Bas: [%s] Bombayi sok.'], ['BACK', 'Bas: [%s] Silahini degistir.'], ['OUT', 'Bas: [%s] Aractan in.'], ['NEED', 'Once gerekli esyayi bulmalisin.']]) as [string, string][]]
  const nat = NATIONS[nationOf(p)], foreign = !p.whole && nationOf(p) !== 'us'; if (foreign) G.models.add(nat.hands) // the arms, the pictures at the end and the names of the men
  const txt: string[] = []; for (const [s, id] of G.texts) { const R = id.toUpperCase(), l = wrap(s); strs.push([R, plain(s).replace(/\s*\n\s*/g, ' ')]); txt.push(`\tlevel.fe_full["${id}"] = &"${W}_${R}";`, `\tlevel.fe_quote["${id}"] = "@${W}_${R}";`); l.forEach((q, i) => { const r = l.length === 1 ? R : R + 'L' + i; if (l.length > 1) strs.push([r, q]); txt.push(`\tlevel.fe_line["${id}"][${i}] = &"${W}_${r}";`) }) }
  const main: Record<string, string> = { tiger: [...collmaps].includes('tigercamo') ? 'main_camo' : 'main', panzeriv: [...collmaps].includes('panzercamo') ? 'main_camo' : 'main', truck: 'main', t34: 'mainnoncamo' }
  const whole = !!p.whole, own = `maps/${p.base}.gsc`, orig = whole ? p.gsc?.[own] ?? A.text?.(`maps/${p.base}.gsc`) ?? '' : ''; for (const v of p.events) if (v.on.t === 'onote') gen.push(`\tlevel thread maps\\_fe::note_watch ("${plain(v.on.a.name).replace(/"/g, '')}");`); else if (v.on.t === 'otrig' && v.on.a.o) gen.push(`\tlevel thread maps\\_fe::trig_watch ("${v.on.a.o}");`)
  // an original mission starts its own machine guns; the stock module stops at a gun without a post, so it is only added when it can work
  const ownMg = !whole || mgs.length > 0 && !/_mg42::main/i.test(orig) && !keep.some(k => k.classname === 'misc_mg42' && !k.target)
  L.push(`// ${plain(p.title)}`, '// Written by Frontline Editor. Edit the project in the editor, not this file: it is replaced on every build.', '#using_animtree ("generic_human");', whole ? 'pre ()' : 'main()', '{', whole ? '' : `\tsetcullfog (0, ${e.fog > 0 ? e.fog : 60000}, ${fog.join(', ')}, 0);`,
    ...(p.objs.some(o => o.t === 'use') || flak.size || G.models.has('explosivepack') ? ['\tprecacheshader ("hudStopwatch");', '\tprecacheshader ("hudStopwatchNeedle");', '\tprecacheshader ("white");'] : []), ...new Set(pre), ...[...G.models].map(m => `\tprecachemodel ("xmodel/${m}");`), ...[...G.weapons].filter(w => !w.startsWith('item_')).map(w => `\tprecacheitem ("${w}");`), '\tprecacheitem ("item_health");', '\tprecacheshader ("black");', ...strs.map(s => `\tprecachestring (&"${W}_${s[0]}");`),
    ...(whole ? [] : mods.size ? ['\tmaps\\_treadfx::main();'] : []), ...[...mods].filter(m => main[m] && !(whole && new RegExp(`_${m}::main`, 'i').test(orig))).map(m => `\tmaps\\_${m}::${main[m]}();`), ...(whole ? [] : ['\tmaps\\_load::main();']), ...[...G.fx].map(f => `\tlevel._effect["${f}"] = loadfx ("fx/${f}.efx");`), '\tlevel._effect["fe_boom"] = loadfx ("fx/explosions/explosion1.efx");', '\tlevel._effect["fe_dust"] = loadfx ("fx/cannon/buildingpop.efx");', '\tlevel._effect["fe_fire"] = loadfx ("fx/fire/medfire.efx");', '\tlevel._effect["fe_spark"] = loadfx ("fx/misc/sparker.efx");', '\tlevel._effect["fe_smoke"] = loadfx ("fx/smoke/oneshotblacksmokelinger.efx");', ...(ownMg ? ['\tmaps\\_mg42::main();'] : []), '\tmaps\\_fe::tables();', ...[...figs.keys()].map(k => `\tanims_${k.toLowerCase()} ();`), `\tlevel.fe_savetext = &"${W}_SAVE";`, '\tlevel.fe_usetext["bomb"] = &"SCRIPT_HINTSTR_PLANTEXPLOSIVES";', '\tlevel.fe_usetext["enter"] = &"DAWNVILLE_CAR";', '\tlevel.fe_usetext["truck"] = &"DAM_GET_IN_TRUCK";', '\tlevel.fe_usetext["panzer"] = &"DAWNVILLE_PANZER";', '\tlevel.fe_usetext["documents"] = &"SCRIPT_HINTSTR_DOCUMENTS";', '\tlevel.fe_usetext["explosives"] = &"SCRIPT_HINTSTR_PICKUPEXPLOSIVES";', '\tlevel.fe_usetext["log"] = &"SCRIPT_HINTSTR_PICKUPPATROLLOGS";', ...['PRESS', 'TAKE', 'HOLD', 'DEFUSE', 'BACK', 'NEED', 'OUT'].map(k => `\tlevel.fe_usetext["${k.toLowerCase()}"] = &"${W}_${k}";`), '\ttexts ();')
  const parts: string[][] = [[]]; for (const l of gen) { const c = parts[parts.length - 1]; if (c.length > 380 && /^\t[a-z] = |^\tlevel/.test(l) && !/^\tlevel\.fe_(org|zone|mg|use|fx|noise|door)\["/.test(l)) parts.push([l]); else c.push(l) }
  parts.forEach((_, i) => L.push(`\tsetup_${i} ();`)); if (!whole) L.push('\tthread weapons ();'); if (amba) L.push(`\tambientplay (${amba}, 2);`); if (mus) L.push(`\tmusicplay (${mus});`); if (p.events.some(v => v.enabled !== false && v.on.t === 'start' && !v.delay && !v.conds.length && (q => q && (q.t === 'intro' || q.t === 'black' && q.a.on))(v.acts.find(q => !q.off)))) L.push('\tlevel thread maps\\_fe::a_black (1, 0);') // dark from the very first picture
  L.push(...(whole ? ['\tlevel thread go ();'] : ['\tmaps\\_fe::start();', '\tlevel thread maps\\_fe::doors();']), '}', '')
  L.push('weapons ()', '{', ...(foreign ? [`\tlevel.campaign = "${nat.fn}";`, `\tmaps\\_loadout::setup_${nat.fn} ();`] : []), '\tlevel.player takeallweapons();', ...(chutes ? ['\twhile (isdefined (level.fe_chute))', '\t\twait (0.05);'] : []), ...give.map(w => `\tlevel.player giveweapon ("${w}");`), ...(give[0] ? [`\tlevel.player switchtoweapon ("${give[0]}");`] : []), '\twait (0.1);', '\tmaps\\_fe::a_heal();', '\twait (1);', '\tmaps\\_fe::a_heal();', '}', '', 'texts ()', '{', ...txt, '}', '')
  parts.forEach((q, i) => L.push(`setup_${i} ()`, '{', ...q, '}', ''))
  for (const [k, v] of figs) L.push(`#using_animtree ("${k}");`, `anims_${k.toLowerCase()} ()`, '{', ...[...v].map(a => `\tlevel.fe_anim["${a}"] = %${a};`), '}', '', `tree_${k.toLowerCase()} ()`, '{', '\tself useanimtree (#animtree);', '}', ''); if (figs.size) L.push('#using_animtree ("generic_human");')
  if (whole) L.push('go ()', '{', '\twhile (!isdefined (level.player))', '\t\twait (0.05);', '\twait (0.05);', '\tlevel.fe_whole = true;', '\tmaps\\_fe::start();', '\tlevel thread maps\\_fe::doors();', '}', '')
  const gsc = L.join('\n') + '\n' + evs.join('\n') + '\n' + G.fns.join('\n') + [...flak].map(gunCode).join('')
  // ---- sounds: own names, no level restriction
  const cols = 'name,sequence,file,vol_min,vol_max,pitch_min,pitch_max,dist_min,dist_max,channel,type,probability,loop,masterslave,loadspec,subtitle', rows = [cols], copy = (nm: string, a: string, sub = '') => { const seen = new Set<string>(); for (const r of a.split(' ').flatMap(q => A.alias(q) ?? [])) { const c = r.split(','); while (c.length < 16) c.push(''); const f = c[2].toLowerCase(); if (seen.has(f)) continue; seen.add(f); c[1] = String(seen.size); c[0] = nm; c[14] = p.map; c[15] = sub; rows.push(c.slice(0, 16).join(',')) } }
  for (const a of [...(flak.has('panzer') ? ['flakpanzer_loop', 'flakpanzer_loop_null', 'flakpanzer_loop_fast', 'flakpanzer_loop_fast_null', 'flakpanzer_cooldown'] : []), ...(flak.has('vier') ? ['flak_singleshot'] : [])]) copy(a, a) // the game keeps these for its own maps
  for (const a of nativeSounds(A, p.objs.filter(o => o.t === 'vehicle' && !VEH[o.d.veh]?.air).map(o => VEH[o.d.veh]?.type ?? ''))) copy(a, a)
  for (const [n, a] of Object.entries(LINESTOCK)) copy(n, a); for (const a of G.aliases) copy('fe_' + a, a); for (const [k, q] of G.placed) { const i = rows.length; if (q.a.startsWith('wav:')) rows.push(`${k},1,fe/${q.a.slice(4).toLowerCase()},1,1,,,1,1,auto,,,,,${p.map},`); else copy(k, q.a); for (let j = i; j < rows.length; j++) { const c = rows[j].split(','), v = Math.min(1, (Number(c[3]) || 1) * q.vol / 100).toFixed(2); c[3] = c[4] = v; c[7] = String(Math.round(q.range * .12)); c[8] = String(Math.round(q.range)); c[9] = 'auto'; if (/stream/i.test(c[10]) && !q.loop) c[10] = 'streamed'; c[12] = q.loop ? 'looping' : ''; rows[j] = c.join(',') } }
  for (const [k, a] of G.back) {
    if (a.startsWith('wav:')) { G.wavs.add(a.slice(4)); rows.push(`${k},,fe/${a.slice(4).toLowerCase()},1,,,,,,local,streamed,,,,${p.map},`); continue }
    const i = rows.length; copy(k, a); for (let j = i; j < rows.length; j++) { const c = rows[j].split(','); if (!['local', 'music'].includes(c[9])) { c[9] = 'local'; c[7] = c[8] = '' } c[10] = 'streamed'; rows[j] = c.join(',') }
  }
  for (const w of G.wavs) rows.push(`fe_${w.replace(/\.wav$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '_')},,fe/${w.toLowerCase()},1,,1,,200,3000,voice,,,,,${p.map},`)
  const quiet = new Set<number>()
  for (const q of G.spoken.values()) { const R = q.id.toUpperCase(), sub = `${W}_${R}`, nm = 'fe_' + q.id; strs.push([R, plain(q.text).replace(/\s*\n\s*/g, ' ')]); if (q.a.startsWith('wav:')) rows.push(`${nm},,fe/${q.a.slice(4).toLowerCase()},1,,1,,200,3000,voice,,,,,${p.map},${sub}`); else if (q.a) copy(nm, q.a, sub); else { quiet.add(q.sec); rows.push(`${nm},,fe/${quietName(q.sec)},1,,1,,5000,100000,voice,,,,,${p.map},${sub}`) } }
  const str = ['VERSION             "1"', 'CONFIG              "fe.cfg"', `FILENOTES           "${p.map}"`, '', ...strs.flatMap(([a, b]) => [`REFERENCE           ${a}`, `LANG_ENGLISH        "${b}"`, '']), 'ENDMARKER', ''].join('\r\n')
  // the engine takes 65536 corners per texture: a texture used very often goes on under a second name (the same picture, copied from the user's own game)
  const corners = new Map<string, number>(), twins: Record<string, string> = {}, split = new Set<string>(), STEP = 18000
  for (const q of world) if (q instanceof Brush) { let ch = false; const fs = q.faces.map(f => { if (f.sh.startsWith('common')) return f; const n = (corners.get(f.sh) ?? 0) + 6, k = Math.floor(n / STEP); corners.set(f.sh, n); if (!k || B) return f
    const file = A.twin?.(f.sh); if (!file) return f; split.add(f.sh); const sh = `fe/${f.sh.split('/').pop()}_${k + 1}`; twins[sh] = file; ch = true; return { ...f, sh } }); if (ch) q.faces = fs }
  splitGround(world.filter(q => q instanceof Patch) as Patch[], (sh, k) => { const n = `fe/${sh.split('/').pop()!.replace(/\W/g, '_')}_g${k}`, body = again[sh] ?? A.body?.(sh), file = body ? null : A.twin?.(sh); if (body) again[n] = body; else if (file) twins[n] = file; else return null; return n })
  const heavyOnes = [...corners].filter(q => q[1] > 50000 && !split.has(q[0])).map(q => q[0])
  const gscs: Record<string, string> = {}; if (whole) { for (const [n, t] of Object.entries(p.gsc ?? {})) gscs[n] = t; const m = orig.match(/^[ \t]*main[ \t]*\([ \t]*\)\s*(?:\/\/[^\n]*\n\s*)?\{/m); if (!m) G.missing.add(`maps/${p.base}.gsc: main()`); else gscs[own] = orig.slice(0, m.index! + m[0].length) + '\r\n\tmaps\\fe_extra::pre ();\r\n' + orig.slice(m.index! + m[0].length) }
  return { far, glow, empty, ...(whole ? { gscs } : {}), heavy: heavyOnes, twins, again, map: mapText(helper ?? ents), ...(B ? { keep, helper } : {}), gsc: gsc.replace(/\n/g, '\r\n'), str, csv: rows.join('\r\n') + '\r\n', ents, aliases: [...G.aliases], missing: [...G.missing], wavs: [...G.wavs], quiet: [...quiet], stats: { nodes: out.length, covers: nc, ents: ents.length, brushes: ents.reduce((s, q) => s + q.prims.filter(x => x instanceof Brush).length, 0), patches: world.filter(x => x instanceof Patch).length } }
}
/** put one whole picture on the two big faces, the way it is read from outside (the tools would turn it round on two of the four sides) */
function stretch(b: Brush, fit: [number, number], px: [number, number]) {
  for (const f of b.faces) { const [n] = planeOf(f.p); if (Math.abs(n[2]) > .5) continue; const v = b.verts(), sx = fit[0] / px[0] * (f.half === undefined ? 1 : 2), sy = fit[1] / px[1], t = [0, 0, 0, sx, sy, 0, 0, 0, 0]; if (dot(uvVectors(n, t)[0], [-n[1], n[0], 0]) * (f.mir ? -1 : 1) < 0) t[3] = -sx; const [U, V] = uvVectors(n, t), us = v.map(q => dot(q, U)), vs = v.map(q => dot(q, V)); t[0] = -Math.min(...us) + (f.half ? px[0] / 2 : 0); t[1] = -Math.min(...vs); f.t = t }
}
export { KINDS }
