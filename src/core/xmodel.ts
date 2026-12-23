/** CoD1 xmodel / xmodelparts / xmodelsurfs (version 14). Layout knowledge: mauserzjeh/cod-asset-importer (GPL-3.0). */
import { Bin } from './bin.ts'

export type V3 = [number, number, number]
export type Q4 = [number, number, number, number] // x y z w
export interface Bone { name: string; parent: number; pos: V3; rot: Q4; wpos: V3; wrot: Q4 }
export interface Lod { name: string; dist: number; skins: string[] }
export interface Surf { pos: Float32Array; nrm: Float32Array; uv: Float32Array; idx: Uint32Array; bone: Uint16Array; weight: Float32Array }
export interface XModel { name: string; mins: V3; maxs: V3; lods: Lod[]; collTris: number; bones: Bone[]; surfs: Surf[] }

export const qmul = (a: Q4, b: Q4): Q4 => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]
export const qrot = (q: Q4, v: V3): V3 => {
  const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0])
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]
}

export function parseXModel(b: Uint8Array): { mins: V3; maxs: V3; lods: Lod[]; collTris: number } {
  const r = new Bin(b); if (r.u16() !== 14) throw new Error('xmodel version')
  const mins: V3 = [r.f32(), r.f32(), r.f32()], maxs: V3 = [r.f32(), r.f32(), r.f32()], lods: Lod[] = []
  for (let i = 0; i < 3; i++) { const dist = r.f32(), name = r.str(); if (name) lods.push({ name, dist, skins: [] }) }
  r.skip(4); const n = r.u32(); let collTris = 0
  for (let i = 0; i < n; i++) { const k = r.u32(); collTris += k; r.skip(k * 48 + 36) }
  for (const l of lods) { const k = r.u16(); for (let i = 0; i < k; i++) l.skins.push(r.str()) }
  return { mins, maxs, lods, collTris }
}

export function parseParts(b: Uint8Array): Bone[] {
  const r = new Bin(b); if (r.u16() !== 14) throw new Error('xmodelparts version')
  const n = r.u16(), roots = r.u16(), out: Bone[] = []
  for (let i = 0; i < roots; i++) out.push({ name: '', parent: -1, pos: [0, 0, 0], rot: [0, 0, 0, 1], wpos: [0, 0, 0], wrot: [0, 0, 0, 1] })
  for (let i = 0; i < n; i++) {
    const parent = r.i8(), pos: V3 = [r.f32(), r.f32(), r.f32()], x = r.i16() / 32768, y = r.i16() / 32768, z = r.i16() / 32768
    out.push({ name: '', parent, pos, rot: [x, y, z, Math.sqrt(Math.max(0, 1 - x * x - y * y - z * z))], wpos: [0, 0, 0], wrot: [0, 0, 0, 1] })
  }
  for (const b of out) {
    b.name = r.str(); r.skip(24)
    const p = out[b.parent]
    if (p) { const v = qrot(p.wrot, b.pos); b.wpos = [p.wpos[0] + v[0], p.wpos[1] + v[1], p.wpos[2] + v[2]]; b.wrot = qmul(p.wrot, b.rot) }
    else { b.wpos = [...b.pos]; b.wrot = [...b.rot] }
  }
  return out
}

export function parseSurfs(b: Uint8Array, bones: Bone[]): Surf[] {
  const r = new Bin(b); if (r.u16() !== 14) throw new Error('xmodelsurfs version')
  const out: Surf[] = [], ns = r.u16()
  for (let s = 0; s < ns; s++) {
    r.skip(1); const nv = r.u16(), nt = r.u16(); r.skip(2)
    let def = r.u16(); const rig = def === 65535; if (rig) { r.skip(4); def = 0 }
    const idx: number[] = [], add = (a: number, b: number, c: number) => { if (a !== b && a !== c && b !== c) idx.push(a, b, c) }
    for (;;) {
      const k = r.u8(), i1 = r.u16(); let i2 = r.u16(), i3 = r.u16(); add(i3, i2, i1)
      for (let i = 3; i < k;) {
        const i4 = i3, i5 = r.u16(); add(i5, i2, i4)
        const v = i + 1; if (v >= k) break
        i2 = i5; i3 = r.u16(); add(i3, i2, i4); i = v + 1
      }
      if (idx.length / 3 >= nt) break
    }
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), uv = new Float32Array(nv * 2)
    const bone = new Uint16Array(nv * 4), weight = new Float32Array(nv * 4), wc = new Uint16Array(nv)
    for (let i = 0; i < nv; i++) {
      let n: V3 = [r.f32(), r.f32(), r.f32()]; uv[i * 2] = r.f32(); uv[i * 2 + 1] = r.f32()
      let bi = def; if (rig) { wc[i] = r.u16(); bi = r.u16() }
      let p: V3 = [r.f32(), r.f32(), r.f32()]; if (wc[i]) r.skip(4)
      const B = bones[bi]; if (B) { const q = qrot(B.wrot, p); p = [q[0] + B.wpos[0], q[1] + B.wpos[1], q[2] + B.wpos[2]]; n = qrot(B.wrot, n) }
      pos.set(p, i * 3); nrm.set(n, i * 3); bone[i * 4] = bi; weight[i * 4] = 1
    }
    for (let i = 0; i < nv; i++) for (let k = 0; k < wc[i]; k++) {
      const bi = r.u16(); r.skip(12); const w = r.f32() / 65535
      weight[i * 4] -= w; if (k < 3) { bone[i * 4 + k + 1] = bi; weight[i * 4 + k + 1] = w }
    }
    out.push({ pos, nrm, uv, idx: Uint32Array.from(idx), bone, weight })
  }
  return out
}

export function loadModel(name: string, read: (n: string) => Uint8Array | null, lod = 0): XModel {
  const n = name.replace(/^xmodel\//i, ''), a = read('xmodel/' + n); if (!a) throw new Error('model not found: ' + n)
  const h = parseXModel(a), l = h.lods[Math.min(lod, h.lods.length - 1)]; if (!l) throw new Error('model without mesh: ' + n)
  // the bone file belongs to the first lod
  const pb = read('xmodelparts/' + l.name) ?? read('xmodelparts/' + h.lods[0].name), bones = pb ? parseParts(pb) : [], sb = read('xmodelsurfs/' + l.name)
  if (!sb) throw new Error('mesh not found: ' + l.name)
  return { name: n, mins: h.mins, maxs: h.maxs, lods: [l], collTris: h.collTris, bones, surfs: parseSurfs(sb, bones) }
}
