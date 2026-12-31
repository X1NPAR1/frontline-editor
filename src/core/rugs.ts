/** Rugs for the rooms of a house. Their cloth is taken by name from the game of whoever builds the map. */
import type { L } from './schema.ts'
const G = 'global_use/cloth@', RED = 'austria/floors/cloth@carpeting_chateaured'
export interface Rug { sh: string; w: number; l: number; /** cloth of the border and how wide it is */ rim?: string; edge?: number; round?: boolean }
export const RUGS: Record<string, Rug> = {
  '#rug': { sh: G + 'intcarpet_t1', w: 160, l: 112 }, '#red': { sh: RED, w: 176, l: 120 },
  '#rugfine': { sh: RED, w: 176, l: 120, rim: G + 'gencarpet_brwn', edge: 8 }, '#rugblue': { sh: G + 'intcarpet_t1a', w: 160, l: 112, rim: G + 'gencarpet_red', edge: 6 }, '#ruggold': { sh: G + 'intcarpet_t1', w: 160, l: 112, rim: G + 'gencarpet_brwn', edge: 8 },
  '#rugplain': { sh: G + 'gencarpet_red', w: 144, l: 96, rim: G + 'gencarpet_brwn', edge: 5 }, '#rugbrown': { sh: G + 'gencarpet_brwn', w: 144, l: 96 },
  '#rugoval': { sh: G + 'gencarpet_red', w: 144, l: 96, rim: G + 'gencarpet_brwn', edge: 6, round: true }, '#ruground': { sh: RED, w: 112, l: 112, rim: G + 'gencarpet_brwn', edge: 7, round: true },
  '#rugrun': { sh: RED, w: 256, l: 52, rim: G + 'gencarpet_brwn', edge: 6 }, '#rugrun2': { sh: G + 'intcarpet_t1a', w: 256, l: 52, rim: G + 'gencarpet_red', edge: 5 },
  '#rugmat': { sh: G + 'gencarpet_brwn', w: 48, l: 28 },
}
export const RUGNAMES: [string, L][] = [['#rug', ['Halı', 'Rug']], ['#red', ['Kırmızı halı', 'Red carpet']], ['#rugfine', ['Kenarlıklı kırmızı halı', 'Red rug with a border']], ['#rugblue', ['Mavi desenli halı', 'Blue patterned rug']], ['#ruggold', ['Sarı desenli halı', 'Gold patterned rug']], ['#rugplain', ['Düz kırmızı halı', 'Plain red rug']], ['#rugbrown', ['Düz kahverengi halı', 'Plain brown rug']], ['#rugoval', ['Oval halı', 'Oval rug']], ['#ruground', ['Yuvarlak halı', 'Round rug']], ['#rugrun', ['Kırmızı yolluk (koridor)', 'Red runner (corridor)']], ['#rugrun2', ['Desenli yolluk (koridor)', 'Patterned runner (corridor)']], ['#rugmat', ['Paspas', 'Door mat']]]
/** other cloths a rug can be made of */
export const RUGSH: [string, L][] = [[RED, ['Kırmızı desenli', 'Red pattern']], [G + 'intcarpet_t1', ['Sarı desenli', 'Gold pattern']], [G + 'intcarpet_t1a', ['Mavi desenli', 'Blue pattern']], [G + 'gencarpet_red', ['Düz kırmızı', 'Plain red']], [G + 'gencarpet_brwn', ['Düz kahverengi', 'Plain brown']]]
