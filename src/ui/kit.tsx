/** The shared parts every screen is made of. Colours and sizes live in theme.css, their looks in parts.css. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { Icon } from './icons.tsx'
import { keepJ, keptJ } from './keep.ts'
import { useT } from './store.ts'
type L = [string, string]

export function Btn({ l, icon, on, kind = '', title, disabled }: { l: L; icon?: string; on: () => void; kind?: '' | 'go' | 'bad' | 's'; title?: L; disabled?: boolean }) { const t = useT(); return <button className={'btn ' + kind} title={title && t(title)} disabled={disabled} onClick={on}>{icon && <Icon n={icon} s={16} />}{t(l)}</button> }
export function IconBtn({ l, icon, on, lit, disabled, cls = '' }: { l: L; icon: string; on: () => void; lit?: boolean; disabled?: boolean; cls?: string }) { const t = useT(); return <button className={'ib ' + cls + (lit ? ' lit' : '')} title={t(l)} aria-label={t(l)} aria-pressed={lit} disabled={disabled} onClick={on}><Icon n={icon} s={18} /></button> }
/** one of a few answers */
export function Pills<K extends string | number>({ v, on, opts, full, label }: { v: K; on: (k: K) => void; opts: [K, L, L?][]; full?: boolean; label?: L }) { const t = useT(); return <div className={'seg' + (full ? ' full' : '')} role="group" aria-label={label && t(label)}>{opts.map(([k, l, tip]) => <button key={k} title={tip && t(tip)} className={v === k ? 'on' : ''} aria-pressed={v === k} onClick={() => on(k)}>{t(l)}</button>)}</div> }
/** a name on the left, its answer on the right */
export function Row({ l, k, children }: { l: L; /** its key on the keyboard */ k?: string; children: ReactNode }) { const t = useT(); return <div className="krow2"><span>{t(l)}{k && <kbd>{k}</kbd>}</span>{children}</div> }
export function Empty({ icon, l, children }: { icon: string; l: L; children?: ReactNode }) { const t = useT(); return <div className="empty"><Icon n={icon} s={34} /><p>{t(l)}</p>{children}</div> }
/** closes what is open as soon as something else is clicked */
export function useAway(open: boolean, shut: () => void) { useEffect(() => { if (!open) return; const f = () => shut(), k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); shut() } }; addEventListener('click', f); addEventListener('keydown', k, true); return () => { removeEventListener('click', f); removeEventListener('keydown', k, true) } }, [open]) }
/** a button with a panel under it that stays while one works in it */
export function Drop({ l, icon, children, cls = '', title }: { l: L; icon: string; children: ReactNode; cls?: string; title?: L }) { const t = useT(), [m, sm] = useState(false); useAway(m, () => sm(false)); return <div className={'mw drop ' + cls}><button className={'btn' + (m ? ' lit' : '')} aria-expanded={m} title={title && t(title)} onClick={e => { e.stopPropagation(); sm(!m) }}><Icon n={icon} s={17} />{t(l)}<Icon n="down" s={13} /></button>{m && <div className="menu right panel" onClick={e => e.stopPropagation()}>{children}</div>}</div> }

const low = (s: string) => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
/** Turkish letters and capitals make no difference in a search */
export const fits = (text: string, q: string) => { const x = low(text); return low(q).split(/\s+/).every(w => x.includes(w)) }
const all: Record<string, boolean> = keptJ('folds', {} as Record<string, boolean>)
/** Every h3 inside becomes the lid of what stands under it, up to the next h3 beside it. What was opened or shut is remembered by `id` and its words.
 *  With `q` everything is open and only cards and rows whose words fit are left. Works on the page itself, so the panels write plain headings. */
export function useFolds(ref: RefObject<HTMLElement | null>, id: string, first: number, q = '') {
  const st = useRef({ q, id }); st.current = { q, id }
  const run = useRef(() => { })
  run.current = () => {
    const root = ref.current; if (!root) return; const { q, id } = st.current
    for (const e of root.querySelectorAll<HTMLElement>('.kind,.card,.tile')) { const no = !!q && !fits((e.textContent ?? '') + ' ' + e.title, q); if (no !== e.hasAttribute('data-no')) e.toggleAttribute('data-no', no); const w = e.parentElement; if (w?.classList.contains('krow')) w.toggleAttribute('data-no', no) }
    let i = 0; for (const h of root.querySelectorAll<HTMLElement>('h3')) {
      if (h.closest('.modal,.bub,.tip,.nofold')) continue
      const key = id + '/' + (h.firstChild?.textContent ?? '').trim(), body: Element[] = []; let e = h.nextElementSibling; while (e && e.tagName !== 'H3') { body.push(e); e = e.nextElementSibling }
      const hit = !q || body.some(b => b.matches('.kind:not([data-no]),.card:not([data-no]),.tile:not([data-no])') || b.querySelector('.kind:not([data-no]),.card:not([data-no]),.tile:not([data-no])')), open = q ? hit : all[key] ?? (h.dataset.open !== undefined || i < first); i++
      h.toggleAttribute('data-no', !!q && !hit); h.classList.add('lid'); h.tabIndex = 0; h.setAttribute('role', 'button'); h.setAttribute('aria-expanded', String(open)); for (const b of body) b.toggleAttribute('data-shut', !open)
    }
    root.toggleAttribute('data-q', !!q)
  }
  useLayoutEffect(() => { run.current() })
  useEffect(() => {
    const root = ref.current; if (!root) return; const o = new MutationObserver(() => run.current()); o.observe(root, { childList: true, subtree: true })
    const flip = (e: Event) => { const h = (e.target as HTMLElement).closest('h3'); if (!h?.classList.contains('lid') || (e.target as HTMLElement).closest('button,input,select') || st.current.q) return false; all[st.current.id + '/' + (h.firstChild?.textContent ?? '').trim()] = h.getAttribute('aria-expanded') !== 'true'; keepJ('folds', all); run.current(); return true }
    const key = (e: KeyboardEvent) => { if ((e.key === 'Enter' || e.key === ' ') && flip(e)) { e.preventDefault(); e.stopPropagation() } }
    root.addEventListener('click', flip); root.addEventListener('keydown', key); return () => { o.disconnect(); root.removeEventListener('click', flip); root.removeEventListener('keydown', key) }
  }, [])
}
/** opens the lid something stands under, for the guide */
export const unfold = (e: Element | null | undefined) => { for (let s = e?.closest('[data-shut]'); s; s = s.parentElement?.closest('[data-shut]') ?? null) { let h = s.previousElementSibling; while (h && h.tagName !== 'H3') h = h.previousElementSibling; (h as HTMLElement | null)?.click() } }
