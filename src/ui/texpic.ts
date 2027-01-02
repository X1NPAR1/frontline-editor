/** Small pictures of the surfaces of the game for the panels. Each is made once, and never while somebody waits. */
import { call } from './store.ts'
const SIDE = 256, done = new Map<string, string>(), asked = new Map<string, Promise<string>>()
const key = (sh: string, clear: boolean) => (clear ? 'c:' : '') + sh
/** the picture when it is there already */
export const texSeen = (sh: string, clear = false) => done.get(key(sh, clear)) ?? ''
/** `clear`: what can be seen through stays so */
export function texPic(sh: string, clear = false): Promise<string> {
  const k = key(sh, clear), was = asked.get(k); if (was) return was
  const p = (async () => {
    const r: any = await call('tex', sh); if (!r) return ''; const full = r.jpg ? await createImageBitmap(new Blob([r.jpg])) : await createImageBitmap(new ImageData(opaque(r.data, clear), r.pw, r.ph))
    const f = Math.min(1, SIDE / Math.max(full.width, full.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(full.width * f)); c.height = Math.max(1, Math.round(full.height * f)); const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(full, 0, 0, c.width, c.height); full.close()
    const b = await new Promise<Blob | null>(ok => c.toBlob(ok, clear ? 'image/png' : 'image/jpeg', .9)), u = b ? URL.createObjectURL(b) : ''; done.set(k, u); return u
  })().catch(() => { asked.delete(k); return '' }); asked.set(k, p); return p
}
const opaque = (d: Uint8Array, clear: boolean) => { const o = new Uint8ClampedArray(d); if (!clear) for (let i = 3; i < o.length; i += 4) o[i] = 255; return o }
