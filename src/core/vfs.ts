/** Read access to the game's files: every .pk3 in Main (later names win), loose files on top. Node only. */
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

interface Entry { pak: string; name: string; off: number; csize: number; size: number; method: number }

export class Vfs {
  main: string
  files = new Map<string, Entry>()
  private fds = new Map<string, number>()
  /** one package alone */
  static of(pk3: string) { const v = Object.create(Vfs.prototype) as Vfs; v.main = path.dirname(pk3); v.files = new Map(); v.fds = new Map(); v.index(pk3); return v }
  /** the packages of the game; `guest` is a map from outside, its files come first */
  constructor(gameDir: string, opt: { stockOnly?: boolean; guest?: string } = {}) {
    this.main = path.join(gameDir, 'Main')
    const paks = fs.readdirSync(this.main).filter(f => /\.pk3$/i.test(f)).sort((a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : 1)
    // localized paks are searched after the normal ones
    const loc = paks.filter(p => /^localized_/i.test(p)), nor = paks.filter(p => !/^localized_/i.test(p))
    for (const p of [...nor, ...loc]) {
      if (opt.stockOnly && !/^(localized_[a-z]+_)?pak[0-9a-z]\.pk3$/i.test(p)) continue
      try { this.index(path.join(this.main, p)) } catch (e) { console.warn('pk3 skipped', p, String(e)) }
    }
    if (opt.guest) this.index(opt.guest)
  }
  /** one more package on top of the others */
  add(p: string) { this.index(p) }
  private index(p: string) {
    const fd = fs.openSync(p, 'r'); this.fds.set(p, fd)
    const len = fs.fstatSync(fd).size, n = Math.min(len, 65557), tail = Buffer.alloc(n)
    fs.readSync(fd, tail, 0, n, len - n)
    const e = tail.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6])); if (e < 0) throw new Error('no zip directory')
    const cs = tail.readUInt32LE(e + 12), co = tail.readUInt32LE(e + 16), cd = Buffer.alloc(cs)
    fs.readSync(fd, cd, 0, cs, co)
    for (let q = 0; q + 46 <= cs && cd.readUInt32LE(q) === 0x02014b50;) {
      const nl = cd.readUInt16LE(q + 28), xl = cd.readUInt16LE(q + 30), cl = cd.readUInt16LE(q + 32)
      const name = cd.toString('latin1', q + 46, q + 46 + nl).replaceAll('\\', '/')
      if (!name.endsWith('/')) this.files.set(name.toLowerCase(), { pak: p, name, off: cd.readUInt32LE(q + 42), csize: cd.readUInt32LE(q + 20), size: cd.readUInt32LE(q + 24), method: cd.readUInt16LE(q + 10) })
      q += 46 + nl + xl + cl
    }
  }
  has(n: string) { return this.files.has(n.toLowerCase()) }
  read(n: string): Buffer | null {
    const e = this.files.get(n.toLowerCase()); if (!e) return null
    const fd = this.fds.get(e.pak)!, h = Buffer.alloc(30)
    fs.readSync(fd, h, 0, 30, e.off)
    const raw = Buffer.alloc(e.csize)
    fs.readSync(fd, raw, 0, e.csize, e.off + 30 + h.readUInt16LE(26) + h.readUInt16LE(28))
    return e.method === 0 ? raw : zlib.inflateRawSync(raw)
  }
  text(n: string) { const b = this.read(n); return b ? b.toString('latin1') : null }
  list(prefix: string, suffix = '') { const o: string[] = []; for (const k of this.files.keys()) if (k.startsWith(prefix) && k.endsWith(suffix)) o.push(k); return o.sort() }
  close() { for (const f of this.fds.values()) fs.closeSync(f); this.fds.clear() }
}

/** Minimal zip writer (deflate) for .pk3 export. */
export function zip(files: { name: string; data: Uint8Array }[]): Buffer {
  const out: Buffer[] = [], dir: Buffer[] = []; let off = 0
  for (const f of files) {
    const nm = Buffer.from(f.name, 'latin1'), c = zlib.deflateRawSync(f.data), crc = zlib.crc32(f.data)
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(8, 8); h.writeUInt16LE(0x21, 12)
    h.writeUInt32LE(crc, 14); h.writeUInt32LE(c.length, 18); h.writeUInt32LE(f.data.length, 22); h.writeUInt16LE(nm.length, 26)
    const d = Buffer.alloc(46); d.writeUInt32LE(0x02014b50, 0); d.writeUInt16LE(20, 4); d.writeUInt16LE(20, 6); d.writeUInt16LE(8, 10); d.writeUInt16LE(0x21, 14)
    d.writeUInt32LE(crc, 16); d.writeUInt32LE(c.length, 20); d.writeUInt32LE(f.data.length, 24); d.writeUInt16LE(nm.length, 28); d.writeUInt32LE(off, 42)
    out.push(h, nm, c); dir.push(d, nm); off += 30 + nm.length + c.length
  }
  const cd = Buffer.concat(dir), e = Buffer.alloc(22)
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16)
  return Buffer.concat([...out, cd, e])
}
