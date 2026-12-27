/** The scripts of an original mission: read, search, change, put back. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './icons.tsx'
import { call, edit, get, set, toast, useS, useT } from './store.ts'
const LH = 19, texts = new Map<string, string>()
/** scripts are kept per map from outside: two of them may use the same names */
const id = (n: string) => (get().p.guest?.id ?? '') + '|' + n, cache = { has: (n: string) => texts.has(id(n)), get: (n: string) => texts.get(id(n)), set: (n: string, s: string) => { texts.set(id(n), s) } }
/** text of a script: the changed one, or the one of the game */
export async function scriptText(n: string): Promise<string> { const own = get().p.gsc?.[n]; if (own !== undefined) return own; if (!cache.has(n)) cache.set(n, ((await call('script', n)) ?? '').replace(/\r\n/g, '\n')); return cache.get(n)! }
/** the script as the game has it */
export async function original(n: string): Promise<string> { if (!cache.has(n)) cache.set(n, ((await call('script', n)) ?? '').replace(/\r\n/g, '\n')); return cache.get(n)! }
/** files of the mission: its own ones first, then the shared ones they call */
export async function missionFiles(base: string, all: string[]): Promise<{ own: string[]; used: string[] }> {
  const own = all.filter(n => n === `maps/${base}.gsc` || n.startsWith(`maps/${base}_`)); if (get().p.guest) for (const n of await call('guestScripts') as string[]) if (all.includes(n) && !own.includes(n)) own.push(n); const used = new Set<string>()
  for (const n of own) for (const m of (await scriptText(n)).matchAll(/\b((?:maps|animscripts|character|mptype|aitype|xmodelalias|codescripts|common_scripts)(?:\\+\w+)+)\s*::/gi)) { const f = m[1].toLowerCase().replace(/\\+/g, '/') + '.gsc'; if (all.includes(f) && !own.includes(f)) used.add(f) }
  return { own: own.sort((a, b) => a.length - b.length), used: [...used].sort() }
}
export interface Names { notify: string[]; flag: string[]; func: string[] }
/** names the original scripts use, offered in the scenario fields */
export async function harvest(base: string, all: string[]): Promise<Names> {
  const { own } = await missionFiles(base, all), n = new Set<string>(), f = new Set<string>()
  for (const q of own) { const s = await scriptText(q); for (const m of s.matchAll(/level\s+(?:notify|waittill)\s*\(\s*"([^"]+)"/gi)) n.add(m[1]); for (const m of s.matchAll(/level\.flags?\s*\[\s*"([^"]+)"/gi)) f.add(m[1]); for (const m of s.matchAll(/flag(?:_set|_wait|_clear)?\s*\(\s*"([^"]+)"/gi)) f.add(m[1]) }
  return { notify: [...n].sort(), flag: [...f].sort(), func: [] }
}
/** lines of the mission's scripts that mention a name */
export async function uses(base: string, all: string[], names: string[]) { const out: { f: string; line: number; text: string }[] = [], L = names.filter(Boolean); if (!L.length) return out; for (const f of (await missionFiles(base, all)).own) (await scriptText(f)).split('\n').forEach((s, i) => { if (L.some(n => s.includes(`"${n}"`))) out.push({ f, line: i + 1, text: s.trim().slice(0, 90) }) }); return out }
const KW = /^(if|else|while|for|return|wait|thread|waittill|notify|endon|self|level|switch|case|default|break|continue|undefined|true|false|game|delete|spawn)$/
function paint(s: string, block: boolean): [React.ReactNode[], boolean] {
  const o: React.ReactNode[] = []; let k = 0
  const re = /\/\*|\/\/.*|"(?:[^"\\]|\\.)*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*(?=\s*\()|\b[A-Za-z_]\w*\b/g; let i = 0
  if (block) { const e = s.indexOf('*/'); if (e < 0) return [[<i key="c" className="gc">{s}</i>], true]; o.push(<i key="c" className="gc">{s.slice(0, e + 2)}</i>); i = e + 2 }
  re.lastIndex = i; for (let m; (m = re.exec(s));) {
    if (m.index > i) o.push(s.slice(i, m.index)); const w = m[0]
    if (w === '/*') { const e = s.indexOf('*/', m.index + 2); if (e < 0) { o.push(<i key={k++} className="gc">{s.slice(m.index)}</i>); return [o, true] } o.push(<i key={k++} className="gc">{s.slice(m.index, e + 2)}</i>); i = re.lastIndex = e + 2; continue }
    const c = w.startsWith('//') ? 'gc' : w[0] === '"' ? 'gs' : /^\d/.test(w) ? 'gn' : KW.test(w) ? 'gk' : /^\s*\(/.test(s.slice(re.lastIndex)) ? 'gfn' : ''; o.push(c ? <i key={k++} className={c}>{w}</i> : w); i = re.lastIndex
  }
  o.push(s.slice(i)); return [o, false]
}
/** for every line: does it start inside a block comment */
function blocks(lines: string[]): boolean[] { let b = false; return lines.map(l => { const was = b; if (!b && !l.includes('/*')) return was; for (let i = 0; i < l.length;) { if (b) { const e = l.indexOf('*/', i); if (e < 0) return was; b = false; i = e + 2; continue } const m = /\/\/|\/\*|"(?:[^"\\]|\\.)*"/.exec(l.slice(i)); if (!m || m[0] === '//') return was; i += m.index + m[0].length; if (m[0] === '/*') b = true } return was }) }
export { bracketFault } from '../core/gsctext.ts'
import { bracketFault } from '../core/gsctext.ts'
export function Scripts() {
  const t = useT(), base = useS(s => s.p.base)!, gsc = useS(s => s.p.gsc) ?? {}, goto = useS(s => s.gsc), all = useS(s => s.gscAll), [F, sF] = useState<{ own: string[]; used: string[] }>({ own: [], used: [] }), [q, sq] = useState(''), [file, sf] = useState(`maps/${base}.gsc`), [text, st] = useState(''), [top, stop] = useState(0), [find, sfi] = useState(''), [h, sh] = useState(600), ta = useRef<HTMLTextAreaElement>(null), box = useRef<HTMLDivElement>(null)
  useEffect(() => { missionFiles(base, all).then(sF) }, [base, all]); useEffect(() => { let on = true; scriptText(file).then(x => { if (on) st(x) }); return () => { on = false } }, [file, gsc[file]])
  useEffect(() => { const o = new ResizeObserver(() => sh(box.current?.clientHeight ?? 600)); o.observe(box.current!); return () => o.disconnect() }, [])
  const lines = useMemo(() => text.split('\n'), [text]), jump = (n: number, sel?: [number, number]) => { const e = ta.current; if (!e) return; e.scrollTop = Math.max(0, (n - 6) * LH); if (sel) { e.focus({ preventScroll: true }); e.setSelectionRange(sel[0], sel[1]) } stop(e.scrollTop) }
  useLayoutEffect(() => { if (!goto) return; if (goto.f !== file) { sf(goto.f); return } if (!text) return; const L = text.split('\n'), a = L.slice(0, goto.line - 1).reduce((s, x) => s + x.length + 1, 0); jump(goto.line, [a, a + (L[goto.line - 1]?.length ?? 0)]); set({ gsc: null }) }, [goto, file, text])
  const fns = useMemo(() => lines.flatMap((l, i) => { const m = l.match(/^([A-Za-z_]\w*)\s*\(([^)]*)\)\s*(?:\{|\/\/.*|\/\*.*)?\s*$/); return m && !/;/.test(l) && !KW.test(m[1]) ? [{ n: m[1], i: i + 1 }] : [] }), [lines]), [fq, sfq] = useState(''), fault = useMemo(() => bracketFault(text), [text]), hits = useMemo(() => { if (find.length < 2) return []; const o: number[] = [], s = text.toLowerCase(), f = find.toLowerCase(); for (let i = s.indexOf(f); i >= 0 && o.length < 5000; i = s.indexOf(f, i + f.length)) o.push(i); return o }, [find, text]), [hi, shi] = useState(0)
  const next = (d: number) => { if (!hits.length) return; const i = (hi + d + hits.length) % hits.length; shi(i); const a = hits[i]; jump(text.slice(0, a).split('\n').length, [a, a + find.length]) }
  const change = (v: string) => { st(v); edit(p => { const g = { ...p.gsc }; if (v === cache.get(file)) delete g[file]; else g[file] = v; return { ...p, gsc: g } }, 'gsc' + file) }
  const inBlock = useMemo(() => blocks(lines), [lines])
  const from = Math.max(0, Math.floor(top / LH) - 4), to = Math.min(lines.length, from + Math.ceil(h / LH) + 10), view = useMemo(() => { let b = inBlock[from] ?? false; return lines.slice(from, to).map((l, i) => { const [x, n] = paint(l, b); b = n; return <div key={from + i}>{x}{'\n'}</div> }) }, [lines, inBlock, from, to])
  const btn = (n: string) => <button key={n} className={'gf' + (n === file ? ' on' : '')} title={n} onClick={() => { sf(n); shi(0); jump(1) }}><span>{n.replace(/^maps\//, '').replace(/\.gsc$/, '')}</span>{gsc[n] !== undefined && <em>{t(['değişti', 'changed'])}</em>}</button>, ok = (n: string) => n.includes(q.toLowerCase()), rest = q.length > 1 ? all.filter(n => ok(n) && !F.own.includes(n) && !F.used.includes(n)).slice(0, 150) : []
  return <div className="story gscv"><aside className="evs"><header><b>{t(['Betik dosyaları', 'Script files'])}</b></header><label className="search"><Icon n="search" s={16} /><input value={q} onChange={e => sq(e.target.value)} placeholder={t([`${all.length} betikte ara`, `Search ${all.length} scripts`])} /></label><div className="scroll"><h3>{t(['Bu görevin betikleri', "This mission's scripts"])}</h3>{F.own.filter(ok).map(btn)}<h3>{t(['Kullandığı ortak betikler', 'Shared scripts it uses'])}</h3>{F.used.filter(ok).map(btn)}{!!rest.length && <><h3>{t(['Öbür betikler', 'Other scripts'])}</h3>{rest.map(btn)}</>}</div></aside>
    <main><header className="gsch"><b className="mono">{file}</b>{fault ? <button className="iss error" onClick={() => jump(fault.line)}>{t([`${fault.line}. satır: ${fault.m[0]}`, `Line ${fault.line}: ${fault.m[1]}`])}</button> : <span className="good">{t(['Parantezler tamam', 'Brackets are fine'])}</span>}<span className="grow" /><label className="search"><Icon n="search" s={16} /><input value={find} placeholder={t(['Bu dosyada bul', 'Find in this file'])} onChange={e => { sfi(e.target.value); shi(-1) }} onKeyDown={e => { if (e.key === 'Enter') { next(e.shiftKey ? -1 : 1); (e.target as HTMLElement).focus() } }} />{find.length > 1 && <em>{hits.length ? `${Math.max(0, hi) + 1}/${hits.length}` : '0'}</em>}</label><button className="btn s" disabled={!hits.length} onClick={() => next(1)}>{t(['Sonraki', 'Next'])}</button><button className="btn s" disabled={gsc[file] === undefined} onClick={() => { edit(p => { const g = { ...p.gsc }; delete g[file]; return { ...p, gsc: g } }); toast('Özgün betik geri geldi', 'The original script is back') }}><Icon n="undo" s={15} />{t(['Özgüne dön', 'Restore original'])}</button></header>
      <div className="gsce" ref={box}><div className="gut" aria-hidden="true"><div style={{ transform: `translateY(${from * LH - top}px)` }}>{lines.slice(from, to).map((_, i) => <div key={i}>{from + i + 1}</div>)}</div></div><div className="gw"><pre aria-hidden="true" style={{ transform: `translateY(${from * LH - top}px)` }}>{view}</pre><textarea ref={ta} value={text} spellCheck={false} wrap="off" aria-label={file} onChange={e => change(e.target.value)} onScroll={e => { stop(e.currentTarget.scrollTop); const p = e.currentTarget.previousElementSibling as HTMLElement; p.style.marginLeft = -e.currentTarget.scrollLeft + 'px' }} onKeyDown={e => { if (e.key === 'Tab') { e.preventDefault(); const a = e.currentTarget; document.execCommand('insertText', false, '\t'); a.focus() } }} /></div></div></main>
    <aside className="fns"><header><b>{t(['İşlevler', 'Functions'])}</b><em>{fns.length}</em></header><label className="search"><Icon n="search" s={16} /><input value={fq} onChange={e => sfq(e.target.value)} placeholder={t(['Ara', 'Search'])} /></label><div className="scroll">{fns.filter(f => f.n.toLowerCase().includes(fq.toLowerCase())).map(f => <button key={f.i} className="gf" onClick={() => jump(f.i)}><span>{f.n}</span><em>{f.i}</em></button>)}</div></aside></div>
}
