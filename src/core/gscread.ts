/** Reads a script of the game into functions and statements. Every piece remembers where it stands in the text, so a change writes only that piece. */
export interface Tok { t: string; k: 'id' | 'num' | 'str' | 'op'; a: number; b: number; n: number }
export interface Arg { t: string; a: number; b: number }
export interface Call { fn: string; path: string; who: string; thread: boolean; args: Arg[]; a: number; b: number }
interface At { /** place in the text */ a: number; b: number; /** line */ n: number; /** the only statement after an if without braces */ solo?: boolean }
export type St = At & ({ k: 'call'; c: Call } | { k: 'set'; l: string; op: string; r: Arg; c?: Call } | { k: 'wait'; v: Arg } | { k: 'if'; v: Arg; y: St[]; e?: St[]; off?: boolean } | { k: 'loop'; w: string; v: Arg; y: St[] } | { k: 'end'; w: string; v: string } | { k: 'raw'; t: string })
export interface Fn { name: string; params: string[]; body: St[]; a: number; b: number; n: number }
export interface Gsc { fns: Fn[]; /** what could not be read */ bad: { n: number; t: string }[] }

const OPS = ['...', '<<=', '>>=', '==', '!=', '<=', '>=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '|=', '&=', '++', '--', '::', '<<', '>>']
export function tokens(s: string): Tok[] {
  const o: Tok[] = [], L = s.length; let i = 0, n = 1
  const skip = (e: number) => { for (; i < e; i++) if (s[i] === '\n') n++ }
  while (i < L) {
    const c = s[i]
    if (c === '\n') { n++; i++; continue } if (c <= ' ' || c > '~') { i++; continue }
    if (c === '/' && s[i + 1] === '/') { while (i < L && s[i] !== '\n') i++; continue }
    if (c === '/' && s[i + 1] === '*') { const e = s.indexOf('*/', i + 2); skip(e < 0 ? L : e + 2); continue }
    if (c === '/' && s[i + 1] === '#' || c === '#' && s[i + 1] === '/') { i += 2; continue }
    const a = i, m = n
    if (c === '"') { i++; while (i < L && s[i] !== '"' && s[i] !== '\n') i += s[i] === '\\' ? 2 : 1; i++; o.push({ t: s.slice(a, i), k: 'str', a, b: i, n: m }); continue }
    if (/[0-9]/.test(c) || c === '.' && /[0-9]/.test(s[i + 1] ?? '')) { while (i < L && /[0-9.]/.test(s[i])) i++; o.push({ t: s.slice(a, i), k: 'num', a, b: i, n: m }); continue }
    if (/[A-Za-z_#]/.test(c)) { i++; while (i < L && /[A-Za-z0-9_\\]/.test(s[i])) i++; o.push({ t: s.slice(a, i), k: 'id', a, b: i, n: m }); continue }
    const w = OPS.find(q => s.startsWith(q, i)) ?? c; i += w.length; o.push({ t: w, k: 'op', a, b: i, n: m })
  }
  return o
}
const OPEN: Record<string, string> = { '(': ')', '[': ']', '{': '}' }
/** the bracket that closes the one at i; -1 when it never closes */
function close(T: Tok[], i: number, end = T.length): number { const st: string[] = []; for (; i < end; i++) { const t = T[i].t; if (T[i].k !== 'op') continue; if (OPEN[t]) st.push(OPEN[t]); else if (t === ')' || t === ']' || t === '}') { if (st.pop() !== t) return -1; if (!st.length) return i } } return -1 }
/** the bracket that opens the one at i */
function open(T: Tok[], i: number, from: number): number { const st: string[] = []; for (; i >= from; i--) { const t = T[i].t; if (T[i].k !== 'op') continue; if (t === ')' || t === ']' || t === '}') st.push(t); else if (OPEN[t]) { if (st.pop() !== OPEN[t]) return -1; if (!st.length) return i } } return -1 }

export function readGsc(s: string): Gsc {
  const T = tokens(s), fns: Fn[] = [], bad: Gsc['bad'] = []
  const text = (i: number, j: number) => i < j ? s.slice(T[i].a, T[j - 1].b).replace(/\s+/g, ' ').trim() : '', arg = (i: number, j: number): Arg => i < j ? { t: text(i, j), a: T[i].a, b: T[j - 1].b } : { t: '', a: T[Math.min(i, T.length - 1)].a, b: T[Math.min(i, T.length - 1)].a }
  const split = (i: number, j: number): Arg[] => { const o: Arg[] = []; let d = 0, f = i; for (let k = i; k < j; k++) { const t = T[k].t; if (T[k].k === 'op') { if (OPEN[t]) d++; else if (t === ')' || t === ']' || t === '}') d--; else if (t === ',' && !d) { o.push(arg(f, k)); f = k + 1 } } } if (f < j) o.push(arg(f, j)); return o }
  /** [who] [thread] [file::]name (…) */
  const callOf = (i: number, j: number): Call | undefined => {
    if (j - i < 3 || T[j - 1].t !== ')') return; const p = open(T, j - 1, i); if (p <= i) return; let q = p - 1, fn = '', path = ''
    if (T[q].t === ']') { const r = open(T, q, i); if (r < 0 || T[r + 1]?.t !== '[') return; fn = '[[' + text(r + 2, q - 1) + ']]'; q = r - 1 }
    else if (T[q].k === 'id') { fn = T[q].t; q--; if (T[q]?.t === '::' && q >= i) { if (q - 1 >= i && T[q - 1].k === 'id' && T[q - 1].t !== 'thread') { path = T[q - 1].t; q -= 2 } else q-- } else if (fn.includes('\\')) return }
    else return
    if (/^(if|while|for|switch|return|wait)$/.test(fn)) return; let thread = false; if (q >= i && T[q].t === 'thread') { thread = true; q-- }
    // what stands before must be one thing, not a sum
    if (q >= i) { const l = T[q]; if (l.k === 'op' && l.t !== ')' && l.t !== ']') return; let d = 0; for (let k = i; k <= q; k++) if (T[k].k === 'op') { if (OPEN[T[k].t]) d++; else if (')]}'.includes(T[k].t)) d--; else if (!d && T[k].t !== '.' && T[k].t !== '::') return } }
    return { fn, path: path.toLowerCase().replace(/\\+/g, '/'), who: text(i, q + 1), thread, args: split(p + 1, j - 1), a: T[i].a, b: T[j - 1].b }
  }
  const stop = (i: number, end: number) => { let d = 0; for (; i < end; i++) { const t = T[i].t; if (T[i].k !== 'op') continue; if (OPEN[t]) d++; else if (t === ')' || t === ']' || t === '}') { if (!d) return i; d-- } else if (t === ';' && !d) return i } return end }
  const body = (i: number, end: number): [St[], number] => { if (T[i]?.t === '{') { const e = close(T, i, end); if (e < 0) { bad.push({ n: T[i].n, t: '{' }); return [list(i + 1, end), end] } return [list(i + 1, e), e + 1] } const o: St[] = [], j = one(i, end, o); for (const x of o) x.solo = true; return [o, j] }
  const one = (i: number, end: number, o: St[]): number => {
    const f = T[i], t = f.t.toLowerCase(), at = (j: number) => ({ a: f.a, b: T[Math.max(i, j - 1)].b, n: f.n })
    if (f.t === ';') return i + 1
    if (f.t === '{') { const e = close(T, i, end); if (e < 0) { bad.push({ n: f.n, t: '{' }); return end } o.push(...list(i + 1, e)); return e + 1 }
    if ((t === 'if' || t === 'while' || t === 'for' || t === 'switch') && T[i + 1]?.t === '(') {
      const e = close(T, i + 1, end); if (e < 0) { bad.push({ n: f.n, t }); return end } const v = arg(i + 2, e)
      if (t === 'if') { let [y, j] = body(e + 1, end), z: St[] | undefined; if (T[j]?.t.toLowerCase() === 'else' && j < end) [z, j] = body(j + 1, end); o.push({ k: 'if', v, y, ...(z ? { e: z } : {}), ...(v.t === '0' && s.startsWith('/*fe*/', T[e].b) ? { off: true } : {}), ...at(j) }); return j }
      const [y, j] = body(e + 1, end); o.push({ k: 'loop', w: t, v, y, ...at(j) }); return j
    }
    if (t === 'do' && T[i + 1]?.t === '{') { const [y, j] = body(i + 1, end), e = stop(j, end); o.push({ k: 'loop', w: 'do', v: arg(j + 2, Math.max(j + 2, e - 1)), y, ...at(e + 1) }); return e + 1 }
    if (t === 'case') { while (i < end && T[i].t !== ':') i++; return i + 1 }
    if (t === 'default' && T[i + 1]?.t === ':') return i + 2
    const e = stop(i, end), done = Math.min(e + 1, end); if (e >= end && f.k !== 'op') bad.push({ n: f.n, t: text(i, e).slice(0, 60) }); if (e < end && T[e].t !== ';') { bad.push({ n: f.n, t: T[e].t }); return e + 1 }
    if (t === 'wait') o.push({ k: 'wait', v: T[i + 1]?.t === '(' && close(T, i + 1, e) === e - 1 ? arg(i + 2, e - 1) : arg(i + 1, e), ...at(done) })
    else if (/^(return|break|continue)$/.test(t)) o.push({ k: 'end', w: t, v: text(i + 1, e), ...at(done) })
    else {
      const c = callOf(i, e); if (c) o.push({ k: 'call', c, ...at(done) })
      else {
        let d = 0, q = -1; for (let k = i; k < e && q < 0; k++) if (T[k].k === 'op') { if (OPEN[T[k].t]) d++; else if (')]}'.includes(T[k].t)) d--; else if (!d && /^([-+*/%|&]?=|\+\+|--)$/.test(T[k].t)) q = k }
        if (q > i) { const r = arg(q + 1, e), k = callOf(q + 1, e); o.push({ k: 'set', l: text(i, q), op: T[q].t, r, ...(k ? { c: k } : {}), ...at(done) }) } else o.push({ k: 'raw', t: text(i, e), ...at(done) })
      }
    }
    return done
  }
  const list = (i: number, end: number): St[] => { const o: St[] = []; while (i < end) { const j = one(i, end, o); i = j > i ? j : i + 1 } return o }
  for (let i = 0; i < T.length;) {
    if (T[i].t.startsWith('#')) { i = stop(i, T.length) + 1; continue }
    if (T[i].k === 'id' && T[i + 1]?.t === '(') { const e = close(T, i + 1); if (e > 0 && T[e + 1]?.t === '{') { const z = close(T, e + 1), end = z < 0 ? T.length : z; if (z < 0) bad.push({ n: T[i].n, t: T[i].t }); fns.push({ name: T[i].t, params: split(i + 2, e).map(q => q.t), body: list(e + 2, end), a: T[i].a, b: T[Math.min(end, T.length - 1)].b, n: T[i].n }); i = end + 1; continue } }
    bad.push({ n: T[i].n, t: T[i].t }); i++
  }
  return { fns, bad }
}
/** every statement, the inner ones too */
export function walk(L: St[], f: (s: St, depth: number) => void, d = 0) { for (const s of L) { f(s, d); if (s.k === 'if') { walk(s.y, f, d + 1); if (s.e) walk(s.e, f, d + 1) } else if (s.k === 'loop') walk(s.y, f, d + 1) } }
/** the call a statement makes, when it makes one */
export const callIn = (s: St): Call | undefined => s.k === 'call' || s.k === 'set' ? s.c : undefined
