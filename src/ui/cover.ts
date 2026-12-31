/** The picture of a mission on the start screen: taken from the map itself when it is saved, and once after it was opened. */
import { call, get } from './store.ts'
let wait: ReturnType<typeof setTimeout> | undefined
const calm = () => { const s = get(); return s.view === 'map' && !s.modal && !s.shop && !s.walk && !s.scn }
/** a night map stays a night map, but one can see it on the card */
async function lit(b: string) {
  const i = new Image(); i.src = 'data:image/jpeg;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d')!; x.drawImage(i, 0, 0, 32, 18); const d = x.getImageData(0, 0, 32, 18).data; let m = 0; for (let k = 0; k < d.length; k += 4) m += d[k] * .3 + d[k + 1] * .6 + d[k + 2] * .1; m /= d.length / 4
  if (m > 62 || m < 1) return b; x.filter = `brightness(${Math.min(3.2, 68 / m).toFixed(2)})`; x.drawImage(i, 0, 0); return c.toDataURL('image/jpeg', .84).split(',')[1]
}
async function take(file: string) {
  const S = (window as any).feScene, s = get(); if (!S || s.file !== file || !S.W) return
  const H = s.p.objs.filter(o => !o.hidden && (o.t === 'house' || o.t === 'building')), L = H.length ? H : s.p.objs.filter(o => o.t !== 'edge'); if (!L.length) return
  const mid = (k: number) => { const v = L.map(o => o.p[k]).sort((a, b) => a - b); return v[v.length >> 1] }, c = [mid(0), mid(1), mid(2)], far = L.map(o => Math.hypot(o.p[0] - c[0], o.p[1] - c[1])).sort((a, b) => a - b), R = Math.min(2600, Math.max(560, far[Math.floor((far.length - 1) * .6)] ?? 0))
  const pl = s.p.objs.find(o => o.t === 'player'), az = pl ? pl.yaw + 180 + 25 : 215
  try { await call('coverSave', file, await lit(S.snapshot(c[0], c[1], c[2] + 40, R * 1.7, az, 27, true))) } catch (e) { console.warn('cover', e) }
}
export function coverSoon(file: string, ms: number, fresh = false) {
  clearTimeout(wait); if (!file) return; let tries = 0
  const go = async () => { if (get().file !== file) return; if (!calm()) { if (tries++ < 20) wait = setTimeout(go, 3000); return } if (fresh && await call('coverHas', file)) return; await take(file) }
  wait = setTimeout(go, ms)
}
