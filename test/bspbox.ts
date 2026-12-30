/** a tiny map in the format of the game, for tests */
import { Bsp } from '../src/core/bsp.ts'
import type { Obj } from '../src/core/schema.ts'

export type B6 = [number, number, number, number, number, number]
/** a tiny map of boxes in the format of the game: every box is a solid with six drawn sides; `terrain` ones collide by their triangles */
export function world(boxes: { b: B6; sh: string; terrain?: boolean }[], detail = false): Bsp {
  const shs = [...new Set(boxes.map(x => x.sh))], L: number[][] = Array.from({ length: 33 }, () => []), buf = new ArrayBuffer(8), dv = new DataView(buf), u8 = (n: number) => Array.from(new Uint8Array(buf, 0, n)), F = (v: number) => { dv.setFloat32(0, v, true); return u8(4) }, I = (v: number) => { dv.setInt32(0, v, true); return u8(4) }, H = (v: number) => { dv.setUint16(0, v, true); return u8(2) }
  for (const s of shs) { const n = 'textures/' + s; L[0].push(...Array.from({ length: 64 }, (_, i) => n.charCodeAt(i) || 0), ...I(0x40a0), ...I(detail ? 0x8000001 : 1)) }
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; let nb = 0, ns = 0, vn = 0, ix = 0, pn = 0
  for (const { b, sh, terrain } of boxes) {
    const m = shs.indexOf(sh); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], b[k]); hi[k] = Math.max(hi[k], b[k + 3]) }
    const c = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]]), quads = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]
    if (terrain) { L[24].push(...H(m), ...H(1), ...H(8), ...H(6), ...I(L[25].length / 12), ...I(L[26].length / 2)); for (const p of c) L[25].push(...p.flatMap(F)); L[26].push(...[4, 6, 7, 4, 7, 5].flatMap(H)); L[23].push(...I(pn++)) }
    else { L[4].push(...H(6), ...H(m)); for (const v of [b[0], b[3], b[1], b[4], b[2], b[5]]) L[3].push(...F(v), ...I(m)); nb++ }
    L[6].push(...H(m), ...H(65535), ...I(vn), ...H(24), ...H(36), ...I(ix)); ns++
    quads.forEach((q, k) => { for (const i of q) L[7].push(...c[i].flatMap(F), ...F(0), ...F(0), ...F(0), ...F(0), ...F(0), ...F(0), ...F(1), 255, 255, 255, 255); L[8].push(...[0, 1, 2, 0, 2, 3].flatMap(j => H(k * 4 + j))) }); vn += 24; ix += 36
  }
  L[27].push(...lo.flatMap(F), ...hi.flatMap(F), ...[0, ns, 0, pn, 0, nb].flatMap(I)); L[28].push(...I(8), ...I(1), 1, 2, 4, 8, 16, 32, 64, 128); L[29].push(...Buffer.from('{\n"classname" "worldspawn"\n}\n\0'))
  let at = 8 + 33 * 8; const out = Buffer.alloc(at + L.reduce((s, l) => s + l.length + 4, 0)); out.write('IBSP', 0, 'latin1'); out.writeInt32LE(59, 4); L.forEach((l, i) => { at = (at + 3) & ~3; out.writeInt32LE(l.length, 8 + i * 8); out.writeInt32LE(at, 12 + i * 8); out.set(l, at); at += l.length }); return new Bsp(new Uint8Array(out))
}
export const GRASS = 'normandy/ground/grass@a', BRICK = 'normandy/walls/brick@b', ROOF = 'normandy/roofs/wood@c'
export const obj = (b: B6, o: Partial<Obj> = {}, d = {}): Obj => { const c: [number, number, number] = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[2]]; return { id: 'c1', t: 'cut', name: '', p: [...c], yaw: 0, d: { c, sw: b[3] - b[0], sl: b[4] - b[1], sh: b[5] - b[2], ...d }, ...o } as Obj }
export const drawn = (b: Bsp, m: number) => { let n = 0; for (let s = b.models[m].fs; s < b.models[m].fs + b.models[m].ns; s++) n += b.tris(s).length; return n }
