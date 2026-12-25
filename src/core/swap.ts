/** What has to be built again after a change. Walls, light and models need the tools of the game; soldiers, triggers and
 *  every other point are only text inside the finished map and can be exchanged in a second. */
import { createHash } from 'node:crypto'
import { entities, readEnts, writeEnts } from './entlump.ts'
import type { Ent } from './mapfile.ts'
const cls = (e: Ent) => e.k.classname ?? ''
/** the tools work on these: geometry, light, and everything that is lit */
const heavy = (e: Ent, i: number) => i === 0 || /^(worldspawn|light|misc_model|misc_prefab|func_group|corona)/.test(cls(e)), node = (e: Ent) => /^node_/.test(cls(e))
const sha = (t: string[]) => { const h = createHash('sha1'); for (const q of t) h.update(q + '\n'); return h.digest('hex') }
const keys = (e: Ent) => JSON.stringify(e.k)
/** geometry and light; the path points */
export function buildKeys(ents: Ent[], extra: string): { geo: string; nodes: string } {
  return { geo: sha([extra, ...ents.flatMap((e, i) => heavy(e, i) ? [keys(e), ...e.prims.map((p, j) => p.text(j))] : e.prims.length ? [cls(e) + ' ' + (e.k.origin ?? ''), ...e.prims.map((p, j) => p.text(j))] : [])]), nodes: sha(ents.filter(node).map(keys)) }
}
const read = (t: string): Record<string, string> => Object.fromEntries([...t.matchAll(/"([^"]*)"\s+"([^"]*)"/g)].map(m => [m[1], m[2]])), text = (k: Record<string, string>) => '{\n' + Object.entries(k).map(([a, b]) => `"${a}" "${String(b).replace(/["\r\n]/g, ' ')}"\n`).join('') + '}'
/** the finished map with the new points; null when old and new do not fit together. `nodes`: the path points are new as well */
export function swapEnts(bsp: Buffer, ents: Ent[], nodes: boolean): Buffer | null {
  const old = entities(readEnts(bsp)).map(t => ({ t, k: read(t) })), moved = ents.filter((e, i) => e.prims.length && !heavy(e, i)), built = old.filter(e => /^\*\d+$/.test(e.k.model ?? '')); if (!old.length || moved.length !== built.length || old[0].k.classname !== 'worldspawn') return null
  for (const [i, e] of moved.entries()) if (cls(e) !== built[i].k.classname) return null
  const stay = old.filter(e => !built.includes(e) && (/^(worldspawn|light|misc_model|corona)/.test(e.k.classname) || !nodes && /^node_/.test(e.k.classname))).map(e => e.t)
  const body = moved.map((e, i) => text({ ...e.k, ...(built[i].k.origin && !e.k.origin ? { origin: built[i].k.origin } : {}), model: built[i].k.model })), points = ents.filter((e, i) => !e.prims.length && !heavy(e, i) && (nodes || !node(e))).map(e => text(e.k))
  return writeEnts(bsp, [...stay, ...body, ...points].join('\n') + '\n')
}
