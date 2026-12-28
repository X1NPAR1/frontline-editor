/** “What do you want to happen?”: one window for a new event. A wish fills in everything, otherwise first when, then what. */
import { useMemo, useState } from 'react'
import { ACTS, ACT_CATS, EVENTS, EV_CATS, ORIGACT, ORIGCAT, ORIGEV } from '../core/blocks.ts'
import type { Block } from '../core/blocks.ts'
import { newEvent } from '../core/defaults.ts'
import { EASYACTS, EASYEVENTS } from '../core/easy.ts'
import { ownNumbers } from '../core/objn.ts'
import { defaults } from '../core/schema.ts'
import type { Ev } from '../core/schema.ts'
import { plain, seek, seekOf } from '../core/seek.ts'
import { SCENES } from '../core/setpieces.ts'
import { WISHES, wishEvent } from '../core/wishes.ts'
import { fileNew } from './evlist.tsx'
import { Modal } from './fields.tsx'
import { Icon } from './icons.tsx'
import { askReady } from './scenebar.tsx'
import { edit, get, noNumber, set, useExpert, useS, useT } from './store.ts'

const Card = ({ b, go, c }: { b: Block; go: () => void; c: string }) => { const t = useT(); return <button className={'c-' + c} onClick={go}>{t(b.l)}</button> }
/** the cards of one kind, by category or by what was typed */
export function Cards({ of, few, cats, q, done, extra, extraL }: { extra?: string[]; extraL?: readonly [string, string]; of: Record<string, Block>; few: string[]; cats: [string, readonly [string, string]][]; q: string; done: (k: string) => void }) {
  const t = useT(), ex = useExpert(), [every, se] = useState(false), all = ex || every, n = Object.keys(of).length, hit = useMemo(() => q.trim() ? seek(Object.entries(of), q, ([k, b]) => seekOf(k, b)) : null, [q, of])
  if (hit) return hit.length ? <div className="wfound">{hit.slice(0, 14).map(([k, b]) => <Card key={k} b={b} c={b.cat} go={() => done(k)} />)}</div> : <p className="dim">{t(['Buna benzeyen yok. Başka bir sözcük dene.', 'Nothing like that. Try another word.'])}</p>
  return <><div className="acat">{cats.map(([c, l]) => { const A = Object.entries(of).filter(e => e[1].cat === c && (all || few.includes(e[0]))); return A.length ? <section key={c} className={'c-' + c}><h3>{t(l as any)}</h3>{A.map(([k, b]) => <button key={k} onClick={() => done(k)}>{t(b.l)}</button>)}</section> : null })}{all && extra && <section className="c-orig"><h3>{t(extraL as any)}</h3>{extra.map(k => <button key={k} onClick={() => done(k)}>{t(of[k].l)}</button>)}</section>}</div>{!all && <button className="more" onClick={() => se(true)}><Icon n="down" s={14} />{t([`Hepsini göster (${n})`, `Show all (${n})`])}</button>}</>
}
export function NewEvent({ cat, first, close, made }: { cat: string; /** an action chosen in the search of the program */ first?: { on?: string; act?: string }; close: () => void; made: (e: Ev) => void }) {
  const t = useT(), whole = useS(s => s.p.whole), [on, so] = useState(first?.on ?? ''), [act, sa] = useState(first?.act ?? ''), [q, sq] = useState(''), lang = (l: readonly [string, string]) => t(l as any)
  const wishes = useMemo(() => q.trim() ? seek(WISHES, q, w => ({ name: plain(w.l.join(' ')), more: plain(w.s.join(' ')) })).slice(0, 4) : WISHES, [q]), ready = useMemo(() => q.trim() && !on && !act && !whole ? seek(SCENES, q, s => ({ name: plain(s.l.join(' ')), more: plain(s.s.join(' ')) })).slice(0, 4) : [], [q, on, act, whole])
  const put = (n: Ev, next: number) => { edit(p => ({ ...p, next, events: [...p.events, n] })); fileNew(n.id, cat); set({ ev: n.id }); close(); made(n) }
  const finish = (o: string, a: string) => { const p = { ...get().p }, n = newEvent(p, o, defaults(EVENTS[o].f), t(EVENTS[o].l)); if (a) { const c = ownNumbers(p, { acts: [{ t: a, a: defaults(ACTS[a].f) }] }); if (c.full) return noNumber(); n.acts = c.x.acts } n.y = Math.max(0, ...p.events.map(z => z.y + 260)); n.x = 1; put(n, p.next) }
  const wish = (w: typeof WISHES[0]) => { const S = w.ready && !whole && SCENES.find(s => s.id === w.ready); if (S) { close(); return askReady(S) } const p = { ...get().p }, n = wishEvent(p, w, lang(w.l)); n.y = Math.max(0, ...p.events.map(z => z.y + 260)); put(n, p.next) }
  const step = on ? 'act' : 'on'
  return <Modal wide onClose={close} title={t(['Ne olsun istiyorsun?', 'What do you want to happen?'])}>
    <label className="search wq"><Icon n="search" s={18} /><input autoFocus value={q} onChange={e => sq(e.target.value)} placeholder={t(['Kendi sözlerinle yaz. Örnek: bölgede durunca havan', 'Use your own words. For example: stays in zone mortar'])} /></label>
    {(on || act) && <div className="wsent"><button className={on ? '' : 'none'} onClick={() => so('')}>{on ? t(EVENTS[on].l) : t(['Ne olunca?', 'When?'])}</button><Icon n="right" s={16} /><button className={act ? '' : 'none'} onClick={() => sa('')}>{act ? t(ACTS[act].l) : t(['Ne yapılsın?', 'What happens?'])}</button></div>}
    {!on && !act && wishes.length > 0 && <section><h3>{t(q.trim() ? ['Tek tıkla hazır', 'Ready in one click'] : ['Sık istenenler', 'Often wanted'])}</h3><div className="wishes">{wishes.map(w => <button key={w.id} onClick={() => wish(w)}><b>{lang(w.l)}</b><span>{lang(w.s)}</span></button>)}</div></section>}
    {ready.length > 0 && <section><h3>{t(['Hazır sahneler', 'Ready scenes'])}</h3><div className="wishes">{ready.map(s => <button key={s.id} onClick={() => { close(); askReady(s) }}><b>{t(s.l)}</b><span>{t(s.s)}</span></button>)}</div></section>}
    {step === 'on' && <section><h3>{t(['Ne olunca başlasın?', 'What starts it?'])}</h3><Cards of={EVENTS} few={EASYEVENTS} cats={EV_CATS} extra={ORIGEV} extraL={ORIGCAT} q={q} done={k => { sq(''); if (act) finish(k, act); else so(k) }} /></section>}
    {(step === 'act' || !act && !!q.trim()) && <section><h3>{t(['Ne yapılsın?', 'What happens?'])}{on && <button className="btn s" onClick={() => finish(on, '')}>{t(['Sonra seçerim', 'I choose later'])}</button>}</h3><Cards of={ACTS} few={EASYACTS} cats={ACT_CATS} extra={ORIGACT} extraL={ORIGCAT} q={q} done={k => { sq(''); if (on) finish(on, k); else sa(k) }} /></section>}
  </Modal>
}
