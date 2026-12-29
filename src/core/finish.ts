/** What a room looks like inside: its use and the kind of building decide about paper, floor, ceiling, panelling and cornice.
 *  A bathroom has tiles, a store bare plaster, a manor parquet and a gilded paper. What the user chose himself goes before it. */
export interface Finish { wall: string; floor: string; ceil: string; /** along the foot of the wall */ dado?: string; /** its height above the floor */ dh?: number; /** the picture repeats once per so many units and stands upright on the panelling */ fit?: number; rail?: string; crown?: string; curtain?: boolean }
type Class = 'farm' | 'town' | 'grand' | 'soviet' | 'plain'
type Group = 'living' | 'bed' | 'study' | 'wet' | 'care' | 'store' | 'guard' | 'public'
const P = 'normandy/walls/paper@', PB = 'normandy/walls/plaster@', DK = 'denmark/walls/plaster@', NF = 'normandy/floors/', AF = 'austria/floors/', AW = 'austria/walls/', PV = 'russia/pavlov/plaster@'
const BOARD = NF + 'wood@barnboard1', RED = NF + 'wood@barnboard1rd', WHITE = NF + 'wood@barnboard1rd_white', INSET = 'reichstag/wood@inset_panel', RAIL = 'normandy/trim/wood@molding_drk1', BEAM = 'normandy/trim/wood@trim_beam1', TILE = 'austria/ceiling/plaster@chateau_whitemain2', PLASTER = PB + 'basewall_common2', CREAM = PB + 'wrnstnplaster_512', CORNICE = 'denmark/trim/wood@hotelhall_ctrimwt', DARKC = 'denmark/trim/wood@woodtrim1', CONC = NF + 'concrete@grayconc1'
const GROUPS: Record<Group, string[]> = {
  living: ['living', 'music', 'hall', 'lobby', 'restaurant', 'cafe'], bed: ['bedroom', 'kids', 'dorm'], study: ['study', 'office', 'meeting', 'library', 'command', 'staff', 'post'],
  wet: ['kitchen', 'galley', 'bath', 'washroom', 'wc'], care: ['ward', 'exam', 'surgery', 'pharmacy', 'waiting', 'lab'], store: ['store', 'russtore', 'cellar', 'archive', 'workshop', 'garage', 'barn', 'attic', 'power', 'armoury'],
  guard: ['barracks', 'guard', 'cells', 'radio', 'mess'], public: ['school', 'cinema', 'shop', 'bar', 'nave'],
}
export const groupOf = (use = ''): Group => (Object.keys(GROUPS) as Group[]).find(g => GROUPS[g].includes(use)) ?? 'living'
const CLASS: Record<string, Class> = { stone: 'farm', village: 'farm', tudor: 'farm', white: 'town', brick: 'town', redbrick: 'town', churchbrick: 'town', brick2: 'town', chateau: 'grand', dam: 'grand', stalin: 'grand', berlin: 'grand', stalinbrick: 'soviet', shack: 'soviet' }
type Row = { w: string[]; f: string; c?: string; d?: string; dh?: number; fit?: number; crown?: string; cur?: boolean }
const wet = (f: string): Row => ({ w: [CREAM, PLASTER], f, d: TILE, dh: 56, fit: 64 })
const BARE: Row = { w: [PLASTER, PB + 'basewall_common2d'], f: BOARD }
const LOOK: Record<Class, Record<Group, Row>> = {
  farm: {
    living: { w: [P + 'fleur_oldpapr1', P + 'strip_oldpapr1tan', DK + 'wallpaper3a'], f: RED, d: BOARD, cur: true }, bed: { w: [P + 'fleur_oldpapr2', DK + 'wallpaper3b', P + 'strip_oldpapr1tan'], f: BOARD, d: WHITE, cur: true },
    study: { w: [DK + 'wallpaper2', P + 'strip_oldpapr1tan'], f: RED, d: BOARD, cur: true }, wet: wet(AF + 'rock@floor_marbleslanted1'), care: { w: [CREAM], f: WHITE, d: WHITE, dh: 40 }, store: BARE, guard: { w: [PLASTER, CREAM], f: BOARD, d: BOARD, dh: 40 }, public: { w: [CREAM, PB + 'basewall_peach2'], f: RED, d: BOARD, dh: 40, cur: true },
  },
  town: {
    living: { w: [DK + 'wallpaper3a', DK + 'denmarkwallpaper1', DK + 'wallpaper3d'], f: AF + 'wood@chateauflr_parquet', d: INSET, dh: 34, fit: 34, crown: CORNICE, cur: true }, bed: { w: [DK + 'wallpaper3b', DK + 'wallpaper3d', P + 'fleur_oldpapr2'], f: 'denmark/floors/wood@hotel_floor1', d: WHITE, crown: CORNICE, cur: true },
    study: { w: [DK + 'wallpaper2', DK + 'hotelwall_general'], f: AF + 'wood@chateauflr_parquet', d: INSET, dh: 38, fit: 38, cur: true }, wet: wet(AF + 'rock@marbletile2'), care: { w: [CREAM, PB + 'basewall_peach2'], f: AF + 'rock@floor_granite1', d: TILE, dh: 48, fit: 64 }, store: { w: [PLASTER, PB + 'wall3_base2'], f: BOARD }, guard: { w: [CREAM, PLASTER], f: RED, d: BOARD, dh: 40 }, public: { w: [PB + 'basewall_peach2', CREAM], f: NF + 'concrete@ornatefloor1', d: INSET, dh: 38, fit: 38, crown: CORNICE, cur: true },
  },
  grand: {
    living: { w: [AW + 'paper@wallpaper_goldchateau', DK + 'denmarkwallpaper1'], f: AF + 'wood@chateaufloor_1', c: 'denmark/ceiling/plaster@hallway_ceiling', d: INSET, dh: 40, fit: 40, crown: DARKC, cur: true }, bed: { w: [DK + 'wallpaper3d', DK + 'wallpaper3a'], f: AF + 'cloth@carpeting_chateaured', d: AW + 'wood@chateau_chairrail', dh: 34, fit: 68, crown: CORNICE, cur: true },
    study: { w: [DK + 'hotelwall_general', DK + 'denmarkwallpaper1'], f: AF + 'wood@chateauflr_parquet', d: INSET, dh: 44, fit: 44, crown: DARKC, cur: true }, wet: wet(AF + 'rock@marblefloor_chateau'), care: { w: [AW + 'plaster@chateauwall_flat'], f: AF + 'rock@marbletile2', d: TILE, dh: 56, fit: 64 }, store: { w: [PLASTER, CREAM], f: CONC }, guard: { w: [AW + 'plaster@chatea_brwallflat', CREAM], f: AF + 'rock@floor_granite1', d: BOARD, dh: 40 }, public: { w: [AW + 'plaster@chateauwall_flat', DK + 'wallpaper3a'], f: AF + 'rock@marblefloor_chateau', d: INSET, dh: 40, fit: 40, crown: CORNICE, cur: true },
  },
  soviet: {
    living: { w: [PV + 'weatheredwall_yellow', DK + 'wallpaper2'], f: RED, d: BOARD, cur: true }, bed: { w: [PV + 'pavlov_int1fsml', DK + 'wallpaper3b'], f: BOARD, cur: true }, study: { w: [PV + 'pavlov_int2fsml', PV + 'weatheredwall_yellow'], f: RED, d: BOARD }, wet: wet(AF + 'rock@floordirt_granite1'), care: { w: [PV + 'pavlov_int1fsml'], f: AF + 'rock@floordirt_granite1', d: TILE, dh: 48, fit: 64 }, store: BARE, guard: { w: [PV + 'pavlov_int2fsml', PLASTER], f: BOARD, d: BOARD, dh: 40 }, public: { w: [PV + 'weatheredwall_yellow'], f: RED, d: BOARD, dh: 40 },
  },
  plain: {
    living: { w: [WHITE], f: BOARD }, bed: { w: [WHITE], f: BOARD }, study: { w: [CREAM], f: BOARD, d: BOARD, dh: 40 }, wet: wet(CONC), care: { w: [CREAM], f: CONC, d: WHITE, dh: 48 }, store: { w: [BOARD], f: CONC }, guard: { w: [BOARD], f: BOARD }, public: { w: [CREAM], f: BOARD, d: BOARD, dh: 40 },
  },
}
/** `n` tells rooms of one kind apart */
export function finishOf(style: string, use: string, n: number, ceil: string): Finish {
  const c = CLASS[style] ?? 'plain', q = LOOK[c][groupOf(use)], bath = q.d === TILE
  return { wall: q.w[Math.abs(n) % q.w.length], floor: q.f, ceil: q.c ?? ceil, dado: q.d, dh: q.d ? q.dh ?? 30 : undefined, fit: q.fit, rail: q.d ? bath ? CORNICE : c === 'farm' || c === 'plain' ? BEAM : RAIL : undefined, crown: q.crown, curtain: q.cur }
}
/** The light of the game is kept in squares of 16 units: panelling ends at the edge of one, or a dark band would show over it */
export const dadoTop = (f: number, dh: number): number => { const z = f * 136; return Math.max(24, Math.round((z + dh + 2.5) / 16) * 16 - z) - 2.5 }
/** houses with dark polished wood */
export const isGrand = (style: string): boolean => ['grand', 'town'].includes(CLASS[style])
