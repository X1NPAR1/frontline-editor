import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { blobSha } from '../src/core/repofiles.ts'
import { repoSlug } from '../src/core/slug.ts'
import { GitHub } from '../src/main/github.ts'
/** pretends to be GitHub: enough of it to see what a commit holds */
const blobs = new Map<string, Buffer>(); let repo: any = null, head = '', trees = new Map<string, Map<string, string>>(), commits = new Map<string, any>(), n = 0, log: string[] = []
const s = http.createServer((q, r) => { let b = ''; q.on('data', d => b += d); q.on('end', () => { const j = b ? JSON.parse(b) : {}, u = q.url!, ok = (o: any, c = 200) => { r.writeHead(c, { 'content-type': 'application/json' }); r.end(JSON.stringify(o)) }; log.push(q.method + ' ' + u)
  if (q.headers.authorization !== 'Bearer ' + 'x'.repeat(20)) return ok({ message: 'Bad credentials' }, 401)
  if (u === '/user') return ok({ login: 'deneme' }); if (u === '/user/repos') { repo = { name: j.name, private: j.private, default_branch: 'main', html_url: 'https://example.invalid/' + j.name }; const k = 'r'; const d = Buffer.from('# x'); blobs.set(blobSha(d), d); trees.set('t0', new Map([['README.md', blobSha(d)]])); commits.set('c0', { tree: 't0' }); head = 'c0'; return ok(repo, 201) }
  const m = u.match(/^\/repos\/deneme\/([^/]+)(\/.*)?$/)!; if (!repo || m[1] !== repo.name) return ok({ message: 'Not Found' }, 404); const a = m[2] ?? ''
  if (!a) return ok(repo); if (a === '/git/ref/heads/main') return ok({ object: { sha: head } }); if (q.method === 'GET' && a.startsWith('/git/commits/')) return ok({ tree: { sha: commits.get(a.slice(13)).tree } })
  if (q.method === 'GET' && a.startsWith('/git/trees/')) return ok({ tree: [...trees.get(a.slice(11).split('?')[0])!].map(([path, sha]) => ({ path, sha, type: 'blob' })) }); if (q.method === 'GET' && a.startsWith('/git/blobs/')) return ok({ content: blobs.get(a.slice(11))!.toString('base64') })
  if (a === '/git/blobs') { const d = Buffer.from(j.content, 'base64'), h = blobSha(d); blobs.set(h, d); return ok({ sha: h }, 201) }
  if (a === '/git/trees') { const t = new Map(trees.get(j.base_tree)!); for (const e of j.tree) e.sha ? t.set(e.path, e.sha) : t.delete(e.path); const k = 't' + ++n; trees.set(k, t); return ok({ sha: k }, 201) }
  if (a === '/git/commits') { const k = 'c' + ++n; commits.set(k, { tree: j.tree, parents: j.parents }); return ok({ sha: k }, 201) } if (q.method === 'PATCH') { if (commits.get(j.sha).parents[0] !== head) return ok({ message: 'not fast forward' }, 422); head = j.sha; return ok({}) } ok({ message: '?' }, 500) }) })
await new Promise<void>(r => s.listen(0, '127.0.0.1', r)); const api = 'http://127.0.0.1:' + (s.address() as any).port, key = 'x'.padEnd(20, 'x'), G = new GitHub(key, api), o = { priv: true, msg: 'm', about: 'a' }
after(() => s.close())
const now = () => trees.get(commits.get(head).tree)!, F = (o: Record<string, string>) => { const l = Object.entries(o).map(([path, d]) => ({ path, data: Buffer.from(d) })); return [...l, { path: 'frontline.json', data: Buffer.from(JSON.stringify({ files: l.map(q => q.path) })) }] }
test('sends everything once, then only what changed, and takes old files away', async () => {
  const f = F({ 'maps/a.map': 'harita', 'maps/a.gsc': 'betik', 'derleme.bat': 'x' }), r = await G.send('gorev', f, o); assert.ok(r.made); assert.equal(repo.private, true); assert.equal(now().get('maps/a.map'), blobSha(f[0].data))
  assert.equal((await G.send('gorev', f, o)).changed, 0); now().set('benim.txt', 'zz'); const g = F({ 'maps/a.map': 'yeni', 'derleme.bat': 'x' }), n = blobs.size; await G.send('gorev', g, o); assert.equal(blobs.size, n + 2); assert.ok(!now().has('maps/a.gsc')); assert.ok(now().has('benim.txt')); assert.equal(now().get('maps/a.map'), blobSha(Buffer.from('yeni')))
})
test('another repository of the user is never written over', async () => { now().delete('frontline.json'); const h = head; await assert.rejects(G.send('gorev', F({ a: 'b' }), o), (e: any) => e.code === 'taken'); assert.equal(head, h) })
test('a wrong key and a missing connection say so, without the key', async () => { await assert.rejects(new GitHub('gizli', api).user(), (e: any) => e.code === 'login' && !e.message.includes('gizli')); await assert.rejects(new GitHub(key, 'http://127.0.0.1:1').user(), (e: any) => e.code === 'net') })
test('names become names GitHub takes', () => { assert.equal(repoSlug('Kuşatma: Son Gün!'), 'Kusatma-Son-Gun'); assert.equal(repoSlug('  '), 'cod-map') })
