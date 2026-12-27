/** The texts of the game (objectives, subtitles) are in tables of their own. A mission changes a text without touching the table of the game: a changed copy travels with the mission. */
export interface TextFs { list(dir: string, end: string): string[]; text(n: string): string | null | undefined }
export interface GameText { /** language folder */ lang: string; all: Record<string, string> }
const LANGS = ['english', 'german', 'french', 'italian', 'spanish'], leaf = (n: string) => n.split('/').pop()!.replace(/\.str$/i, '')
/** every text of the installed language by its full name, like SUBTITLE_FOLEY_1 */
export function gameTexts(fs: TextFs): GameText {
  const F = fs.list('localizedstrings/', '.str').map(n => n.toLowerCase()), lang = LANGS.find(l => F.some(n => n.startsWith(`localizedstrings/${l}/`))) ?? 'english', all: Record<string, string> = {}
  for (const n of F) { if (!n.startsWith(`localizedstrings/${lang}/`) || leaf(n).startsWith('fe')) continue; let r = ''; for (const l of (fs.text(n) ?? '').split(/\r?\n/)) { const a = /^\s*REFERENCE\s+(\S+)/.exec(l); if (a) { r = a[1]; continue } const b = /^\s*LANG_\w+\s+"(.*)"\s*$/.exec(l); if (r && b) { all[(leaf(n) + '_' + r).toUpperCase()] = b[1]; r = '' } } }
  return { lang, all }
}
/** what the game can show: no quotes, no line breaks */
export const cleanText = (s: string) => s.replace(/[\\"]/g, "'").replace(/\s*\r?\n\s*/g, ' ').trim()
/** the table with one text changed; the same table when the name is not in it */
export function setText(table: string, ref: string, v: string): string {
  const L = table.split('\n'); for (let i = 0; i < L.length; i++) { const a = /^\s*REFERENCE\s+(\S+)/.exec(L[i]); if (a?.[1].toUpperCase() !== ref.toUpperCase()) continue; for (let j = i + 1; j < L.length && !/^\s*REFERENCE\s/.test(L[j]); j++) { const m = /^(\s*LANG_\w+\s+)".*"(\s*)$/.exec(L[j]); if (m) { L[j] = `${m[1]}"${cleanText(v)}"${m[2]}`; return L.join('\n') } } }
  return table
}
/** the changed tables that belong to a mission */
export function textFiles(fs: TextFs, change: Record<string, string>): { files: { name: string; text: string }[]; lost: string[] } {
  const F = fs.list('localizedstrings/', '.str').map(n => n.toLowerCase()), out = new Map<string, string>(), lost: string[] = []
  for (const [k, v] of Object.entries(change)) { let hit = false; for (const n of F) { const pre = leaf(n).toUpperCase() + '_'; if (leaf(n).startsWith('fe') || !k.toUpperCase().startsWith(pre)) continue; const t = out.get(n) ?? fs.text(n) ?? '', q = setText(t, k.slice(pre.length), v); if (q !== t) out.set(n, q); if (q !== t || new RegExp(`^\\s*REFERENCE\\s+${k.slice(pre.length).replace(/\W/g, '\\$&')}\\s*$`, 'im').test(t)) hit = true } if (!hit) lost.push(k) }
  return { files: [...out].map(([name, text]) => ({ name, text })), lost }
}
