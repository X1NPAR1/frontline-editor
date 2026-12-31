/** The end of a mission: what follows it, and the two screens the game shows for defeat and victory */
import { useEffect, useState } from 'react'
import { INKH, INKW, PICS, STOCKMAPS, endOf, own, packInk, setEnd, setScreen } from '../core/ending.ts'
import type { Screen } from '../core/ending.ts'
import { nationOf } from '../core/player.ts'
import { mapName } from '../core/compile.ts'
import type { L } from '../core/schema.ts'
import { Choice, Modal } from './fields.tsx'
import { Icon } from './icons.tsx'
import { call, edit, useS, useT } from './store.ts'

const pics = new Map<string, Promise<string>>()
/** a picture of the game or of the user as an address the page can show */
const look = (v: string) => pics.get(v) ?? pics.set(v, own(v) ? call('pic', own(v)) : call('levelshot', v.replace(/^levelshots\//, '').replace(/\.\w+$/, ''))).get(v)!
export function Shot({ v }: { v: string }) { const [u, su] = useState(''); useEffect(() => { let on = true; su(''); if (v) void look(v).then(r => { if (on) su(r ?? '') }); return () => { on = false } }, [v]); return u ? <img src={u} alt="" /> : <Icon n="fx" s={26} /> }
const picLabel = (v: string): L => own(v) ? [own(v).replace(/\.jpg$/, ''), own(v).replace(/\.jpg$/, '')] : PICS.find(q => q[0] === v)?.[1] ?? [v, v]
/** choose a picture: those of the game and your own */
export function PicPick({ v, on, close, none }: { v: string; on: (v: string) => void; close: () => void; none?: L }) {
  const t = useT(), [mine, sm] = useState<string[]>([]), take = (x: string) => { on(x); close() }; useEffect(() => { void call('picList').then(sm) }, [])
  return <Modal title={t(['Resim seç', 'Choose a picture'])} onClose={close} wide><div className="scroll picdlg"><h3>{t(['Kendi resimlerin', 'Your own pictures'])}</h3><div className="picgrid"><button className="add" onClick={() => void call('addPic').then((n: string) => { if (n) take(n) })}><i><Icon n="plus" s={26} /></i><b>{t(['Bilgisayardan resim ekle', 'Add a picture from this computer'])}</b></button>{mine.map(n => 'pic:' + n).map(n => <button key={n} className={v === n ? 'on' : ''} onClick={() => take(n)}><i><Shot v={n} /></i><b>{t(picLabel(n))}</b></button>)}</div>
      <h3>{t(['Oyunun resimleri', 'Pictures of the game'])}</h3><div className="picgrid">{none && <button className={v ? '' : 'on'} onClick={() => take('')}><i><Icon n="reset" s={26} /></i><b>{t(none)}</b></button>}{PICS.map(q => <button key={q[0]} className={v === q[0] ? 'on' : ''} onClick={() => take(q[0])}><i><Shot v={q[0]} /></i><b>{t(q[1])}</b></button>)}</div></div></Modal>
}
/** the name of the mission drawn as the game does it: a picture with white letters */
async function drawName(s: string): Promise<string | undefined> {
  if (!s.trim()) return undefined; const c = document.createElement('canvas'); c.width = INKW; c.height = INKH; await document.fonts.load('600 44px "Sofia Sans Extra Condensed"').catch(() => 0); const x = c.getContext('2d')!; let h = 44; const face = () => getComputedStyle(document.body).getPropertyValue('--cond') || 'sans-serif'
  do x.font = `600 ${h}px ${face()}`; while (x.measureText(s).width > INKW - 24 && --h > 12); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, INKW / 2, INKH / 2 + 2); const d = x.getImageData(0, 0, INKW, INKH).data, a = new Uint8Array(INKW * INKH); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; return packInk(a)
}
interface Other { f: string; title: string; map: string; next: string; built: boolean }
const STOCKEND: Record<string, string> = { us: 'american', uk: 'british', ru: 'russian', su: 'russian' }
/** the picture while the mission loads */
export function LoadSet() {
  const t = useT(), v = useS(s => endOf(s.p).load ?? ''), [pick, sp] = useState(false), nat = useS(s => STOCKEND[nationOf(s.p)] ?? 'american')
  return <section className="stepbox"><h3>{t(['Yükleme ekranı', 'Loading screen'])}</h3><div className="ends one"><div className="endc"><button className={'endpic' + (v ? '' : ' wide')} onClick={() => sp(true)} aria-label={t(['Yükleme resmini değiştir', 'Change the loading picture'])}><Shot v={v || `levelshots/loadscreen/loading_${nat}.dds`} /><span className="bar"><i /></span><em><Icon n="fx" s={14} />{t(['Resmini değiştir', 'Change the picture'])}</em></button></div></div>
    <p className="tip">{t(['Harita yüklenirken bütün ekranı kaplar. Bilgisayarından resim ekleyebilirsin; oyun resmi bütün ekrana gerer, bu yüzden ekranınla aynı oranda (örneğin 1920×1080) bir resim en doğru görünür.', 'It fills the screen while the map loads. You can add a picture from this computer; the game stretches it over the whole screen, so a picture of the same shape as your screen, such as 1920×1080, looks right.'])}</p>
    {v && <button className="btn s" onClick={() => edit(q => setEnd(q, { load: undefined }))}><Icon n="reset" s={14} />{t(['Oyunun kendi resmine dön', 'Back to the usual picture'])}</button>}
    {pick && <PicPick v={v} none={['Oyunun kendi resmi', 'The usual picture']} on={x => edit(q => setEnd(q, { load: x }))} close={() => sp(false)} />}</section>
}
export function EndSet() {
  const t = useT(), p = useS(s => s.p), E = endOf(p), [all, sa] = useState<Other[]>([]), [pick, sp] = useState<'die' | 'won' | ''>(''); useEffect(() => { void call('missions').then(sa) }, [p.map]); const me = mapName(p.map || p.title), nat = STOCKEND[nationOf(p)] ?? 'american'
  const others = all.filter(q => q.map !== me), stock = STOCKMAPS.includes(E.next ?? ''), it = others.find(q => q.map === E.next)
  // the chain as it will be played
  const chain: { n: string; bad?: L }[] = [{ n: p.title || me }]; { const seen = new Set([me]); let n = E.next ?? ''; while (n && chain.length < 40) { const q = others.find(o => o.map === n); if (seen.has(n)) { chain.push({ n: q?.title ?? p.title, bad: ['Buradan başa döner', 'Starts over here'] }); break } seen.add(n); if (STOCKMAPS.includes(n)) { chain.push({ n: t(['Orijinal: ', 'Original: ']) + n }); break } chain.push({ n: q?.title ?? n, ...(q ? q.built ? {} : { bad: ['Henüz kurulmadı. Aç ve bir kez Oyna’ya bas.', 'Not built yet. Open it and press Play once.'] as L } : { bad: ['Görev bulunamadı', 'Mission not found'] as L }) }); n = q?.next ?? '' } }
  const screen = (k: 'die' | 'won', l: L, s: Screen, base: string) => <div className="endc"><b>{t(l)}</b><button className="endpic" onClick={() => sp(k)} aria-label={t(['Resmini değiştir', 'Change the picture'])}><Shot v={s.pic || base} />{E.name && <span className="nm">{E.name}</span>}<span className="qt">{s.text || t(['(Oyunun rastgele sözü)', '(A random saying of the game)'])}</span><em><Icon n="fx" s={14} />{t(['Resmini değiştir', 'Change the picture'])}</em></button><label className="f col"><span className="lb">{t(['Ekrandaki söz', 'Words on the screen'])}</span><textarea rows={2} value={s.text ?? ''} placeholder={t(['Boş bırakırsan oyun bir söz seçer', 'Empty: the game chooses one'])} onChange={e => { const v = e.target.value; edit(q => setScreen(q, k, { text: v }), 'end' + k) }} /></label></div>
  return <><section className="stepbox"><h3>{t(['Görev bitince', 'After the mission'])}</h3><label className="f"><span className="lb">{t(['Sıradaki görev', 'The next mission'])}</span><select value={E.next ?? ''} onChange={e => { const v = e.target.value; edit(q => setEnd(q, { next: v, title: others.find(o => o.map === v)?.title ?? ''})) }}><option value="">{t(['Yok, jenerik oynasın', 'None, the credits play'])}</option>{E.next && !stock && !it && <option value={E.next}>{E.title || E.next}</option>}{others.length > 0 && <optgroup label={t(['Kendi görevlerin', 'Your missions'])}>{others.map(o => <option key={o.f} value={o.map}>{o.title}</option>)}</optgroup>}<optgroup label={t(['Orijinal görevler', 'Original missions'])}>{STOCKMAPS.map(m => <option key={m} value={m}>{m}</option>)}</optgroup></select></label>
    <Choice f={{ l: ['Bu haritadaki silahlar', 'The weapons of this map'], w: [['Sıradaki haritaya taşınsın', 'Go along to the next map'], ['Bu haritada kalsın', 'Stay in this map']] }} v={!!E.keep} on={v => edit(q => setEnd(q, { keep: v }))} />
    <p className="tip">{t(E.keep ? stock ? ['Orijinal görevler kendi silahını verir, oraya silah taşınmaz.', 'The original missions give their own weapons, so nothing goes along there.'] : ['Bu haritayı hangi silahlarla ve ne kadar mermiyle bitirirsen sıradakine onlarla başlarsın.', 'You start the next map with the weapons and rounds you have at the end of this one.'] : ['Sıradaki harita, kendi başlangıç silahlarını verir.', 'The next map gives its own starting weapons.'])}</p>
    {chain.length > 1 && <ol className="chain">{chain.map((c, i) => <li key={i} className={c.bad ? 'bad' : ''}><b>{c.n}</b>{c.bad && <small>{t(c.bad)}</small>}</li>)}</ol>}<p className="tip">{t(['Kendi seferini böyle kurarsın: her görevde sıradakini seç. Sıra, “Bölümü bitir” adımı çalışınca başlar.', 'This is how you make a campaign: choose the next one in every mission. It starts when the step “Mission complete” runs.'])}</p></section>
    <section className="stepbox"><h3>{t(['Ölüm ve zafer ekranı', 'Defeat and victory screen'])}</h3><label className="f"><span className="lb">{t(['Üstte yazan ad', 'Name at the top'])}</span><input type="text" maxLength={40} value={E.name ?? ''} placeholder={p.title} onChange={e => { const v = e.target.value; edit(q => setEnd(q, { name: v }), 'endname'); void drawName(v).then(ink => edit(q => endOf(q).name === v || !v ? setEnd(q, { ink }) : q, 'endname')) }} /></label><div className="ends">{screen('die', ['Ölünce', 'When you die'], E.die ?? {}, `levelshots/deadscreen/defeat_${nat}.dds`)}{screen('won', ['Kazanınca', 'When you win'], E.won ?? {}, `levelshots/victoryscreen/victory_${nat}.dds`)}</div></section>
    {pick && <PicPick v={E[pick]?.pic ?? ''} none={['Oyunun kendi resmi', 'The usual picture']} on={v => edit(q => setScreen(q, pick, { pic: v }))} close={() => sp('')} />}</>
}
