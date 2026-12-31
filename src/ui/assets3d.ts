/** Turns game data into three.js meshes; everything is cached. */
import * as THREE from 'three'
import type { XModel } from '../core/xmodel.ts'
import type { XAnim } from '../core/xanim.ts'
import { fixedScene, stageOf, startOf } from '../core/scenes.ts'
import type { Scene, Start } from '../core/scenes.ts'
import type { Batch } from '../core/tris.ts'
import type { Mesh } from '../core/base.ts'
import { pose, skin } from '../core/pose.ts'
import { toBatches } from '../core/tris.ts'
import { BUILT, builtBrushes } from '../core/built.ts'
import { buildHouse, kit } from '../core/house.ts'
import { campPrims } from '../core/camp.ts'
import { PRESET_HOUSES } from '../core/presets.ts'
import { Ground, lineCards, rowModels, wallBrushes } from '../core/world.ts'
import { newProject } from '../core/defaults.ts'
import { LINES, type Obj } from '../core/schema.ts'
import { call } from './store.ts'
import { gameLight } from './livelight.ts'
const memo = <T,>(f: (k: string) => Promise<T>) => { const m = new Map<string, Promise<T>>(); return (k: string) => { let p = m.get(k); if (!p) { m.set(k, p = f(k)); going++; const end = () => { going-- }; p.then(end, end) } return p } }
let going = 0
/** waits until every model and picture asked for is there */
export async function quiet(most = 8000) { for (let t = 0, still = 0; t < most && still < 4; t += 50) { await new Promise(r => setTimeout(r, 50)); still = going ? 0 : still + 1 } }
export const getModel = memo<XModel | null>(n => call('model', n)), getAnim = memo<XAnim | null>(n => call('anim', n)), getBuilding = memo<{ batches: Batch[]; box: number[]; models: { m: string; o: number[]; a: number[]; s: number }[]; nodes: number[][]; doors: number; doorAt: number[][]; covers: any[] } | null>(n => call('building', n))
/** what is needed to find the places for men in a building of the game */
export const stockData = memo<any>(n => call('stock', n))
let changed = () => { }; export const onAsset = (f: () => void) => { changed = f }
interface Tex { t: THREE.Texture; w: number; h: number; alpha: number; two: boolean }
export const getTex = memo<Tex | null>(async n => {
  const r = n && await call('tex', n); if (!r) return null; let t: THREE.Texture
  if (r.jpg) { const b = await createImageBitmap(new Blob([r.jpg]), { imageOrientation: 'none' }); t = new THREE.Texture(b as any); t.flipY = false } else { t = new THREE.DataTexture(r.data, r.pw, r.ph) }
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true
  return { t, w: r.w, h: r.h, alpha: r.alpha, two: r.two }
})
const mats = new Map<string, THREE.MeshLambertMaterial>()
/** material that shows a plain colour until the picture arrives */
export function mat(sh: string, texel = false, fade = false, over = 0, /** seen from its front only, as in the game: two faces back to back on one place would flicker */ front = false) {
  const k = sh + texel + fade + over + front; let m = mats.get(k); if (m) return m
  mats.set(k, m = gameLight(new THREE.MeshLambertMaterial({ color: 0x8a8578, side: THREE.DoubleSide }))); if (fade) { m.transparent = true; m.vertexColors = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -over; m.polygonOffsetUnits = -over * 2 }
  getTex(sh).then(x => { if (!x || !m) return; let t = x.t; if (texel) { t = t.clone(); t.repeat.set(1 / x.w, 1 / x.h); t.needsUpdate = true } m.color.set(0xffffff); m.map = t; if (x.alpha === 1) m.alphaTest = .5; if (x.alpha === 2 && !fade) { m.transparent = true; m.alphaTest = .05; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -1 - over; m.polygonOffsetUnits = -4 - over * 2 } if (front && !x.two) m.side = THREE.FrontSide; m.needsUpdate = true; changed() }); return m
}
/** picture times the light the original map was built with */
const lmats = new Map<string, THREE.ShaderMaterial>(), white = new THREE.DataTexture(new Uint8Array([150, 146, 138, 255]), 1, 1); white.needsUpdate = true
export function clearLight() { for (const m of lmats.values()) { m.uniforms.lm.value?.dispose?.(); m.dispose() } lmats.clear() }
export function lightMat(sh: string, lm: number, pages: THREE.Texture[]) {
  const k = sh + '|' + lm; let m = lmats.get(k); if (m) return m
  lmats.set(k, m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, clipping: true, uniforms: { map: { value: white }, lm: { value: pages[lm] ?? null }, has: { value: lm >= 0 && pages[lm] ? 1 : 0 }, at: { value: 0 } },
    vertexShader: '#include <clipping_planes_pars_vertex>\nattribute vec2 uv1; attribute vec4 tint; varying vec2 a; varying vec2 b; varying vec4 c; void main() { a = uv; b = uv1; c = tint; vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <clipping_planes_vertex>\n}',
    fragmentShader: '#include <clipping_planes_pars_fragment>\nuniform sampler2D map; uniform sampler2D lm; uniform float has; uniform float at; varying vec2 a; varying vec2 b; varying vec4 c; void main() {\n#include <clipping_planes_fragment>\n vec4 t = texture2D(map, a); t.rgb = pow(t.rgb, vec3(1. / 2.2)); if (t.a < at) discard; vec3 l = has > .5 ? texture2D(lm, b).rgb * 2. : max(c.rgb, vec3(.25)) * 1.4; gl_FragColor = vec4(t.rgb * l, t.a * c.a); }' }))
  getTex(sh).then(x => { if (!x || !m) return; m.uniforms.map.value = x.t; if (x.alpha === 1) m.uniforms.at.value = .5; if (x.alpha === 2) { m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2 } m.needsUpdate = true; changed() }); return m
}
export function lightGroup(l: Mesh[], pages: THREE.Texture[]) {
  const g = new THREE.Group(); for (const q of l) { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(q.pos, 3)); b.setAttribute('uv', new THREE.BufferAttribute(q.uv, 2)); b.setAttribute('uv1', new THREE.BufferAttribute(q.uv1, 2)); b.setAttribute('tint', new THREE.BufferAttribute(q.col, 4, true)); b.setIndex(new THREE.BufferAttribute(q.idx, 1)); let fade = false; for (let i = 3; i < q.col.length; i += 4) if (q.col[i] < 250) { fade = true; break } let m = lightMat(q.sh, q.lm, pages); if (fade && !m.transparent) { m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2 } const o = new THREE.Mesh(b, m); o.renderOrder = fade ? 1 : /decal/.test(q.sh) ? 2 : 0; o.userData.m = q; g.add(o) } return g
}
export const lightTex = (d: Uint8Array) => { const t = new THREE.DataTexture(d, 512, 512); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t }
export function batchGeo(b: Batch) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2)); if (b.col) { const n = b.col.length, c = new Float32Array(n * 4); for (let i = 0; i < n; i++) { c[i * 4] = c[i * 4 + 1] = c[i * 4 + 2] = 1; c[i * 4 + 3] = b.col[i] } g.setAttribute('color', new THREE.BufferAttribute(c, 4)) } return g }
export function batchGroup(l: Batch[], fade = false, over = 1, front = false) { const g = new THREE.Group(); for (const b of l) { const f = fade && !!b.col && b.col.some(c => c < .99), m = new THREE.Mesh(batchGeo(b), mat(b.sh, b.texel, f, f || over > 1 ? over : 0, front)); if (over) m.renderOrder = over; g.add(m) } return g }
export const freeGroup = (g: THREE.Object3D) => g.traverse(o => { const m = o as THREE.Mesh; if (m.geometry && !m.geometry.userData.keep) m.geometry.dispose() })
const protos = new Map<string, Promise<THREE.Group | null>>()
function surfGroup(m: XModel, pos?: Float32Array[], nrm?: Float32Array[]) {
  const g = new THREE.Group(); m.surfs.forEach((s, i) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(pos?.[i] ?? s.pos, 3)); b.setAttribute('normal', new THREE.BufferAttribute(nrm?.[i] ?? s.nrm, 3)); b.setAttribute('uv', new THREE.BufferAttribute(s.uv, 2)); b.setIndex(new THREE.BufferAttribute(s.idx, 1)); b.userData.keep = true; g.add(new THREE.Mesh(b, mat('skins/' + (m.lods[0].skins[i] ?? m.lods[0].skins[0])))) }); return g
}
export function modelGroup(n: string) { let p = protos.get(n); if (!p) protos.set(n, p = getModel(n).then(m => m ? surfGroup(m) : null)); return p.then(g => g?.clone() ?? null) }
/** a whole soldier in the pose of a clip */
export async function actorGroup(all: string[], anim = 'patrolstand_idle', frame = 0): Promise<THREE.Group | null> {
  const models = all.filter(m => !m.startsWith('gun:')), gun = all.find(m => m.startsWith('gun:'))?.slice(4)
  const key = all.join() + anim + '@' + frame; let p = protos.get(key)
  if (!p) protos.set(key, p = (async () => { const ms = (await Promise.all(models.map(getModel))).filter(Boolean) as XModel[], a = await getAnim(anim); if (!ms.length) return null; const body = ms.reduce((x, y) => y.bones.length > x.bones.length ? y : x), P = pose(body, a, frame), g = new THREE.Group(); for (const m of ms) { const s = skin(m, P); g.add(surfGroup(m, s.pos, s.nrm)) } const h = P.get('tag_weapon_right'), w = gun && h ? await modelGroup(gun) : null; if (w && h) { w.position.set(...h.p); w.quaternion.set(...h.r); g.add(w) } return g })())
  return p.then(g => g?.clone() ?? null)
}
/** a scene of the original missions as it plays in the game: every man, the table and the parachute on their own places. `men`: the models of each man */
export async function sceneGroup(S: Scene, men: string[][]): Promise<THREE.Group> {
  const G = new THREE.Group(), T = S.roles.map(async r => startOf(await getAnim(r.loop[0]))), all = await Promise.all(T), rad = Math.PI / 180, W = new Map([false, true].map(f => { const i = S.roles.flatMap((r, k) => !!r.fig === f ? [k] : []); return [f, stageOf(i.map(k => S.roles[k].loop[0]), i.map(k => all[k]), !!S.chute, fixedScene(S))] as const }))
  const put = (x: THREE.Object3D | null, w: ReturnType<typeof stageOf>, at?: Start) => { if (!x) return; const q = new THREE.Group(); q.position.set(...w.p); q.rotation.z = w.yaw * rad; if (at) { x.position.set(at.p[0], at.p[1], at.p[2]); x.rotation.z = at.yaw * rad } q.add(x); G.add(q) }
  await Promise.all(S.roles.map(async (r, i) => { const w = W.get(!!r.fig)!, gun = men[i].find(m => m.startsWith('gun:'))?.slice(4); put(await actorGroup(men[i].filter(m => !r.bare || !m.startsWith('gun:')), r.loop[0]), w, all[i])
    if (r.loop.includes('pisser_pissidle') && gun) { const [b, x] = await Promise.all([getModel('piss_sequence_gunpose').then(m => m?.bones.find(q => q.name.toLowerCase() === 'tag_gun')), modelGroup(gun)]); if (b && x) { x.position.set(...b.wpos); x.quaternion.set(...b.wrot); put(x, w) } } }))
  const w = W.get(false)!; for (const m of S.props ?? []) { const x = await modelGroup(m), b = S.tag && (await getModel(S.tag[0]))?.bones.find(q => q.name.toLowerCase() === S.tag![1].toLowerCase()); if (x && b) { x.position.set(...b.wpos); x.quaternion.set(...b.wrot) } put(x, w) }
  if (S.chute) { const a = `hanginggear_${S.chute}_idle`; put(await actorGroup([`parachute_animrig_${S.chute}guy`], a), w, startOf(await getAnim(a))) }
  return G
}
export class ActorPlayer {
  g = new THREE.Group(); private ms: XModel[] = []; private parts: THREE.Group[] = []; private body: XModel | null = null; a: XAnim | null = null
  async load(models: string[]) { this.ms = (await Promise.all(models.map(getModel))).filter(Boolean) as XModel[]; if (!this.ms.length) return; this.body = this.ms.reduce((x, y) => y.bones.length > x.bones.length ? y : x); this.g.clear(); this.parts = this.ms.map(m => { const s = skin(m, pose(this.body!, null, 0)), q = surfGroup(m, s.pos, s.nrm); this.g.add(q); return q }) }
  show(sec: number) { if (!this.body || !this.a) return; const L = Math.max(1, this.a.frames), f = (sec * (this.a.fps || 30)) % L, P = pose(this.body, this.a, f); this.ms.forEach((m, i) => { const s = skin(m, P); this.parts[i].children.forEach((c, k) => { const b = (c as THREE.Mesh).geometry; b.setAttribute('position', new THREE.BufferAttribute(s.pos[k], 3)); b.setAttribute('normal', new THREE.BufferAttribute(s.nrm[k], 3)); b.boundingSphere = null }) }) }
}
// ---- small pictures for the palette
/** a short piece of a wall, a fence or a row */
async function lineGroup(line: string) {
  const L = LINES[line], w = L.group === 'card' ? 260 : ['trees', 'bushes'].includes(line) ? 300 : 118, o = { id: 't', t: 'wall', name: '', p: [0, 0, 0], yaw: 0, d: { line, h: L.h || 48, pts: [[-w, 0], [w, 0]] } } as unknown as Obj, gr = new Ground(newProject('t', 32)), G = new THREE.Group(), b = toBatches(L.group === 'card' ? lineCards(o, gr) : L.group === 'wall' ? wallBrushes(o, gr) : [])
  if (b.length) { G.add(batchGroup(b)); await Promise.all(b.map(q => getTex(q.sh))) }
  for (const m of L.group === 'card' ? [] : rowModels(o, gr)) { const x = await modelGroup(m.model); if (!x) continue; await Promise.all(((await getModel(m.model))?.lods[0].skins ?? []).map(s => getTex('skins/' + s))); x.position.set(...m.p); x.rotation.set(m.ang[2] * Math.PI / 180, m.ang[0] * Math.PI / 180, m.ang[1] * Math.PI / 180, 'ZYX'); x.scale.setScalar(m.scale); G.add(x) }
  await new Promise(r => setTimeout(r, 0)); return G
}
let tr: { r: THREE.WebGLRenderer; s: THREE.Scene; c: THREE.PerspectiveCamera } | null = null, chain: Promise<unknown> = Promise.resolve()
/** houses of the user that have a picture, by its key */
export const houseThumbs = new Map<string, Record<string, any>>()
export const thumb = memo<string>(async key => {
  const old = await call('thumb', key); if (old) return old
  const job = chain.then(async () => {
    const i = key.indexOf(':'), k = key.slice(0, i), n = key.slice(i + 1); let g: THREE.Object3D | null = null
    if (k === 'm' && BUILT[n]) { const b = toBatches(builtBrushes({ model: n, p: [0, 0, 0], ang: [0, 0, 0] } as any, kit('stone').trim)); g = batchGroup(b); await Promise.all(b.map(q => getTex(q.sh))) } else if (k === 'm') g = await modelGroup(n); else if (k === 'a') g = await actorGroup(n.split(',')); else if (k === 'h' || k === 'u') { const h = buildHouse({ id: 't', t: 'house', name: '', p: [0, 0, 0], yaw: 0, d: k === 'u' ? houseThumbs.get(key)! : PRESET_HOUSES.find(q => q.id === n)!.d }), b = toBatches([...h.prims, ...h.doors.flatMap(d => d.prims)]); g = batchGroup(b); await Promise.all(b.map(q => getTex(q.sh))) } else if (k === 'b') { const b = await getBuilding(n); if (b) { g = batchGroup(b.batches, false, 1, true); await Promise.all(b.batches.map(q => getTex(q.sh))) } } else if (k === 'c') { const b = toBatches(campPrims({ d: { look: n } }, true)); g = batchGroup(b); await Promise.all(b.map(q => getTex(q.sh))) } else if (k === 'l') g = await lineGroup(n)
    if (!g) return ''
    const names = new Set<string>(); if (k !== 'b' && k !== 'h' && k !== 'u' && k !== 'l' && k !== 'c' && !BUILT[n]) for (const m of k === 'm' ? [n] : n.split(',')) for (const s of (await getModel(m.replace('gun:', '')))?.lods[0].skins ?? []) names.add('skins/' + s); await Promise.all([...names].map(getTex)); await new Promise(r => setTimeout(r, 0))
    if (!tr) { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), s = new THREE.Scene(); r.setSize(192, 144); s.add(new THREE.HemisphereLight(0xdfe8f0, 0x6a6255, 2.2)); const d = new THREE.DirectionalLight(0xfff2dc, 2.4); d.position.set(-2, -3, 4); s.add(d); const c = new THREE.PerspectiveCamera(28, 4 / 3, 1, 50000); c.up.set(0, 0, 1); tr = { r, s, c } }
    const b = new THREE.Box3().setFromObject(g), sp = b.getBoundingSphere(new THREE.Sphere()), d = Math.max(4, sp.radius) / Math.sin(14 * Math.PI / 180) * (k === 'b' || k === 'h' || k === 'u' ? .8 : k === 'l' ? .72 : .95), v = k === 'a' ? new THREE.Vector3(1, -.35, .12) : k === 'l' ? new THREE.Vector3(.4, -1, .28) : new THREE.Vector3(.75, -1, .55); tr.c.position.copy(sp.center).add(v.normalize().multiplyScalar(d)); tr.c.lookAt(sp.center); if (k === 'a') { b.setFromObject(g.children.length > 1 ? g : g); const z = Math.max(60, b.max.z - Math.max(-4, b.min.z)); sp.center.z = z / 2 + .5; tr.r.setSize(144, 172); tr.c.aspect = 144 / 172; tr.c.position.copy(sp.center).add(v.normalize().multiplyScalar(z * .54 / Math.tan(14 * Math.PI / 180))) } else { tr.r.setSize(192, 144); tr.c.aspect = 4 / 3 } tr.c.updateProjectionMatrix(); tr.c.lookAt(sp.center); tr.s.add(g); tr.r.render(tr.s, tr.c); tr.s.remove(g); const u = tr.r.domElement.toDataURL('image/webp', .85); call('thumb', key, u); return u
  }).catch(() => ''); chain = job; return job
})
