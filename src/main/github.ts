/** Sends a mission to the GitHub account of the user. The key is kept encrypted by Windows and only ever goes to api.github.com. */
import { MARK, blobSha } from '../core/repofiles.ts'
import type { RepoFile } from '../core/repofiles.ts'
export class GhError extends Error { code: string; constructor(code: string, m = '') { super(m || code); this.code = code } }
export interface GhUser { login: string }
export interface Sent { url: string; made: boolean; changed: number; commit: string }
export class GitHub {
  key: string; api: string
  constructor(key: string, api = 'https://api.github.com') { this.key = key; this.api = api }
  async ask<T = any>(method: string, at: string, body?: any, none = false): Promise<T | null> {
    for (let i = 0; ; i++) {
      let r: Response; try { r = await fetch(this.api + at, { method, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + this.key, 'User-Agent': 'frontline-editor', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(120000) }) } catch { if (i < 2 && method === 'GET') continue; throw new GhError('net') }
      if (r.ok) return r.status === 204 ? null : await r.json() as T; if (none && (r.status === 404 || r.status === 409)) return null
      if (r.status >= 500 && i < 2) { await new Promise(q => setTimeout(q, 1500)); continue }
      const m = String((await r.json().catch(() => ({})) as any).message ?? '').slice(0, 200); if (r.status === 401) throw new GhError('login'); if (r.status === 403 || r.status === 404) throw new GhError(/rate limit/i.test(m) ? 'slow' : 'right', m); throw new GhError('answer', `${r.status} ${m}`)
    }
  }
  user() { return this.ask<GhUser>('GET', '/user') as Promise<GhUser> }
  /** one commit with everything that changed; files that somebody else added stay */
  async send(name: string, files: RepoFile[], o: { priv: boolean; msg: string; about: string }, step: (f: number, t: string) => void = () => { }): Promise<Sent> {
    step(.02, 'repo'); const me = (await this.user()).login, R = `/repos/${me}/${name}`; let repo = await this.ask<any>('GET', R, undefined, true), made = false
    if (!repo) { repo = await this.ask('POST', '/user/repos', { name, private: o.priv, description: o.about.slice(0, 300), auto_init: true }); made = true }
    const br = repo.default_branch || 'main'; let ref = await this.ask<any>('GET', `${R}/git/ref/heads/${br}`, undefined, true)
    for (let i = 0; made && !ref && i < 8; i++) { await new Promise(q => setTimeout(q, 700)); ref = await this.ask<any>('GET', `${R}/git/ref/heads/${br}`, undefined, true) }
    if (!ref) { await this.ask('PUT', `${R}/contents/README.md`, { message: 'start', content: Buffer.from('# ' + name + '\n').toString('base64') }); ref = await this.ask<any>('GET', `${R}/git/ref/heads/${br}`) }
    const head = ref.object.sha, tree = (await this.ask<any>('GET', `${R}/git/commits/${head}`))!.tree.sha, have = new Map<string, string>(((await this.ask<any>('GET', `${R}/git/trees/${tree}?recursive=1`, undefined, true))?.tree ?? []).filter((q: any) => q.type === 'blob').map((q: any) => [q.path, q.sha]))
    // another project of the user must never be written over
    const mark = have.get(MARK); if (!made && !mark && [...have.keys()].some(k => !/^(readme(\.md)?|license(\.\w+)?|\.gitignore|\.gitattributes)$/i.test(k))) throw new GhError('taken')
    const now = new Set(files.map(f => f.path)), gone: string[] = []; if (mark) try { const q = await this.ask<any>('GET', `${R}/git/blobs/${mark}`); for (const f of JSON.parse(Buffer.from(q.content, 'base64').toString('utf8')).files) if (typeof f === 'string' && !now.has(f) && have.has(f)) gone.push(f) } catch (e) { if (e instanceof GhError && e.code !== 'answer') throw e }
    const put = files.filter(f => have.get(f.path) !== blobSha(f.data)), all = put.reduce((s, f) => s + f.data.length, 0) || 1; let sum = 0; if (!put.length && !gone.length) return { url: repo.html_url, made, changed: 0, commit: head }
    const T: any[] = gone.map(f => ({ path: f, mode: '100644', type: 'blob', sha: null })); for (const f of put) { step(.05 + .85 * sum / all, f.path); const b = await this.ask<any>('POST', `${R}/git/blobs`, { content: f.data.toString('base64'), encoding: 'base64' }); T.push({ path: f.path, mode: '100644', type: 'blob', sha: b.sha }); sum += f.data.length }
    step(.93, 'commit'); const t = await this.ask<any>('POST', `${R}/git/trees`, { base_tree: tree, tree: T }), c = await this.ask<any>('POST', `${R}/git/commits`, { message: o.msg, tree: t.sha, parents: [head] }); await this.ask('PATCH', `${R}/git/refs/heads/${br}`, { sha: c.sha, force: false }); step(1, '')
    return { url: repo.html_url, made, changed: T.length, commit: c.sha }
  }
}
