/** The light tool can hold about one megabyte of entity text. Large woods go past that, so it only gets what it lights; the rest is put back afterwards. */
import fs from 'node:fs'
const AT = 8 + 29 * 8
export const entities = (t: string): string[] => t.match(/\{[^{}]*\}/g) ?? []
export function readEnts(b: Buffer): string { const n = b.readInt32LE(AT), o = b.readInt32LE(AT + 4); return b.subarray(o, o + n).toString('latin1').replace(/\0+$/, '') }
/** the new text goes to the end of the file when it is longer than the old one */
export function writeEnts(b: Buffer, t: string): Buffer {
  const n = b.readInt32LE(AT), o = b.readInt32LE(AT + 4), d = Buffer.from(t + '\0', 'latin1'), pad = (4 - b.length % 4) % 4, r = d.length <= n ? Buffer.from(b) : Buffer.concat([b, Buffer.alloc(pad), d]); if (d.length <= n) { d.copy(r, o); r.fill(0, o + d.length, o + n) } else r.writeInt32LE(b.length + pad, AT + 4); r.writeInt32LE(d.length, AT); return r
}
/** points nobody lights: path nodes, soldiers, script places */
const DARK = /"classname"\s+"(node_|actor_|info_vehicle_node|info_player|script_origin|script_struct|mp_)/i
export const dark = (e: string) => DARK.test(e)
/** puts the lit entities back between the others, in the old order; nothing when they do not fit together */
export function mergeEnts(old: string[], lit: string[]): string[] | null { let i = 0; const cls = (e: string) => e.match(/"classname"\s+"([^"]*)"/i)?.[1], o: string[] = []; for (const e of old) { if (dark(e)) { o.push(e); continue } const q = lit[i++]; if (!q || cls(q) !== cls(e)) return null; o.push(q) } return i === lit.length ? o : null }
/** runs the light tool with the short list */
export async function litShort<T>(file: string, light: () => Promise<T>): Promise<T> {
  const b = fs.readFileSync(file), old = entities(readEnts(b)); if (!old.some(dark)) return light()
  fs.writeFileSync(file, writeEnts(b, old.filter(e => !dark(e)).join('\n') + '\n')); const r = await light(), c = fs.readFileSync(file), m = mergeEnts(old, entities(readEnts(c)))
  if (m) { fs.writeFileSync(file, writeEnts(c, m.join('\n') + '\n')); return r }
  fs.writeFileSync(file, b); return light()
}
