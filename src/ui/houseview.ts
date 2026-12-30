/** The small 3D picture of the house workshop: turn it with the mouse, look into one storey or at the whole house. */
import { zOf } from '../core/storey.ts'
import * as THREE from 'three'
import { buildHouse, units } from '../core/house.ts'
import { toBatches } from '../core/tris.ts'
import { arc, glow } from '../core/glow.ts'
import type { B6, Fan } from '../core/glow.ts'
import type { Obj } from '../core/schema.ts'
import type { Mark, V3 } from '../core/mapfile.ts'
import { facesIn, ink, inked, side, under, wash } from '../core/facepick.ts'
import type { FaceRef } from '../core/facepick.ts'
import { batchGroup, freeGroup, modelGroup, onAsset } from './assets3d.ts'
const rad = Math.PI / 180
/** a box that shines: a light body and a bright frame, seen through the walls too */
function shine(b: B6, col: string, k: number): THREE.Object3D[] {
  const s = [0, 1, 2].map(i => Math.max(.5, b[i + 3] - b[i])), c = [0, 1, 2].map(i => (b[i] + b[i + 3]) / 2), out: THREE.Object3D[] = [], add = (w: number[], p: number[], o: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w[0], w[1], w[2]), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o * k, depthTest: false, depthWrite: false })); m.userData.o = o * k; m.position.set(p[0], p[1], p[2]); m.renderOrder = 20; out.push(m) }
  // thin strips are the border of a room, flat plates its floor: neither needs a frame
  if (s[2] < 2) { add(s, c, .34); return out } if (s[2] < 5.5 && Math.min(s[0], s[1]) < 3.5) { add(s, c, .95); return out }
  add(s, c, .3); const T = 2.2
  for (let i = 0; i < 3; i++) for (const u of [-1, 1]) for (const v of [-1, 1]) { const w = [T, T, T], p = [...c], a = (i + 1) % 3, d = (i + 2) % 3; w[i] = s[i] + T; p[a] += u * s[a] / 2; p[d] += v * s[d] / 2; add(w, p, .95) }
  return out
}
export interface Hit { p: V3; n: V3; key?: string }
/** how caulk is put on: a whole side with one click, piece by piece, or taken off */
export type InkMode = 'face' | 'pen' | 'off'
const turnTo = (a: number, b: number) => ((b - a + 540) % 360 + 360) % 360 - 180
export class HouseView {
  /** the chosen part, and the one under the mouse */
  hi = new THREE.Group(); hv = new THREE.Group(); goal: { az: number; pol: number } | null = null; born = 0; rc = new THREE.Raycaster()
  onPick: (h: Hit[]) => void = () => {}; onHover: (h: Hit[]) => void = () => {}
  /** caulk painting: the left button paints, the right one turns the house */
  ink: InkMode | null = null; inkL: Mark[] = []; inkF: FaceRef[] = []; pink = new THREE.Group(); onInk: (l: Mark[]) => void = () => {}
  r: THREE.WebGLRenderer; s = new THREE.Scene(); c = new THREE.PerspectiveCamera(38, 1, 4, 20000); g = new THREE.Group(); az = -60; pol = 42; dist = 1200; tgt = new THREE.Vector3(); dirty = true; stop = false; n = 0; ro: ResizeObserver; el: HTMLElement; size = ''
  constructor(el: HTMLElement) {
    this.el = el; this.r = new THREE.WebGLRenderer({ antialias: true }); this.r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); this.r.setClearColor('#1e2220'); el.appendChild(this.r.domElement); this.c.up.set(0, 0, 1)
    const d = new THREE.DirectionalLight(0xfff2dc, 1.9); d.position.set(-2, -3, 4); this.s.add(new THREE.HemisphereLight(0xe8eef4, 0x6d665a, 2.2), d, this.g, this.hi, this.hv, this.pink)
    this.ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; this.r.setSize(w, h); this.c.aspect = w / h; this.c.updateProjectionMatrix(); this.dirty = true }); this.ro.observe(el)
    let drag: { x: number; y: number; b: number; m: number } | null = null, wait = 0; const D = this.r.domElement
    D.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, b: e.button, m: 0 }; D.setPointerCapture(e.pointerId); if (this.ink && !e.button) this.inkAt(e, true) }); D.addEventListener('pointerup', e => { const d = drag; drag = null; if (this.ink) { if (d && !d.b) this.onInk(this.inkL); return } if (d && !d.b && d.m < 5) { this.onPick(this.hit(e)) } }); D.addEventListener('pointerleave', () => { cancelAnimationFrame(wait); this.onHover([]) }); D.addEventListener('contextmenu', e => e.preventDefault())
    D.addEventListener('pointermove', e => { if (!drag) { cancelAnimationFrame(wait); wait = requestAnimationFrame(() => { if (this.stop || drag) return; if (this.ink) { D.style.cursor = 'crosshair'; this.inkSee(e); return } const q = this.hit(e); D.style.cursor = q.length ? 'pointer' : ''; this.onHover(q) }); return } if (this.ink && !drag.b) { if (this.ink === 'face') return; const n = Math.min(24, Math.max(1, Math.ceil(Math.hypot(e.clientX - drag.x, e.clientY - drag.y) / 7))), [x0, y0] = [drag.x, drag.y]; for (let i = 1; i <= n; i++) this.inkAt({ clientX: x0 + (e.clientX - x0) * i / n, clientY: y0 + (e.clientY - y0) * i / n }, false); drag.x = e.clientX; drag.y = e.clientY; return } drag.m += Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y); if (drag.m < 5) { drag.x = e.clientX; drag.y = e.clientY; return } this.goal = null; const x = e.clientX - drag.x, y = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; if (drag.b === (this.ink ? 1 : 2)) { const k = this.dist / 900, a = this.az * rad; this.tgt.x += (Math.sin(a) * x + Math.cos(a) * y * -1) * k; this.tgt.y += (-Math.cos(a) * x - Math.sin(a) * y) * k } else { this.az -= x * .4; this.pol = Math.max(4, Math.min(88, this.pol + y * .35)) } this.dirty = true })
    D.addEventListener('wheel', e => { e.preventDefault(); this.dist = Math.max(180, Math.min(5000, this.dist * (e.deltaY > 0 ? 1.12 : .89))); this.dirty = true }, { passive: false })
    onAsset(() => { this.dirty = true }); const loop = () => { if (this.stop) return; this.step(); if (this.dirty) { this.dirty = false; this.draw() } requestAnimationFrame(loop) }; loop()
  }
  /** turns towards the goal and lets a new choice flash */
  step() {
    const G = this.goal; if (G) { const a = turnTo(this.az, G.az), p = G.pol - this.pol; if (Math.abs(a) < .4 && Math.abs(p) < .4) { this.az = G.az; this.pol = G.pol; this.goal = null } else { this.az += a * .16; this.pol += p * .16 } this.dirty = true }
    const t = (performance.now() - this.born) / 1000; if (this.born) { const k = t > 1.8 ? 1 : 1 + .75 * Math.cos(t * 10) * (1 - t / 1.8); for (const c of this.hi.children) if (c.userData.o) ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = Math.min(1, c.userData.o * k); if (t > 1.8) this.born = 0; this.dirty = true }
  }
  look(az: number, pol = this.pol) { this.goal = { az, pol } }
  /** the wall on this side is brought to the front when it cannot be seen */
  face(yaw: number) { const d = turnTo(this.az, yaw); if (Math.abs(d) > 55 || this.pol > 60) this.look(yaw - Math.sign(d || 1) * 28, Math.min(this.pol, 34)) }
  /** the surfaces under the mouse, the nearest first; a window or a doorway counts as closed and names its part of the wall */
  hit(e: { clientX: number; clientY: number }): Hit[] {
    const b = this.r.domElement.getBoundingClientRect(); this.c.updateMatrixWorld(); this.rc.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.c)
    return this.rc.intersectObject(this.g, true).filter(i => i.face).slice(0, 12).map(q => { const n = q.face!.normal.clone().transformDirection(q.object.matrixWorld); if (n.dot(this.rc.ray.direction) > 0) n.negate(); return { p: [q.point.x, q.point.y, q.point.z], n: [n.x, n.y, n.z], key: q.object.userData.key } })
  }
  /** the pieces under the mouse, or the whole side */
  inkHit(e: { clientX: number; clientY: number }): FaceRef[] { const h = this.hit(e).find(q => !q.key); if (!h) return []; const f = under(this.inkF, h.p, h.n); return this.ink === 'face' ? side(this.inkF, f) : f }
  inkAt(e: { clientX: number; clientY: number }, first: boolean) {
    const f = this.inkHit(e); if (!f.length) return; const was = this.inkL, on = inked(f, was).length === f.length
    this.inkL = this.ink === 'off' || this.ink === 'face' && first && on ? wash(was, f) : ink(was, f); if (this.inkL.length !== was.length) this.inkShow()
  }
  /** the faces one click would take shine */
  inkSee(e: { clientX: number; clientY: number }) { const f = this.inkHit(e); this.mark('hv', []); if (f.length) this.hv.add(this.sheet(f, '#8fd0ff', .45)); this.dirty = true }
  sheet(f: FaceRef[], col: string, o: number) { const v: number[] = []; for (const q of f) for (let i = 1; i + 1 < q.v.length; i++) for (const p of [q.v[0], q.v[i], q.v[i + 1]]) v.push(p[0] + q.n[0] * .6, p[1] + q.n[1] * .6, p[2] + q.n[2] * .6); return new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3)), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false })) }
  inkShow() { for (const c of this.pink.children as THREE.Mesh[]) { c.geometry.dispose(); (c.material as THREE.Material).dispose() } this.pink.clear(); if (this.ink) { const f = inked(this.inkF, this.inkL); if (f.length) this.pink.add(this.sheet(f, '#ff4fa3', .8)) } this.dirty = true }
  mark(g: 'hi' | 'hv', b: B6[], fan: Fan[] = [], flash = false) {
    const G = this[g]; for (const c of G.children as THREE.Mesh[]) { c.geometry.dispose(); (c.material as THREE.Material).dispose() } G.clear(); const col = g === 'hi' ? '#ffc63d' : '#8fd0ff'
    for (const q of b) G.add(...shine(q, col, g === 'hi' ? 1 : .55))
    // how far the door opens, on the floor
    for (const q of fan) { const P = arc(q, 24), v: number[] = []; for (let i = 0; i + 1 < P.length; i++) v.push(q.p[0], q.p[1], q.p[2] + 3, P[i][0], P[i][1], q.p[2] + 3, P[i + 1][0], P[i + 1][1], q.p[2] + 3); const m = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3)), new THREE.MeshBasicMaterial({ color: '#7fe08a', transparent: true, opacity: .55, side: THREE.DoubleSide, depthTest: false, depthWrite: false })); m.renderOrder = 19; G.add(m) }
    if (flash) this.born = performance.now(); this.dirty = true
  }
  draw() { const a = this.az * rad, p = this.pol * rad; this.c.position.set(this.tgt.x + Math.cos(a) * Math.cos(p) * this.dist, this.tgt.y + Math.sin(a) * Math.cos(p) * this.dist, this.tgt.z + Math.sin(p) * this.dist); this.c.lookAt(this.tgt); this.r.render(this.s, this.c) }
  /** floor -1 shows the whole house */
  show(o: Obj, floor: number) {
    if (this.ink) { this.inkL = o.d.caulk ?? []; o = { ...o, d: { ...o.d, caulk: undefined } } }
    const h = buildHouse(o), n = ++this.n, g = new THREE.Group(), all = floor < 0, key = [o.d.w, o.d.l, o.d.fl, floor, o.d.annex?.w, o.d.annex?.l, o.d.annex?.side].join()
    g.add(batchGroup(toBatches([...h.prims.filter(b => all || (b.lvl ?? 0) <= floor), ...h.doors.filter(d => all || d.mid[2] < zOf(o, floor + 1) - 20).flatMap(d => d.prims)])))
    this.inkF = this.ink ? facesIn(h.prims.filter(b => all || (b.lvl ?? 0) <= floor)) : []; this.inkShow()
    for (const m of h.props) if (all || m.p[2] < zOf(o, floor + 1) - 12) modelGroup(m.model).then(x => { if (!x || this.n !== n) return; x.position.set(...m.p); x.rotation.set(m.ang[2] * rad, m.ang[0] * rad, m.ang[1] * rad, 'ZYX'); g.add(x); this.dirty = true })
    // openings take the mouse although there is nothing to see in them
    for (const k of [...h.wins.map(w => w.key), ...h.gaps.map(q => q.key)]) for (const b of glow(o, h, k[0] === 'i' ? { t: 'hole', f: +k.split('-')[1], id: +k.split('-')[2] } : { t: 'bay', k })) if (all || b[2] < zOf(o, floor + 1) - 12) { const m = new THREE.Mesh(new THREE.BoxGeometry(b[3] - b[0], b[4] - b[1], b[5] - b[2]), new THREE.MeshBasicMaterial({ visible: false })); m.position.set((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2); m.userData.key = k; g.add(m) }
    freeGroup(this.g); this.g.clear(); this.g.add(g); if (this.size !== key) { this.size = key; const U = units(o), X = [Math.min(...U.map(u => u.x - u.w / 2)), Math.max(...U.map(u => u.x + u.w / 2))], Y = [Math.min(...U.map(u => u.y - u.l / 2)), Math.max(...U.map(u => u.y + u.l / 2))]; this.tgt.set((X[0] + X[1]) / 2, (Y[0] + Y[1]) / 2, all ? o.d.fl * 68 : floor * 136 + 30); this.dist = Math.hypot(X[1] - X[0], Y[1] - Y[0], all ? o.d.fl * 136 + 120 : 90) * 1.8 * Math.max(1, 1.12 / this.c.aspect); if (!all) this.pol = Math.max(this.pol, 52) } this.dirty = true
  }
  dispose() { this.stop = true; this.ink = null; this.inkShow(); this.n++; this.mark('hi', []); this.mark('hv', []); this.ro.disconnect(); freeGroup(this.g); this.r.dispose(); this.r.forceContextLoss(); this.r.domElement.remove() }
}
