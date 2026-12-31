/** A helper with artificial intelligence works on the open map: every request comes in here, goes through the same functions as the mouse, and is one step to undo. Its rules stand in core/aitools.ts, the connection in main/mcp.ts. */
import { useEffect, useState } from 'react'
import { AiError, brief, clash, runAi } from '../core/aitools.ts'
import type { AiCtx } from '../core/aitools.ts'
import type { Issue } from '../core/check.ts'
import { quiet } from './assets3d.ts'
import { Choice, Modal } from './fields.tsx'
import { Icon } from './icons.tsx'
import type { Scene } from './scene.ts'
import { call, dropEv, edit, get, remove, set, toast, undo, useS, useT } from './store.ts'
import type { Project } from '../core/schema.ts'
const scene = () => { const s = (window as any).feScene as Scene | undefined; return s && !s.stop && s.g ? s : null }, wait = (ms: number) => new Promise(r => setTimeout(r, ms))
/** the map as the helper left it: only that can be taken back by it */
let mine: Project[] = []
const ctx = (s: Scene): AiCtx => { const p = get().p, pl = p.objs.find(o => o.t === 'player'); return { p, ix: get().ix!, lang: get().settings?.lang === 'en' ? 1 : 0, half: s.g.half, foot: o => { if (!s.live.has(o.id)) return null; try { const e = s.ext(o); return e.every(Number.isFinite) ? e : null } catch { return null } }, ground: (x, y, near) => { s.g.from(near ?? pl?.p[2] ?? 0); return s.g.at(x, y) } } }
async function ready(): Promise<Scene> {
  const s = get(); if (!s.settings?.done || !s.ix) throw new AiError('The program is not set up yet. Ask the user to finish the first steps.')
  if (s.modal === 'start') throw new AiError('No map is open yet. Ask the user to open one or to start a new one.')
  if (s.view !== 'map' || s.shop) set({ view: 'map', shop: '' })
  for (let i = 0; i < 100; i++) { const q = scene(); if (q && !q.drag && !q.walk) return q; if (q?.walk) throw new AiError('The user is walking through the map. Ask them to leave the walk with Esc.'); await wait(100) }
  throw new AiError('The map is busy. Try again in a moment.')
}
async function work(name: string, args: any): Promise<{ text?: string; image?: string; error?: string }> {
  const s = await ready(), json = (o: any) => ({ text: JSON.stringify(o) }), t = (l: string[]) => l[get().settings?.lang === 'en' ? 1 : 0]
  if (name === 'undo_last') { if (!mine.length || get().p !== mine.at(-1)) throw new AiError(mine.length ? 'The user changed the map since then. Only they can undo now.' : 'There is nothing of yours to undo.'); mine.pop(); undo(); toast('Yapay zekâ son işini geri aldı.', 'The AI took back its last step.'); return json({ undone: true }) }
  if (name === 'check_map') { const l: Issue[] = await call('check', get().p); set({ issues: l }); return json({ errors: l.filter(i => i.lv === 'error').length, list: l.slice(0, 80).map(i => ({ level: i.lv, says: t(i.m), ...(i.obj ? { object: i.obj } : {}), ...(i.ev ? { event: i.ev } : {}) })) }) }
  if (name === 'take_picture') { const n = (k: string, d: number) => { const v = args?.[k]; if (v === undefined) return d; if (typeof v !== 'number' || !Number.isFinite(v)) throw new AiError(`"${k}" must be a number.`); return v }; if (args?.x === undefined || args?.y === undefined) throw new AiError('take_picture needs "x" and "y".'); await quiet(); await wait(120); const x = n('x', 0), y = n('y', 0); return { image: s.snapshot(x, y, n('z', ctx(s).ground(x, y) + 40), Math.max(60, Math.min(20000, n('distance', 900))), n('from', 270), Math.max(2, Math.min(90, n('down', 40)))), text: `North is ${Math.abs(((n('from', 270) - 270) % 360 + 540) % 360 - 180) < 45 ? 'at the top' : 'not at the top'}. The eye stands on the side of ${n('from', 270)} degrees.` } }
  const c = ctx(s), r = runAi(name, args ?? {}, c), was = get().p
  if (r.p) edit(() => r.p!); if (r.drop?.length) remove(r.drop); if (r.dropEv) dropEv(r.dropEv)
  if (get().p !== was) {
    mine = [...mine.slice(-50), get().p]; if (r.ids?.length) set({ sel: r.ids.filter(i => get().p.objs.some(o => o.id === i)).slice(0, 200) }); if (r.say) toast('Yapay zekâ: ' + r.say[0], 'AI: ' + r.say[1])
    // sizes are known as soon as the models are there: then it is told what stands in what
    const k = r.out.placed ? 'placed' : r.out.changed ? 'changed' : ''; if (k) { await quiet(); await wait(60); const n = { ...ctx(s) }; r.out[k] = (r.ids ?? []).map(i => n.p.objs.find(o => o.id === i)).filter(o => !!o).map(o => { const l = clash(o, n.p.objs, n); return { ...brief(o, n), ...(l.length ? { overlaps: l } : {}) } }) }
  }
  return json(r.out)
}
export function startAi() { return window.fe.on('ai', async (d: any) => { let r; try { r = await work(d.name, d.args) } catch (e: any) { r = { error: e instanceof AiError ? e.message : 'The editor could not do this: ' + String(e?.message ?? e).slice(0, 300) } } call('aiDone', d.n, r) }) }
/** settings: may it connect, and what has to be pasted where */
export function AiSet() {
  const t = useT(), on = useS(s => !!s.settings?.ai), [i, si] = useState<any>(null)
  useEffect(() => { let live = true; call('aiInfo').then(r => { if (live) si(r) }); const u = window.fe.on('aiSeen', (n: number) => si((q: any) => q && { ...q, last: n })); return () => { live = false; u() } }, [])
  const flip = async (v: boolean) => { const r = await call('aiSet', v); si(r); set({ settings: await call('settings') }) }
  return <section className="aiset"><Choice f={{ l: ['Yapay zekâ', 'Artificial intelligence'], w: [['Bağlanabilsin', 'May connect'], ['Bağlanamasın', 'May not connect']] }} v={on} on={flip} />
    {!on && <p className="tip">{t(['Bağlanırsa “bahçeye kuyu koy” yazman yeter; açık haritada senin yerine yapar. Kendi Claude programını kullanırsın.', 'Once connected you just write “put a well in the garden” and it does so on the open map. You use your own Claude program.'])}</p>}
    {on && i?.error && <p className="note">{t(['Bağlantı açılamadı. Programı kapatıp yeniden aç.', 'The connection could not be opened. Close the program and open it again.'])}</p>}
    {on && i?.on && <button className="btn" onClick={() => set({ modal: 'ai' })}><Icon n="help" s={16} />{t(['Nasıl bağlanır?', 'How to connect'])}</button>}</section>
}
export function AiHow() {
  const t = useT(), on = useS(s => !!s.settings?.ai), [i, si] = useState<any>(null), [k, sk] = useState<'desktop' | 'code'>('desktop'); useEffect(() => { let live = true; call('aiInfo').then(r => { if (live) si(r) }); const u = window.fe.on('aiSeen', (n: number) => si((q: any) => q && { ...q, last: n })); return () => { live = false; u() } }, [])
  const copy = async (s: string) => { try { await navigator.clipboard.writeText(s); toast('Kopyalandı', 'Copied') } catch { toast('Kopyalanamadı. Yazıyı fareyle seçip kopyala.', 'Could not copy. Select the text with the mouse.', true) } }, close = () => set({ modal: 'settings' })
  return <Modal title={t(['Yapay zekâyı bağla', 'Connect an AI'])} onClose={close} foot={<button className="btn go" onClick={close}>{t(['Tamam', 'OK'])}</button>}><div className="aihow">
    {!on && <Choice f={{ l: ['Yapay zekâ', 'Artificial intelligence'], w: [['Bağlanabilsin', 'May connect'], ['Bağlanamasın', 'May not connect']] }} v={on} on={async v => { si(await call('aiSet', v)); set({ settings: await call('settings') }) }} />}{!on && <p className="tip">{t(['Önce “Bağlanabilsin” seç, sonra aşağıdaki yazıyı kopyala.', 'Choose “May connect” first, then copy the text below.'])}</p>}
    <div className="seg" role="group" aria-label={t(['Hangi program', 'Which program'])}><button className={k === 'desktop' ? 'on' : ''} onClick={() => sk('desktop')}>Claude Desktop</button><button className={k === 'code' ? 'on' : ''} onClick={() => sk('code')}>Claude Code</button></div>
    {k === 'desktop' ? <ol><li>{t(['Claude programında Ayarlar’ı aç, “Geliştirici” sayfasına gel, “Yapılandırmayı düzenle”ye bas.', 'In the Claude program open Settings, go to “Developer” and press “Edit Config”.'])}</li><li>{t(['Açılan dosyaya aşağıdaki yazıyı yapıştır, kaydet. Dosyada başka bağlantıların varsa yalnız “frontline” bölümünü ekle.', 'Paste the text below into the file and save it. If other connections stand there, add the “frontline” part only.'])}</li><li>{t(['Claude programını tamamen kapatıp yeniden aç.', 'Close the Claude program completely and open it again.'])}</li></ol> : <ol><li>{t(['Claude Code’un açıldığı siyah pencereye aşağıdaki satırı yapıştır, Enter’a bas.', 'Paste the line below into the window where you start Claude Code and press Enter.'])}</li><li>{t(['Claude Code’u yeniden başlat.', 'Start Claude Code again.'])}</li></ol>}
    <pre className="aicode" tabIndex={0}>{i ? k === 'desktop' ? i.desktop : i.code : ''}</pre><div className="btns"><button className="btn go" disabled={!i?.on} onClick={() => copy(k === 'desktop' ? i.desktop : i.code)}><Icon n="copy" s={16} />{t(['Kopyala', 'Copy'])}</button></div>
    <p>{t(['Sonra haritan açıkken Claude’a yaz: “Haritama bak, bahçeye kuyu koy.”', 'Then, with your map open, write to Claude: “Look at my map and put a well in the garden.”'])}</p>
    <p className="tip">{i?.last ? t(['Bağlandı, çalışıyor.', 'Connected and working.']) : t(['Henüz bağlanan olmadı.', 'Nobody has connected yet.'])}</p>
    <p className="tip">{t(['Her yaptığını Geri al ile silebilirsin. Dosya silemez, kaydedemez, GitHub’a gönderemez, oyunu başlatamaz. Yalnız bu bilgisayardaki programlar ve yalnız gizli anahtarla bağlanabilir. Bu yazıyı kimseyle paylaşma.', 'You can undo everything it does. It cannot delete files, save, send to GitHub or start the game. Only programs on this computer can connect, and only with the secret key. Do not share this text.'])}</p>
    <button className="btn s" onClick={async () => { si(await call('aiNewKey')); toast('Yeni anahtar hazır. Eskisi artık çalışmaz; Claude Code kullanıyorsan satırı yeniden yapıştır.', 'The new key is ready. The old one no longer works; with Claude Code paste the line again.') }}>{t(['Anahtarı değiştir', 'Change the key'])}</button>
  </div></Modal>
}
