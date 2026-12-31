/** New versions of the program: a line on the start page, a button in the bar and a part of the settings. Also the thickness of the fog. */
import { Choice } from './fields.tsx'
import { useEffect } from 'react'
import { FOGS } from '../core/schema.ts'
import { Icon } from './icons.tsx'
import { call, get, set, useS, useT } from './store.ts'

/** at every start: look, fetch, and put it in place while nothing is open yet */
export async function upStart() { set({ up: await call('upState') }); const s = await call('upStart'); set({ up: s }); if (s.s === 'ready') { await new Promise(r => setTimeout(r, 1500)); if (get().modal === 'start' && !get().dirty) await call('upRun') } }
const pc = (s: any) => Math.round((s.frac ?? 0) * 100)
/** says that a newer version is there; nothing is shown while there is none */
export function UpBar({ start }: { start?: boolean }) {
  const t = useT(), s = useS(q => q.up), modal = useS(q => q.modal), auto = useS(q => q.settings)?.autoUpdate !== false; if (!s || !['found', 'load', 'ready'].includes(s.s) || !start && (s.s === 'load' || modal === 'start')) return null
  const go = <button className={start ? 'btn go s' : 'btn'} onClick={async () => { if (s.s === 'ready') set({ modal: 'update' }); else if (s.can) call('upLoad'); else call('upPage') }}><Icon n="pk3" s={15} />{t(s.s === 'ready' ? ['Yeniden başlat ve güncelle', 'Restart and update'] : s.can ? [`${s.v} sürümüne güncelle`, `Update to ${s.v}`] : [`${s.v} sürümünü indir`, `Get version ${s.v}`])}</button>
  if (!start) return go
  return <div className="rec up"><Icon n="pk3" /><span>{s.s === 'load' ? t([`Yeni sürüm iniyor: ${s.v} · %${pc(s)}`, `Fetching version ${s.v} · ${pc(s)}%`]) : s.s === 'ready' ? t(auto && !s.tried ? ['Yeni sürüm hazır. Program güncellenip yeniden açılacak.', 'The new version is ready. The program updates and opens again.'] : ['Yeni sürüm hazır.', 'The new version is ready.']) : t([`Yeni sürüm var: ${s.v}`, `A new version is there: ${s.v}`])}{s.s === 'load' && <i className="ubar"><i style={{ width: pc(s) + '%' }} /></i>}</span>{s.s !== 'load' && go}</div>
}
/** part of the settings */
export function UpSet({ on }: { on: (c: any) => void }) {
  const t = useT(), s = useS(q => q.up), auto = useS(q => q.settings).autoUpdate !== false; useEffect(() => { call('upState').then(d => set({ up: d })) }, []); if (!s) return null
  const say: Record<string, [string, string]> = { idle: ['', ''], look: ['Bakılıyor…', 'Looking…'], none: ['En son sürümü kullanıyorsun.', 'You have the latest version.'], found: [`Yeni sürüm var: ${s.v}`, `A new version is there: ${s.v}`], load: [`İniyor: %${pc(s)}`, `Fetching: ${pc(s)}%`], ready: ['Yeni sürüm indi, hazır.', 'The new version is ready.'], fail: ['Olmadı. İnternet bağlantını denetle, sonra yeniden dene.', 'That did not work. Check your connection and try again.'] }
  return <section className="upset"><h3>{t(['Güncelleme', 'Updates'])}</h3><Choice f={{ l: ['Kendini otomatik güncellesin', 'Update by itself'] }} v={auto} on={() => on({ autoUpdate: !auto })} /><p className="tip">{t(auto ? ['Her açılışta yeni sürüme bakar, varsa indirip kurar. Görevlerin ve ayarların silinmez.', 'Looks for a new version at every start and installs it. Your missions and settings stay.'] : ['Kendini güncellemez. Yeni sürüme yalnız sen düğmeye basınca bakılır.', 'It does not update by itself. It only looks for a new version when you press the button.'])}</p>
    <div className="uprow"><span>{t(['Bu sürüm', 'This version'])}: <b>{s.now}</b></span>{say[s.s][0] && <span className={s.s === 'fail' ? 'iss warn' : ''}>{t(say[s.s])}</span>}<span className="grow" />{['idle', 'none', 'fail', 'look'].includes(s.s) && <button className="btn" disabled={s.s === 'look'} onClick={() => call('upLook')}><Icon n="search" s={15} />{t(['Güncellemeyi denetle', 'Check for updates'])}</button>}{s.s === 'found' && <button className="btn go" onClick={() => call(s.can ? 'upLoad' : 'upPage')}>{t(s.can ? ['Güncelle', 'Update'] : ['İndirme sayfasını aç', 'Open the download page'])}</button>}{s.s === 'ready' && <button className="btn go" onClick={() => set({ modal: 'update' })}>{t(['Yeniden başlat ve güncelle', 'Restart and update'])}</button>}</div></section>
}
/** how thick the fog is, in words */
export function FogPick({ env, put }: { env: any; put: (c: any) => void }) {
  const t = useT(), n = env.fog > 0 ? env.fog : 0, near = FOGS.reduce((a, b) => Math.abs((b[0] || 3e4) - (n || 3e4)) < Math.abs((a[0] || 3e4) - (n || 3e4)) ? b : a)[0]
  return <div className="fogp"><h3>{t(['Sis', 'Fog'])}</h3><div className="chips">{FOGS.map(([v, l]) => <button key={v} className={near === v ? 'on' : ''} onClick={() => put({ fog: v })}>{t(l)}</button>)}</div><p className="tip">{t(['Askerler de sisin arkasını göremez. Görmek için “İçinde yürü”.', 'Soldiers cannot see through it either. Use “Walk inside” to look at it.'])}</p></div>
}
