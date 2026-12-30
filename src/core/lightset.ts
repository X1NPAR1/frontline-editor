/** What another light on a ready map means: the settings, and the entities of the map with them. */
/** what the user changed: strengths are times the original, a direction and colours are new ones */
export interface Relit { sun?: number; suncolor?: string; sunyaw?: number; sunpitch?: number; amb?: number; ambcolor?: string; lamps?: number; bright?: number }
const KEYS = ['sun', 'suncolor', 'sunyaw', 'sunpitch', 'amb', 'ambcolor', 'lamps', 'bright'] as const, TIMES = new Set(['sun', 'amb', 'lamps', 'bright'])
/** only what is really different; null: the original light */
export function relitOf(r: unknown): Relit | null {
  const o: any = {}; if (r && typeof r === 'object') for (const k of KEYS) { const v = (r as any)[k]; if (/color/.test(k) ? /^#[0-9a-f]{6}$/i.test(v) : typeof v === 'number' && Number.isFinite(v) && !(TIMES.has(k) && v === 1)) o[k] = TIMES.has(k) ? Math.max(0, Math.min(5, v)) : v } return Object.keys(o).length ? o : null
}
export type K = Record<string, string>
export const num = (s?: string) => (s ?? '').trim().split(/\s+/).map(Number), N = (v: number) => String(Math.round(v * 1000) / 1000), rgb = (h: string) => [1, 3, 5].map(i => N(parseInt(h.slice(i, i + 2), 16) / 255)).join(' ')
/** a colour of a map file is written from 0 to 1 or from 0 to 255 */
const hexOf = (s?: string): string => { const c = num(s); if (c.length !== 3 || c.some(v => !Number.isFinite(v))) return '#ffffff'; const m = Math.max(...c) > 1.001 ? 1 : 255; return '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v * m))).toString(16).padStart(2, '0')).join('') }
/** direction and colours the map has itself, for the settings to begin with */
export function lightOf(w: K): { sunyaw: number; sunpitch: number; suncolor: string; ambcolor: string } { const [a, b] = num(w.sundirection), p = ((-(a || 0) % 360) + 360) % 360; return { sunyaw: Math.round((((b || 0) % 360) + 360) % 360), sunpitch: Math.round(p > 180 ? p - 360 : p), suncolor: hexOf(w.suncolor), ambcolor: hexOf(w.sundiffusecolor ?? w._color) } }
/** the entities of the map with the wanted light */
export function relitEnts(E: K[], r: Relit | null): K[] {
  if (!r) return E; const b = r.bright ?? 1, times = (o: K, k: string, f: number) => { if (f !== 1 && o[k] !== undefined && Number.isFinite(+o[k])) o[k] = N(+o[k] * f) }
  return E.map((e, i) => {
    if (!i) { const w = { ...e }, [p, y, z] = num(e.sundirection ?? '-45 0 0'); w.sunlight ??= '1'; times(w, 'sunlight', (r.sun ?? 1) * b); for (const k of ['ambient', 'minlight']) times(w, k, (r.amb ?? 1) * b)
      if (r.sunyaw !== undefined || r.sunpitch !== undefined) w.sundirection = `${N(r.sunpitch !== undefined ? -r.sunpitch : p)} ${N(r.sunyaw ?? y)} ${N(z || 0)}`; if (r.suncolor) w.suncolor = rgb(r.suncolor); if (r.ambcolor) { w._color = w.sundiffusecolor = rgb(r.ambcolor); if (w.minlightcolor) w.minlightcolor = w._color } return w }
    if (e.classname !== 'light' || (r.lamps ?? 1) * b === 1) return e; const l = { ...e }; l.light ??= '300'; times(l, 'light', (r.lamps ?? 1) * b); return l
  })
}
