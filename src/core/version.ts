/** Which release is newer, and which of its files belongs to this program. Knows nothing of the network, so it can be tested. */
const parts = (v: string) => v.replace(/^v/, '').split('-')[0].split('.').map(n => parseInt(n, 10) || 0)
export function newer(a: string, b: string) { const x = parts(a), y = parts(b); for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0); return false }
export interface Release { v: string; url: string; size: number; sha: string; name: string; page: string }
/** the answer of the release page as a release with an installer; null when there is nothing usable */
export function readRelease(j: any, home = 'https://github.com/X1NPAR1/frontline-editor/'): Release | null {
  if (!j || j.draft || j.prerelease || !/^v?\d+\.\d+\.\d+$/.test(j.tag_name ?? '')) return null; const v = j.tag_name.replace(/^v/, ''), a = (j.assets ?? []).find((q: any) => q.name === `FrontlineEditor-Setup-${v}.exe`), sha = /^sha256:([0-9a-f]{64})$/.exec(a?.digest ?? '')?.[1]
  return a && sha && String(a.browser_download_url).startsWith(home) ? { v, url: a.browser_download_url, size: a.size, sha, name: a.name, page: j.html_url } : null
}
/** installers in a folder that the running version does not need any more: its own, older ones and broken downloads of them */
export const oldSetups = (files: string[], now: string) => files.filter(f => { const m = /^FrontlineEditor-Setup-(\d+\.\d+\.\d+)\.exe(\.part)?$/.exec(f); return !!m && !newer(m[1], now) })
