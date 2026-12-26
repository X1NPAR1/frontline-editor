/** Things that block a road or a field, with names people look for. The game itself only knows them by short English codes. */
import type { L, Obj } from './schema.ts'
import { inArea, outlineOf } from './area.ts'
import { gunHouse } from './covers.ts'
import { worldPos, type Ground, type Placed } from './world.ts'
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
export const SHELLS: { l: L; s: L; d: Record<string, any> } = { l: ['Havan alanı', 'Mortar area'], s: ['Köşeden köşeye çek: istediğin anda içine havan yağar', 'Drag from corner to corner: shells fall into it when you want'], d: { fx: 'mortar', w: 900, l: 900 } }
export const SPEEDS: { l: L; s: L; d: Record<string, any> } = { l: ['Araç hız alanı', 'Vehicle speed area'], s: ['Yolun üstüne çek: içinden geçen araç hızlanır ya da yavaşlar', 'Drag it over a road: vehicles passing through speed up or slow down'], d: { fx: 'speed', w: 500, l: 500 } }
/** Signs that warn of a minefield: a row on each side, a step in front of the mines, their faces to whoever comes. None in a house or in another minefield */
export function mineSigns(o: Obj, g: Ground, objs: Obj[], boxOf: (q: Obj) => ArrayLike<number> | null | undefined, snow = false): Placed[] {
  if (o.t !== 'zone' || o.d.fx !== 'mines' || o.d.signs === false) return []
  const f = o.yaw * Math.PI / 180, c = Math.cos(f), s = Math.sin(f), P = outlineOf(o), z0 = worldPos(g, o)[2], out: Placed[] = [], round = P.reduce((q, a, i) => q + Math.hypot(P[(i + 1) % P.length][0] - a[0], P[(i + 1) % P.length][1] - a[1]), 0); let k = 0, run = 0
  const others = objs.filter(q => q.id !== o.id && q.t === 'zone' && q.d.fx === 'mines' && !q.hidden), step = Math.max(220, round / 48), four = !o.d.area
  const put = (a: [number, number], b: [number, number], t: number, L: number) => {
    // outline runs counter clockwise: outwards is to the right
    const nx = (b[1] - a[1]) / L, ny = (a[0] - b[0]) / L, lx = a[0] + (b[0] - a[0]) * t + nx * 24, ly = a[1] + (b[1] - a[1]) * t + ny * 24, x = o.p[0] + lx * c - ly * s, y = o.p[1] + lx * s + ly * c
    if (inArea(o, x, y) || others.some(q => inArea(q, x, y))) return
    g.from(z0); const z = g.at(x, y); if (gunHouse({ ...o, t: 'mg', p: [x, y, g.floor ? z + 10 : 10] }, objs, g, boxOf)) return
    out.push({ model: `minen${k++ % 4 + 1}${snow ? '_snow' : ''}`, p: [x, y, z], ang: [0, (Math.atan2(ny, nx) * 180 / Math.PI + o.yaw + 360) % 360, 0], scale: 1, solid: true })
  }
  P.forEach((a, i) => {
    const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1) return
    if (four) { const n = Math.max(1, Math.round(L / step)); for (let q = 0; q < n; q++) put(a, b, (q + .5) / n, L) }
    else { for (let at = step / 2 - run; at < L; at += step) if (at >= 0) put(a, b, at / L, L); run = (run + L) % step }
  })
  return out
}
/** snow on the ground: the signs wear it too */
export const snowy = (paint: string[] | undefined) => /snow|winter/i.test(paint?.[0] ?? '')
/** the same minefield, drawn freely with the pen */
export const MINEPEN: { l: L; s: L; d: Record<string, any> } = { l: ['Mayın tarlası, kalemle', 'Minefield, with the pen'], s: ['Basılı tut, çevresini kalem gibi çiz', 'Hold and draw its outline like with a pen'], d: { fx: 'mines' } }
