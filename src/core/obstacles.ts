/** Things that block a road or a field, with names people look for. The game itself only knows them by short English codes. */
import type { L } from './schema.ts'
/** z: how far the model is moved so that it stands on the ground */
export const OBSTACLES: Record<string, { l: L; z?: number; more?: string }> = {
  hedgehog_lp: { l: ['Tank tuzağı', 'Tank trap'], z: -14, more: 'çelik kirpi engel barikat hedgehog obstacle barricade' },
  obstacle_spiralbarbwire: { l: ['Dikenli tel', 'Barbed wire'], more: 'jiletli tel engel barikat obstacle barricade' },
  obstacle_woodcord: { l: ['Odun yığını', 'Wood pile'], z: 28, more: 'kütük ahşap engel barikat logs obstacle barricade' },
  crossfence: { l: ['Direkli tel engel', 'Wire on posts'], z: 28, more: 'dikenli tel barbed barikat çit obstacle barricade fence' },
  sandbags_long: { l: ['Kum torbası, uzun', 'Sandbags, long'], more: 'barikat siper barricade' }, sandbags_short: { l: ['Kum torbası, kısa', 'Sandbags, short'], more: 'barikat siper barricade' },
  sandbags_corner: { l: ['Kum torbası, köşe', 'Sandbags, corner'], more: 'barikat siper barricade' }, sandbags_curved: { l: ['Kum torbası, kavisli', 'Sandbags, curved'], more: 'barikat siper barricade' },
  sandbags_end01: { l: ['Kum torbası, uç 1', 'Sandbags, end 1'], more: 'barikat siper barricade' }, sandbags_end02: { l: ['Kum torbası, uç 2', 'Sandbags, end 2'], more: 'barikat siper barricade' },
  minen1: { l: ['Mayın levhası 1', 'Mine sign 1'], more: 'tabela minen' }, minen2: { l: ['Mayın levhası 2', 'Mine sign 2'], more: 'tabela minen' },
  minen3: { l: ['Mayın levhası 3', 'Mine sign 3'], more: 'tabela minen' }, minen4: { l: ['Mayın levhası 4', 'Mine sign 4'], more: 'tabela minen' },
  minenclear: { l: ['Levha: mayın temizlendi', 'Sign: mines cleared'], more: 'tabela minen' }, minenpath: { l: ['Levha: mayınsız yol', 'Sign: path through mines'], more: 'tabela minen' }, minenfake1: { l: ['Levha: sahte mayın 1', 'Sign: dummy mines 1'], more: 'tabela minen' }, minenfake2: { l: ['Levha: sahte mayın 2', 'Sign: dummy mines 2'], more: 'tabela minen' },
}
const base = (n: string) => n.replace(/_(stalingrad|winter|snow)$/, '')
export const obstacleOf = (n: string) => OBSTACLES[base(n)]
/** the name of a model as it is shown in lists */
export function obstacleName(n: string): L | null { const o = obstacleOf(n); if (!o) return null; const w = n !== base(n); return w ? [o.l[0] + (n.endsWith('stalingrad') ? ' (Sovyet)' : ' (karlı)'), o.l[1] + (n.endsWith('stalingrad') ? ' (Soviet)' : ' (snow)')] : o.l }
export const obstacleZ = (n: string) => obstacleOf(n)?.z ?? 0
/** rows drawn from point to point that block the way */
export const BARLINES = ['barricade', 'traps', 'wire', 'sandbag', 'logs']
export const MINES: { l: L; s: L; d: Record<string, any> } = { l: ['Mayın tarlası', 'Minefield'], s: ['Basılı tut, köşeden köşeye çek: içine giren mayına basar', 'Hold and drag from corner to corner: whoever walks in steps on a mine'], d: { fx: 'mines' } }
