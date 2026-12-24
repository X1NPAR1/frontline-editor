import type { L } from './schema.ts'
/** first unmatched bracket of a script; comments and texts do not count */
export function bracketFault(s: string): { line: number; m: L } | null {
  const st: [string, number][] = [], P: Record<string, string> = { ')': '(', ']': '[', '}': '{' }; let n = 1
  for (let i = 0; i < s.length; i++) {
    const c = s[i]; if (c === '\n') { n++; continue }
    if (c === '/' && s[i + 1] === '/') { while (i < s.length && s[i] !== '\n') i++; i--; continue }
    if (c === '/' && s[i + 1] === '*') { const e = s.indexOf('*/', i + 2); if (e < 0) return null; for (; i < e + 1; i++) if (s[i] === '\n') n++; continue }
    if (c === '"') { const a = n; i++; while (i < s.length && s[i] !== '"' && s[i] !== '\n') i += s[i] === '\\' ? 2 : 1; if (s[i] !== '"') return { line: a, m: ['tırnak kapanmamış', 'a quote is not closed'] }; continue }
    if ('([{'.includes(c)) st.push([c, n]); else if (P[c]) { const q = st.pop(); if (!q || q[0] !== P[c]) return { line: q && '(['.includes(q[0]) ? q[1] : n, m: q ? [`“${q[0]}” kapanmamış`, `“${q[0]}” is not closed`] : [`fazladan “${c}”`, `extra “${c}”`] } }
  }
  const q = st.pop(); return q ? { line: q[1], m: [`“${q[0]}” kapanmamış`, `“${q[0]}” is not closed`] } : null
}
