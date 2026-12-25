/** Sends the mission to the user's own GitHub, or into a folder: plain files for Radiant and a script that builds them. */
import { useEffect, useState } from 'react'
import { Modal } from './fields.tsx'
import { Icon } from './icons.tsx'
import { call, get, set, toast, useS, useT } from './store.ts'
import { repoSlug } from '../core/slug.ts'
type L2 = [string, string]
const WHY: Record<string, L2> = {
  net: ['GitHub’a ulaşılamadı. İnternetini denetle.', 'GitHub could not be reached. Check your connection.'], login: ['Giriş geçersiz ya da süresi dolmuş. Yeniden giriş yap.', 'The login is not valid or has run out. Log in again.'],
  right: ['Bu anahtarın depo açma ya da yazma izni yok. “repo” izni olan bir anahtar kullan.', 'This key may not create or write repositories. Use one with the “repo” permission.'], slow: ['GitHub kısa süreliğine sınırladı. Biraz sonra dene.', 'GitHub asks to slow down. Try again a little later.'],
  taken: ['Bu adda başka bir depon var. Üstüne yazmadım; başka bir ad ver.', 'You have another repository with this name. Nothing was overwritten; pick another name.'], base: ['Orijinal haritanın üstüne yapılan görev gönderilemez: içinde oyunun kendi dosyaları var. Boş araziden yapılan görevler gönderilir.', 'A mission built on an original map cannot be sent: it contains files of the game. Missions made from empty ground can.'],
  nogit: ['Bu bilgisayarda hesapla giriş için gereken Git yok. Aşağıdaki anahtar yolunu kullan.', 'This computer has no Git, which logging in with the account needs. Use the key below.'], cancel: ['Giriş tamamlanmadı.', 'The login was not finished.'], wrong: ['Bu bir GitHub anahtarı gibi görünmüyor.', 'This does not look like a GitHub key.'], safe: ['Windows anahtarı güvenle saklayamıyor. Anahtar yalnız program açıkken hatırlanır.', 'Windows cannot keep the key safely. It is only remembered while the program is open.'],
}
export function GitHubBox() {
  const t = useT(), p = useS(s => s.p), [me, sme] = useState<string | null>(null), [key, sk] = useState(''), [busy, sb] = useState<'' | 'look' | 'login' | 'send' | 'folder'>('look'), [err, se] = useState<{ code: string; more?: string } | null>(null), [name, sn] = useState(() => p.repo || repoSlug(p.title || p.map || '')), [priv, sp] = useState(true), [at, sat] = useState({ f: 0, t: '' }), [ok, sok] = useState<{ url: string; changed: number } | null>(null)
  useEffect(() => { call('ghWho').then((r: any) => { sme(r.login ?? null); if (r.error && r.error !== 'none') se({ code: r.error }); sb('') }); return window.fe.on('gh', (d: any) => sat(d)) }, [])
  const login = async (k: string) => { sb('login'); se(null); const r = await call('ghLogin', k); sb(''); if (r.error) se({ code: r.error, more: r.more }); else { sme(r.login); sk(''); if (r.loose) se({ code: 'safe' }) } }
  const send = async () => { sb('send'); se(null); sok(null); sat({ f: 0, t: '' }); const n = repoSlug(name); sn(n); const r = await call('ghSend', get().p, { name: n, priv }); sb(''); if (r.error) { se({ code: r.error, more: r.more }); if (r.error === 'login') sme(null) } else { sok(r); if (get().p.repo !== n) set({ p: { ...get().p, repo: n }, dirty: true }) } }
  const folder = async () => { sb('folder'); se(null); const r = await call('ghFolder', get().p); sb(''); if (r.error) se({ code: r.error, more: r.more }); else if (r.dir) { toast('Dosyalar klasöre yazıldı', 'The files were written to the folder'); call('showFile', r.dir) } }
  const close = () => { if (busy !== 'send') set({ modal: '' }) }
  return <Modal title={t(['GitHub’a gönder', 'Send to GitHub'])} onClose={close} foot={<><button className="btn" disabled={!!busy} onClick={folder}><Icon n="open" s={16} />{t(['Klasöre kaydet', 'Save to a folder'])}</button><span className="sp" />{ok ? <><button className="btn" onClick={() => call('openExternal', ok.url)}>{t(['GitHub’da aç', 'Open on GitHub'])}</button><button className="btn go" onClick={close}>{t(['Tamam', 'OK'])}</button></> : <button className="btn go" disabled={!me || !!busy || !name.trim() || !!p.base} onClick={send}>{busy === 'send' ? t(['Gönderiliyor…', 'Sending…']) : t(['Gönder', 'Send'])}</button>}</>}>
    <div className="ghbox">
      <p>{t(['Görev, düz dosyalar olarak GitHub hesabına gider: Radiant’ta açılan harita, betikler, ses ve yazı tabloları, bir de derleyip oyuna koyan derleme.bat.', 'The mission goes to your GitHub account as plain files: the map for Radiant, the scripts, the sound and text tables, and a compile.bat that builds it and puts it into the game.'])}</p>
      {p.base ? <p className="bad">{t(WHY.base)}</p> : <>
        <h3>{t(['1. Hesap', '1. Account'])}</h3>
        {busy === 'look' ? <p className="dim">{t(['Bakılıyor…', 'Looking…'])}</p> : me ? <p className="good"><Icon n="check" s={16} /> {t(['Giriş yapıldı: ', 'Logged in: '])}<b>{me}</b> <button className="btn s" disabled={!!busy} onClick={async () => { await call('ghLogout'); sme(null); sok(null) }}>{t(['Çıkış yap', 'Log out'])}</button></p> : <>
          <button className="btn pri" disabled={!!busy} onClick={() => login('')}>{busy === 'login' ? t(['Tarayıcıda onay bekleniyor…', 'Waiting for the browser…']) : t(['GitHub hesabımla giriş yap', 'Log in with my GitHub account'])}</button>
          <p className="dim">{t(['ya da anahtar (API key) yapıştır:', 'or paste a key (API key):'])}</p>
          <div className="ghkey"><input type="password" autoComplete="off" spellCheck={false} placeholder="ghp_… / github_pat_…" aria-label={t(['GitHub anahtarı', 'GitHub key'])} value={key} onChange={e => sk(e.target.value)} onKeyDown={e => { e.stopPropagation(); if (e.key === 'Enter' && key.trim()) login(key) }} /><button className="btn" disabled={!key.trim() || !!busy} onClick={() => login(key)}>{t(['Giriş', 'Log in'])}</button><button className="btn" onClick={() => call('openExternal', 'https://github.com/settings/tokens/new?scopes=repo&description=Frontline%20Editor')}>{t(['Anahtar al', 'Get a key'])}</button></div>
          <p className="tip">{t(['Anahtar al: GitHub sayfası açılır, en alttaki yeşil düğmeye bas, çıkan yazıyı buraya yapıştır. Anahtar bu bilgisayarda şifreli saklanır.', 'Get a key: a GitHub page opens, press the green button at the bottom and paste the text here. The key is kept encrypted on this computer.'])}</p></>}
        <h3>{t(['2. Depo', '2. Repository'])}</h3>
        <label className="f"><span>{t(['Adı', 'Name'])}</span><span className="in"><input value={name} maxLength={80} onChange={e => { sn(e.target.value); sok(null) }} onKeyDown={e => e.stopPropagation()} /></span></label>
        <label className="chk"><input type="checkbox" checked={priv} onChange={e => sp(e.target.checked)} /> {t(['Gizli olsun (yalnız ben göreyim)', 'Private (only I can see it)'])}</label>
        <p className="tip">{t(['Depo yoksa açılır, varsa güncellenir; gizlilik ayarı yalnız yeni depoda geçerlidir. Hazır oyun binası koyduysan duvarları Activision’ındır: herkese açık yapmadan önce bunu düşün.', 'It is created if it does not exist, otherwise updated; the private setting only counts for a new one. Ready buildings of the game belong to Activision: think about that before you make it public.'])}</p>
        {busy === 'send' && <div className="bar"><i style={{ width: Math.round(at.f * 100) + '%' }} /></div>}{busy === 'send' && <p className="dim">{at.t}</p>}
        {ok && <p className="good"><Icon n="check" s={16} /> {ok.changed ? t([`Gönderildi: ${ok.changed} dosya.`, `Sent: ${ok.changed} files.`]) : t(['GitHub’daki zaten bunun aynısı.', 'GitHub already has exactly this.'])}</p>}
      </>}
      {err && <p className="bad">{t(WHY[err.code] ?? ['Olmadı.', 'That did not work.'])}{err.more ? ` (${err.more})` : ''}</p>}
    </div></Modal>
}
