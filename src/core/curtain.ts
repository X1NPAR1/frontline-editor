/** Curtains on the inside of a window. The colours are made on the user's computer out of the pictures of his own game. */
import { box, planeOf, Xf } from './mapfile.ts'
import type { Brush } from './mapfile.ts'
import type { L } from './schema.ts'
import type { WinSet, WinSpot } from './windows.ts'
const LINEN = 'normandy/windows/cloth_blend@curtains2', VELVET = 'curtain'
const C = (id: string, tr: string, en: string, rgb: number[], from = LINEN, mat = 'cloth_blend') => ({ id, l: [tr, en] as L, sh: `fe/${mat}@cur_${id}`, from, rgb })
export const CURTAINS: { id: string; l: L; sh: string; /** the picture of the game it is made of */ from?: string; rgb?: number[] }[] = [
  { id: 'linen', l: ['Eski keten', 'Old linen'], sh: LINEN }, { id: 'lace', l: ['Beyaz tül', 'White net'], sh: 'austria/transparents/cloth_blend@austriaintwindow' }, C('velvet', 'Kırmızı kadife (şato)', 'Red velvet (château)', [1, 1, 1], VELVET, 'cloth'),
  C('white', 'Beyaz keten', 'White linen', [1.25, 1.2, 1.35]), C('red', 'Kırmızı keten', 'Red linen', [.85, .2, .2]), C('brown', 'Kahverengi keten', 'Brown linen', [.62, .42, .3]), C('green', 'Yeşil keten', 'Green linen', [.38, .55, .36]), C('blue', 'Mavi keten', 'Blue linen', [.38, .48, .85]), C('dark', 'Karartma perdesi', 'Blackout curtain', [.2, .2, .24]),
  C('wine', 'Bordo kadife', 'Wine velvet', [.5, .6, .8], VELVET, 'cloth')]
export const CURHOW: [string, L][] = [['', ['Kenarda', 'Drawn back']], ['half', ['Yarı açık', 'Half open']], ['shut', ['Kapalı', 'Closed']]]
export const madeOf = (sh: string) => CURTAINS.find(q => q.from && q.sh === sh.toLowerCase().replace(/^textures\//, ''))
/** two lengths of cloth on a rod, clear of the wall and its trim: a corner inside the wood would stay black */
export function curtain(q: WinSpot, s: WinSet): Brush[] {
  const c = CURTAINS.find(x => x.id === s.cur); if (!c || !q.hole || q.door) return []
  const X = new Xf(q.yaw - 90, q.p), w = q.w / 2 + 5, y = -q.hole, one = s.curm === 'shut' ? w - .1 : s.curm === 'half' ? w * .62 : Math.min(16, w * .42), R: Brush[] = []
  for (const e of [-1, 1]) { const b = box(e < 0 ? -w : w - one, y - 5.4, Math.min(2, q.h * .05), e < 0 ? -w + one : w, y - 4.6, q.h + 4.4, c.sh); b.fit = [one, q.h]; for (const f of b.faces) { const [n] = planeOf(f.p); if (Math.abs(n[1]) < .5) f.sh = 'common/caulk'; else f.half = -n[1] * e > 0 ? 1 : 0 } R.push(b.moved(X)) }
  R.push(box(-w - 4, y - 5.9, q.h + 4.5, w + 4, y - 3.9, q.h + 6.5, 'normandy/trim/wood@trim_beam1').moved(X)); return R
}
