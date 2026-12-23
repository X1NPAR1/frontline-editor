/** Little endian reader over a byte array. */
export class Bin {
  v: DataView; p = 0; b: Uint8Array
  constructor(b: Uint8Array) { this.b = b; this.v = new DataView(b.buffer, b.byteOffset, b.byteLength) }
  u8() { return this.v.getUint8(this.p++) }
  i8() { return this.v.getInt8(this.p++) }
  u16() { const r = this.v.getUint16(this.p, true); this.p += 2; return r }
  i16() { const r = this.v.getInt16(this.p, true); this.p += 2; return r }
  u32() { const r = this.v.getUint32(this.p, true); this.p += 4; return r }
  i32() { const r = this.v.getInt32(this.p, true); this.p += 4; return r }
  f32() { const r = this.v.getFloat32(this.p, true); this.p += 4; return r }
  skip(n: number) { this.p += n }
  str() { let s = ''; for (;;) { const c = this.u8(); if (!c) return s; s += String.fromCharCode(c) } }
  get left() { return this.b.length - this.p }
}
export const latin1 = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return s }
