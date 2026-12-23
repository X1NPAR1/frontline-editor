/** Turns game data into three.js meshes; everything is cached. */
import * as THREE from 'three'
import type { XModel } from '../core/xmodel.ts'
import type { XAnim } from '../core/xanim.ts'
import type { Batch } from '../core/tris.ts'
import { pose, skin } from '../core/pose.ts'
import { call } from './store.ts'
const memo = <T,>(f: (k: string) => Promise<T>) => { const m = new Map<string, Promise<T>>(); return (k: string) => { let p = m.get(k); if (!p) m.set(k, p = f(k)); return p } }
export const getModel = memo<XModel | null>(n => call('model', n)), getAnim = memo<XAnim | null>(n => call('anim', n)), getBuilding = memo<{ batches: Batch[]; box: number[]; models: { m: string; o: number[]; a: number[]; s: number }[] } | null>(n => call('building', n))
let changed = () => { }; export const onAsset = (f: () => void) => { changed = f }
interface Tex { t: THREE.Texture; w: number; h: number; alpha: number; two: boolean }
export const getTex = memo<Tex | null>(async n => {
  const r = await call('tex', n); if (!r) return null; let t: THREE.Texture
  if (r.jpg) { const b = await createImageBitmap(new Blob([r.jpg]), { imageOrientation: 'none' }); t = new THREE.Texture(b as any); t.flipY = false } else { t = new THREE.DataTexture(r.data, r.pw, r.ph) }
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true
  return { t, w: r.w, h: r.h, alpha: r.alpha, two: r.two }
})
const mats = new Map<string, THREE.MeshLambertMaterial>()
/** material that shows a plain colour until the picture arrives */
export function mat(sh: string, texel = false, fade = false, over = 0) {
  const k = sh + texel + fade + over; let m = mats.get(k); if (m) return m
  mats.set(k, m = new THREE.MeshLambertMaterial({ color: 0x8a8578, side: THREE.DoubleSide })); if (fade) { m.transparent = true; m.vertexColors = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -over; m.polygonOffsetUnits = -over * 2 }
  getTex(sh).then(x => { if (!x || !m) return; let t = x.t; if (texel) { t = t.clone(); t.repeat.set(1 / x.w, 1 / x.h); t.needsUpdate = true } m.color.set(0xffffff); m.map = t; if (x.alpha === 1) m.alphaTest = .5; if (x.alpha === 2 && !fade) { m.transparent = true; m.alphaTest = .05 } m.needsUpdate = true; changed() }); return m
}
export function batchGeo(b: Batch) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2)); if (b.col) { const n = b.col.length, c = new Float32Array(n * 4); for (let i = 0; i < n; i++) { c[i * 4] = c[i * 4 + 1] = c[i * 4 + 2] = 1; c[i * 4 + 3] = b.col[i] } g.setAttribute('color', new THREE.BufferAttribute(c, 4)) } return g }
export function batchGroup(l: Batch[], fade = false, over = 1) { const g = new THREE.Group(); for (const b of l) { const f = fade && !!b.col && b.col.some(c => c < .99), m = new THREE.Mesh(batchGeo(b), mat(b.sh, b.texel, f, f || over > 1 ? over : 0)); if (over) m.renderOrder = over; g.add(m) } return g }
export const freeGroup = (g: THREE.Object3D) => g.traverse(o => { const m = o as THREE.Mesh; if (m.geometry && !m.geometry.userData.keep) m.geometry.dispose() })
const protos = new Map<string, Promise<THREE.Group | null>>()
function surfGroup(m: XModel, pos?: Float32Array[], nrm?: Float32Array[]) {
  const g = new THREE.Group(); m.surfs.forEach((s, i) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(pos?.[i] ?? s.pos, 3)); b.setAttribute('normal', new THREE.BufferAttribute(nrm?.[i] ?? s.nrm, 3)); b.setAttribute('uv', new THREE.BufferAttribute(s.uv, 2)); b.setIndex(new THREE.BufferAttribute(s.idx, 1)); b.userData.keep = true; g.add(new THREE.Mesh(b, mat('skins/' + (m.lods[0].skins[i] ?? m.lods[0].skins[0])))) }); return g
}
export function modelGroup(n: string) { let p = protos.get(n); if (!p) protos.set(n, p = getModel(n).then(m => m ? surfGroup(m) : null)); return p.then(g => g?.clone() ?? null) }
/** a whole soldier in the pose of a clip */
export async function actorGroup(models: string[], anim = 'stand_alert_1', frame = 0): Promise<THREE.Group | null> {
  const key = models.join() + anim + '@' + frame; let p = protos.get(key)
  if (!p) protos.set(key, p = (async () => { const ms = (await Promise.all(models.map(getModel))).filter(Boolean) as XModel[], a = await getAnim(anim); if (!ms.length) return null; const body = ms.reduce((x, y) => y.bones.length > x.bones.length ? y : x), P = pose(body, a, frame), g = new THREE.Group(); for (const m of ms) { const s = skin(m, P); g.add(surfGroup(m, s.pos, s.nrm)) } return g })())
  return p.then(g => g?.clone() ?? null)
}
export class ActorPlayer {
  g = new THREE.Group(); private ms: XModel[] = []; private parts: THREE.Group[] = []; private body: XModel | null = null; a: XAnim | null = null
  async load(models: string[]) { this.ms = (await Promise.all(models.map(getModel))).filter(Boolean) as XModel[]; if (!this.ms.length) return; this.body = this.ms.reduce((x, y) => y.bones.length > x.bones.length ? y : x); this.g.clear(); this.parts = this.ms.map(m => { const s = skin(m, pose(this.body!, null, 0)), q = surfGroup(m, s.pos, s.nrm); this.g.add(q); return q }) }
  show(sec: number) { if (!this.body || !this.a) return; const L = Math.max(1, this.a.frames), f = (sec * (this.a.fps || 30)) % L, P = pose(this.body, this.a, f); this.ms.forEach((m, i) => { const s = skin(m, P); this.parts[i].children.forEach((c, k) => { const b = (c as THREE.Mesh).geometry; b.setAttribute('position', new THREE.BufferAttribute(s.pos[k], 3)); b.setAttribute('normal', new THREE.BufferAttribute(s.nrm[k], 3)); b.boundingSphere = null }) }) }
}
// ---- small pictures for the palette
let tr: { r: THREE.WebGLRenderer; s: THREE.Scene; c: THREE.PerspectiveCamera } | null = null, chain: Promise<unknown> = Promise.resolve()
export const thumb = memo<string>(async key => {
  const old = await call('thumb', key); if (old) return old
  const job = chain.then(async () => {
    const i = key.indexOf(':'), k = key.slice(0, i), n = key.slice(i + 1); let g: THREE.Object3D | null = null
    if (k === 'm') g = await modelGroup(n); else if (k === 'a') g = await actorGroup(n.split(',')); else if (k === 'b') { const b = await getBuilding(n); if (b) { g = batchGroup(b.batches); await Promise.all(b.batches.map(q => getTex(q.sh))) } }
    if (!g) return ''
    const names = new Set<string>(); if (k !== 'b') for (const m of k === 'm' ? [n] : n.split(',')) for (const s of (await getModel(m))?.lods[0].skins ?? []) names.add('skins/' + s); await Promise.all([...names].map(getTex)); await new Promise(r => setTimeout(r, 0))
    if (!tr) { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), s = new THREE.Scene(); r.setSize(192, 144); s.add(new THREE.HemisphereLight(0xdfe8f0, 0x6a6255, 2.2)); const d = new THREE.DirectionalLight(0xfff2dc, 2.4); d.position.set(-2, -3, 4); s.add(d); const c = new THREE.PerspectiveCamera(28, 4 / 3, 1, 50000); c.up.set(0, 0, 1); tr = { r, s, c } }
    const b = new THREE.Box3().setFromObject(g), sp = b.getBoundingSphere(new THREE.Sphere()), d = Math.max(4, sp.radius) / Math.sin(14 * Math.PI / 180) * (k === 'b' ? .86 : .95), v = k === 'a' ? new THREE.Vector3(1, -.35, .12) : new THREE.Vector3(.75, -1, .55); tr.c.position.copy(sp.center).add(v.normalize().multiplyScalar(d)); tr.c.lookAt(sp.center); tr.s.add(g); tr.r.render(tr.s, tr.c); tr.s.remove(g); const u = tr.r.domElement.toDataURL('image/webp', .85); call('thumb', key, u); return u
  }).catch(() => ''); chain = job; return job
})
