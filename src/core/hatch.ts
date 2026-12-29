/** The hatch of a cellar: which way it opens, where its ladder stands, what it does. */
type L = [string, string]
export const LIDKEY = 'h-0-0'
/** the four sides of a hatch, in quarter turns: right, back, left, front */
export const HSIDES: [string, L][] = [['0', ['Sağda', 'Right']], ['1', ['Arkada', 'Back']], ['2', ['Solda', 'Left']], ['3', ['Önde', 'Front']]]
/** where the ladder stands and where the hinges are. The open lid would stand before whoever climbs on the side of the hinges, so the two are never the same */
export function hatchSides(d: Record<string, any>): { lad: number; hin: number } { const lad = Number(d.bodls ?? 0) % 4, hin = Number(d.bodhi ?? (lad + 2)) % 4; return { lad, hin: hin === lad ? (lad + 2) % 4 : hin } }
/** a side that was just chosen stays, the other one gives way */
export function hatchTurn(d: Record<string, any>, c: Record<string, any>): Record<string, any> { if (c.bodls === undefined && c.bodhi === undefined) return c; const n = { ...d, ...c }; if (n.bodls === undefined && n.bodhi === undefined) return c; const lad = Number(n.bodls ?? 0) % 4, hin = Number(n.bodhi ?? lad + 2) % 4; return lad !== hin ? c : c.bodhi !== undefined ? { ...c, bodls: String((hin + 2) % 4) } : { ...c, bodhi: String((lad + 2) % 4) } }
/** what the hatch does: shut and opened with F, open and shut with F, always shut (only the scenario moves it), always open */
export const LIDS: [string, L][] = [['f', ['Kapalı başlasın, F ile açılsın', 'Shut at first, opens with F']], ['up', ['Açık başlasın, F ile kapansın', 'Open at first, shuts with F']], ['shut', ['Hep kapalı dursun (senaryo açar)', 'Stays shut (the scenario opens it)']], ['wide', ['Hep açık dursun', 'Stays open']]]
export const lidState = (d: Record<string, any>): string => d.bodlid || (['locked', 'break'].includes(d.dset?.[LIDKEY]?.kind) ? d.bodup ? 'wide' : 'shut' : d.bodup ? 'up' : 'f')
