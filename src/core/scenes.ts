/** Living scenes of the original missions: men who do something together at one spot. Names of animations and roles were read from the scripts of the game.
 *  Every man plays his list from the same origin, so the scene fits together as it did in the original map. */
import type { L } from './schema.ts'
export interface Role { ai: string; loop: string[]; /** played once when the scene is disturbed */ out?: string; /** hands stay empty */ bare?: boolean; /** lies there for good */ dead?: boolean; /** a figure without a mind: its animations are not in the list of real soldiers */ fig?: boolean }
export interface Scene { id: string; l: L; from: string; roles: Role[]; props?: string[]; /** the prop stands on this point of an unseen model */ tag?: [string, string]; mortar?: boolean; chute?: string; snd?: string }
const G = 'axis_wehrmacht_soldier_kar98k', GM = 'axis_wehrmacht_soldier_mp40', GO = 'axis_wehrmacht_officer_mp40', U = 'ally_airborne_garand_82nd', UO = 'ally_airborne_officer_thompson', R = 'ally_russianarmy_mosin', RP = 'ally_russianarmy_officer_ppsh', M = 'ally_airborne_medic', B = 'ally_britishairborne_enfield'
/** where an animation puts its man, seen from the origin of the scene */
export interface Start { p: number[]; yaw: number }
export const startOf = (a: { delta: { pos: number[][]; yaw: number[][] } } | null): Start => { const q = a?.delta.yaw[0]; return { p: a?.delta.pos[0] ?? [0, 0, 0], yaw: q ? 2 * Math.atan2(q[2], q[3]) * 180 / Math.PI : 0 } }
/** how high a man hangs above the place he was put on */
export const HANGS = 48
/** The original animations were made around far points of the original maps. This brings a scene to the chosen place:
 *  one man stands exactly there and looks along the arrow, several stand around it. Everything as seen from the place, before its own turn. */
export function stageOf(first: string[], S: Start[], chute = false, fixed = false): { p: [number, number, number]; yaw: number } {
  if (fixed || !S.length || first[0] === LIES) return { p: [0, 0, 0], yaw: 0 }
  const yaw = S.length === 1 ? -S[0].yaw : 0, f = yaw * Math.PI / 180, m = [0, 1].map(k => S.reduce((s, q) => s + q.p[k], 0) / S.length)
  return { p: [m[1] * Math.sin(f) - m[0] * Math.cos(f), 0 - m[0] * Math.sin(f) - m[1] * Math.cos(f), chute ? HANGS - S[0].p[2] : 0], yaw }
}
/** a scene around a thing that stands on the map keeps its own places */
export const fixedScene = (S: Pick<Scene, 'id' | 'mortar'>) => !!S.mortar || S.id === 'fixgun'
/** nobody of this scene thinks: in the original he is a figure that hangs, lies or talks whatever happens around him */
export const figures = (id?: string) => { const S = SCN.find(q => q.id === id); return !!S && S.roles.every(r => r.fig) }
/** a hit ends the scene only where the original does it: guards and gun crews jump up and fight. The wounded, medics, officers and frightened men go on. */
export const stays = (S: Scene, ais: string[]) => !S.roles.some(r => r.out) && !ais.some(a => a.startsWith('axis'))
/** how a man lies who is dragged later */
export const LIES = 'wounded_dragged_idle'
export const SCN: Scene[] = [
  { id: 'mortar', l: ['Havan ekibi (ateş eder)', 'Mortar team (fires)'], from: 'burnville, brecourt', mortar: true, props: ['artillery_german_granatwerfer'], roles: ['load', 'aim'].map(k => ({ ai: G, bare: true, loop: ['waitidle', 'waittwitch', 'waitidle', 'pickup', 'readyidle', 'fire'].map(q => `mortar_${k}guy_${q}`) })) },
  { id: 'chess', l: ['Satranç oynayan nöbetçiler', 'Guards playing chess'], from: 'pathfinder', props: ['chessgame_animrig'], tag: ['chessgame_animnode', 'TAG_crate'], roles: ['sit', 'stand'].map(k => ({ ai: k === 'sit' ? G : GM, bare: true, out: k === 'sit' ? 'chess_sitguy_leapforgun' : 'chess_standguy_paniccover', loop: ['thinkidle', 'move01', 'thinkidle', 'thinktwitch', 'move02', 'thinkidle', 'thinktwitch', 'move03'].map(q => `chess_${k}guy_${q}`) })) },
  { id: 'relief', l: ['Duvar dibindeki nöbetçi', 'Guard at the wall'], from: 'pathfinder', snd: 'Pissing_Guy', roles: [{ ai: G, bare: true, loop: ['pisser_pissidle'], out: 'pisser_flinchturn' }] },
  { id: 'ease', l: ['Rahat duran nöbetçi', 'Guard at ease'], from: 'ship', roles: [{ ai: G, loop: ['shipdeck_soldier_easeidle'] }] },
  { id: 'attention', l: ['Esas duruşta nöbetçi', 'Guard at attention'], from: 'ship', roles: [{ ai: G, loop: ['shipdeck_soldier_attentionidle'] }] },
  { id: 'stroll', l: ['Etrafa bakan subay', 'Officer looking around'], from: 'ship', roles: [{ ai: GO, loop: ['shipdeck_officer_easeidle'] }] },
  { id: 'phone', l: ['Telefonla konuşan subay', 'Officer on the phone'], from: 'stalingrad', roles: [{ ai: RP, bare: true, fig: true, loop: ['phone_officerP_talkA'] }] },
  { id: 'spotter', l: ['Gözcü', 'Artillery spotter'], from: 'stalingrad', roles: [{ ai: RP, fig: true, loop: ['spotter_idle', 'spotter_twitch'] }] },
  { id: 'sniper', l: ['Siperdeki keskin nişancı', 'Sniper behind a wall'], from: 'stalingrad', roles: [{ ai: R, loop: ['sniperidleA', 'sniperidleB', 'sniperidleC'] }] },
  { id: 'fear', l: ['Alçak duvar ardında korkan asker', 'Scared man behind a low wall'], from: 'stalingrad', roles: [{ ai: R, loop: ['hideLowWall_scaredA', 'hideLowWall_scaredA_twitch', 'hideLowWall_scaredAtoB', 'hideLowWall_scaredB', 'hideLowWall_scaredBtoA'] }] },
  { id: 'curl', l: ['Yere büzülmüş asker', 'Man curled up'], from: 'stalingrad', roles: [{ ai: R, loop: ['hideLowWall_fetal'] }] },
  { id: 'shouter', l: ['Askerlere bağıran subay', 'Officer shouting orders'], from: 'stalingrad', roles: [{ ai: RP, loop: ['Leader_shout_A', 'Leader_shout_B', 'Leader_shout_C'] }] },
  { id: 'commissar', l: ['El sallayan komiser', 'Commissar waving men on'], from: 'stalingrad', roles: [{ ai: RP, loop: ['line_officerA_stand_twitchB', 'line_officer_stand_idle', 'line_officerA_waveB', 'line_officerA_stand_twitchA', 'line_officerA_wave'] }] },
  { id: 'comeon', l: ['"Gelin gelin" diyen asker', 'Man waving "come on"'], from: 'redsquare', roles: [{ ai: RP, loop: ['wave_mp40guy_comeon', 'wave_mp40guy_go', 'wave_mp40guy_gogo', 'wave_mp40guy_flank', 'wave_mp40guy_what'] }] },
  { id: 'follow', l: ['"Beni izleyin" diyen asker', 'Man waving "follow me"'], from: 'factory, trainstation', roles: [{ ai: U, loop: ['dawn_foley_waving_followme'] }] },
  { id: 'talkers', l: ['Konuşan subay', 'Officer talking'], from: 'training', roles: [{ ai: UO, loop: ['training_foley_talking_loopA', 'training_foley_talking_loopB', 'training_foley_breathing_loop'] }] },
  { id: 'queue', l: ['Silah sırasında bekleyen iki er', 'Two men waiting in line for guns'], from: 'stalingrad', roles: [{ ai: R, bare: true, loop: ['gunpass_idlecrowd_A1', 'gunpass_idlecrowd_A2'] }] },
  { id: 'chest', l: ['Göğsünden yaralı', 'Wounded in the chest'], from: 'stalingrad', roles: [{ ai: R, bare: true, fig: true, loop: ['wounded_chestguy_idle', 'wounded_chestguy_twitch'] }] },
  { id: 'side', l: ['Böğründen yaralı', 'Wounded in the side'], from: 'stalingrad', roles: [{ ai: R, bare: true, fig: true, loop: ['wounded_sideguy_idle', 'wounded_sideguy_twitch'] }] },
  { id: 'neck', l: ['Boynundan yaralı', 'Wounded in the neck'], from: 'stalingrad', roles: [{ ai: R, bare: true, fig: true, loop: ['wounded_neckguy_idle', 'wounded_neckguy_twitch'] }] },
  { id: 'groin', l: ['Karnından yaralı', 'Wounded in the belly'], from: 'stalingrad', roles: [{ ai: R, bare: true, fig: true, loop: ['wounded_groinguy_idle', 'wounded_groinguy_twitch'] }] },
  { id: 'carry_us', l: ['Taşınacak yaralı (Amerikan)', 'Wounded man to drag (American)'], from: 'burnville', roles: [{ ai: U, bare: true, loop: [LIES] }] },
  { id: 'carry_ru', l: ['Taşınacak yaralı (Sovyet)', 'Wounded man to drag (Soviet)'], from: 'stalingrad', roles: [{ ai: R, bare: true, loop: [LIES] }] },
  { id: 'carry_uk', l: ['Taşınacak yaralı (İngiliz)', 'Wounded man to drag (British)'], from: 'burnville', roles: [{ ai: B, bare: true, loop: [LIES] }] },
  { id: 'lying', l: ['Yerde yatan yaralı', 'Wounded man on the ground'], from: 'brecourt', roles: [{ ai: U, bare: true, loop: ['brecourt_woundedman_idle'] }] },
  { id: 'medic1', l: ['Saklanan sıhhiye', 'Medic hiding'], from: 'brecourt', roles: [{ ai: M, bare: true, loop: ['brecourt_medic_scaredhide'] }] },
  { id: 'medic2', l: ['Dinleyen sıhhiye', 'Medic listening'], from: 'brecourt', roles: [{ ai: M, bare: true, loop: ['brecourt_medic_listening_idle'] }] },
  { id: 'sit', l: ['Oturan yaralı subay', 'Wounded officer sitting'], from: 'chateau', roles: [{ ai: B, bare: true, loop: ['levelchateau_sitidle_wounded', 'levelchateau_price_lookarond_idle'] }] },
  { id: 'choke', l: ['Esiri boğazlayan gardiyan', 'Guard choking a prisoner'], from: 'powcamp', roles: [{ ai: B, bare: true, loop: ['powcamp_ingram_choking_loop'] }, { ai: G, bare: true, loop: ['powcamp_guard_choking_loop'], out: 'powcamp_guard_faints' }] },
  { id: 'tree', l: ['Ağaçta asılı paraşütçü', 'Paratrooper hanging in a tree'], from: 'pathfinder', chute: 'tree', roles: [{ ai: U, bare: true, fig: true, loop: ['hangingguy_tree_idle'] }] },
  { id: 'church', l: ['Kuleden sarkan paraşütçü', 'Paratrooper hanging from a steeple'], from: 'burnville', chute: 'church', roles: [{ ai: U, bare: true, fig: true, loop: ['hangingguy_church_idle'] }] },
  { id: 'deadA', l: ['Ölü asker (yüzüstü)', 'Dead man 1'], from: 'stalingrad', roles: [{ ai: R, bare: true, dead: true, fig: true, loop: ['wounded_deadposeA'] }] },
  { id: 'deadB', l: ['Ölü asker (duvara yaslı)', 'Dead man 2'], from: 'stalingrad', roles: [{ ai: R, bare: true, dead: true, fig: true, loop: ['wounded_deadposeB'] }] },
  { id: 'deadR', l: ['Ölü telsizci', 'Dead radio man'], from: 'stalingrad', roles: [{ ai: R, bare: true, dead: true, fig: true, loop: ['phone_deadguy_deathpose'] }] },
  { id: 'float', l: ['Suda yüzen ceset', 'Body floating in the water'], from: 'stalingrad', roles: [{ ai: R, bare: true, dead: true, fig: true, loop: ['deadguys_floaterA_idle'] }] },
  { id: 'fixgun', l: ['Topu onaran asker', 'Man repairing a gun'], from: 'pegasusnight', roles: [{ ai: B, bare: true, loop: ['pegasus_privatemills_fixflak88'] }] },
]
/** who plays a part: the chosen man for the parts of his own side; when the scene has nobody of that side, he takes the parts of the side that leads it */
export const roleAi = (S: Scene, own: string, ai?: string) => { const side = (a: string) => a.split('_')[0]; return !ai ? own : side(own) === (S.roles.some(r => side(r.ai) === side(ai)) ? side(ai) : side(S.roles[0].ai)) ? ai : own }
