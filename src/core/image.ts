/** Decoders for the game's textures: DDS (DXT1/3/5, raw) and TGA. JPG is left to the browser. */
export interface Img { w: number; h: number; data: Uint8ClampedArray; alpha: boolean }

export function decodeDDS(b: Uint8Array): Img {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength)
  if (v.getUint32(0, true) !== 0x20534444) throw new Error('not a dds')
  const h = v.getUint32(12, true), w = v.getUint32(16, true), fl = v.getUint32(80, true), cc = v.getUint32(84, true)
  const out = new Uint8ClampedArray(w * h * 4); let p = 128, alpha = false
  if (fl & 4) {
    const t = cc === 0x31545844 ? 1 : cc === 0x33545844 ? 3 : cc === 0x35545844 ? 5 : 0; if (!t) throw new Error('dds format')
    const c = new Uint8Array(16), a = new Uint8Array(16)
    for (let by = 0; by < h; by += 4) for (let bx = 0; bx < w; bx += 4) {
      a.fill(255)
      if (t === 3) { for (let i = 0; i < 8; i++) { a[i * 2] = (b[p + i] & 15) * 17; a[i * 2 + 1] = (b[p + i] >> 4) * 17 } p += 8 }
      else if (t === 5) {
        const a0 = b[p], a1 = b[p + 1], al = [a0, a1]; if (a0 > a1) for (let i = 1; i < 7; i++) al.push(((7 - i) * a0 + i * a1) / 7); else { for (let i = 1; i < 5; i++) al.push(((5 - i) * a0 + i * a1) / 5); al.push(0, 255) }
        for (let g = 0; g < 2; g++) { let m = b[p + 2 + g * 3] | b[p + 3 + g * 3] << 8 | b[p + 4 + g * 3] << 16; for (let i = 0; i < 8; i++) { a[g * 8 + i] = al[m & 7]; m >>= 3 } } p += 8
      }
      const c0 = v.getUint16(p, true), c1 = v.getUint16(p + 2, true); let m = v.getUint32(p + 4, true); p += 8
      const ex = (q: number, o: number) => { c[o] = (q >> 11) * 255 / 31; c[o + 1] = (q >> 5 & 63) * 255 / 63; c[o + 2] = (q & 31) * 255 / 31; c[o + 3] = 255 }; ex(c0, 0); ex(c1, 4)
      const four = t > 1 || c0 > c1
      for (let i = 0; i < 3; i++) { c[8 + i] = four ? (2 * c[i] + c[4 + i]) / 3 : (c[i] + c[4 + i]) / 2; c[12 + i] = four ? (c[i] + 2 * c[4 + i]) / 3 : 0 } c[11] = 255; c[15] = four ? 255 : 0
      for (let i = 0; i < 16; i++, m >>>= 2) {
        const x = bx + (i & 3), y = by + (i >> 2); if (x >= w || y >= h) continue
        const o = (y * w + x) * 4, k = (m & 3) * 4; out[o] = c[k]; out[o + 1] = c[k + 1]; out[o + 2] = c[k + 2]
        const al = t === 1 ? c[k + 3] : a[i]; out[o + 3] = al; if (al < 250) alpha = true
      }
    }
  } else {
    const n = v.getUint32(88, true) / 8, mk = [92, 96, 100, 104].map(o => v.getUint32(o, true))
    const ch = mk.map(m => { let s = 0; if (!m) return null; while (!(m >>> s & 1)) s++; return { m, s, k: 255 / (m >>> s) } })
    for (let i = 0; i < w * h; i++, p += n) {
      let q = 0; for (let j = 0; j < n; j++) q |= b[p + j] << (8 * j); q >>>= 0
      for (let j = 0; j < 3; j++) { const c = ch[j] ?? ch[0]; out[i * 4 + j] = c ? ((q & c.m) >>> c.s) * c.k : 0 }
      out[i * 4 + 3] = ch[3] && fl & 1 ? ((q & ch[3].m) >>> ch[3].s) * ch[3].k : 255; if (out[i * 4 + 3] < 250) alpha = true
    }
  }
  return { w, h, data: out, alpha }
}

export function decodeTGA(b: Uint8Array): Img {
  const ty = b[2], w = b[12] | b[13] << 8, h = b[14] | b[15] << 8, n = b[16] / 8, top = !!(b[17] & 32), out = new Uint8ClampedArray(w * h * 4)
  let p = 18 + b[0] + (b[1] ? (b[5] | b[6] << 8) * Math.ceil(b[7] / 8) : 0), alpha = false, rep = 0, raw = 0
  for (let i = 0; i < w * h; i++) {
    if (ty >= 9) { if (!rep && !raw) { const k = b[p++]; if (k & 128) rep = (k & 127) + 1; else raw = k + 1 } else if (rep) p -= n }
    const y = Math.floor(i / w), o = ((top ? y : h - 1 - y) * w + i % w) * 4
    if (n === 1) { out[o] = out[o + 1] = out[o + 2] = b[p]; out[o + 3] = 255 }
    else { out[o] = b[p + 2]; out[o + 1] = b[p + 1]; out[o + 2] = b[p]; out[o + 3] = n === 4 ? b[p + 3] : 255 }
    if (out[o + 3] < 250) alpha = true
    p += n; if (rep) rep--; else if (raw) raw--
  }
  return { w, h, data: out, alpha }
}
