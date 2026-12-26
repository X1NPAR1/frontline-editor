/** The small 3D picture of the house workshop: turn it with the mouse, look into one storey or at the whole house. */
import * as THREE from 'three'
import { buildHouse, units } from '../core/house.ts'
import { toBatches } from '../core/tris.ts'
import type { Obj } from '../core/schema.ts'
import { batchGroup, freeGroup, modelGroup, onAsset } from './assets3d.ts'
const rad = Math.PI / 180
export class HouseView {
  r: THREE.WebGLRenderer; s = new THREE.Scene(); c = new THREE.PerspectiveCamera(38, 1, 4, 20000); g = new THREE.Group(); az = -60; pol = 42; dist = 1200; tgt = new THREE.Vector3(); dirty = true; stop = false; n = 0; ro: ResizeObserver; el: HTMLElement; size = ''
  constructor(el: HTMLElement) {
    this.el = el; this.r = new THREE.WebGLRenderer({ antialias: true }); this.r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); this.r.setClearColor('#1b2025'); el.appendChild(this.r.domElement); this.c.up.set(0, 0, 1)
    const d = new THREE.DirectionalLight(0xfff2dc, 1.9); d.position.set(-2, -3, 4); this.s.add(new THREE.HemisphereLight(0xe8eef4, 0x6d665a, 2.2), d, this.g)
    this.ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; this.r.setSize(w, h); this.c.aspect = w / h; this.c.updateProjectionMatrix(); this.dirty = true }); this.ro.observe(el)
    let drag: { x: number; y: number; b: number } | null = null; const D = this.r.domElement
    D.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, b: e.button }; D.setPointerCapture(e.pointerId) }); D.addEventListener('pointerup', () => { drag = null }); D.addEventListener('contextmenu', e => e.preventDefault())
    D.addEventListener('pointermove', e => { if (!drag) return; const x = e.clientX - drag.x, y = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; if (drag.b === 2) { const k = this.dist / 900, a = this.az * rad; this.tgt.x += (Math.sin(a) * x + Math.cos(a) * y * -1) * k; this.tgt.y += (-Math.cos(a) * x - Math.sin(a) * y) * k } else { this.az -= x * .4; this.pol = Math.max(4, Math.min(88, this.pol + y * .35)) } this.dirty = true })
    D.addEventListener('wheel', e => { e.preventDefault(); this.dist = Math.max(180, Math.min(5000, this.dist * (e.deltaY > 0 ? 1.12 : .89))); this.dirty = true }, { passive: false })
    onAsset(() => { this.dirty = true }); const loop = () => { if (this.stop) return; if (this.dirty) { this.dirty = false; this.draw() } requestAnimationFrame(loop) }; loop()
  }
  draw() { const a = this.az * rad, p = this.pol * rad; this.c.position.set(this.tgt.x + Math.cos(a) * Math.cos(p) * this.dist, this.tgt.y + Math.sin(a) * Math.cos(p) * this.dist, this.tgt.z + Math.sin(p) * this.dist); this.c.lookAt(this.tgt); this.r.render(this.s, this.c) }
  /** floor -1 shows the whole house */
  show(o: Obj, floor: number) {
    const h = buildHouse(o), n = ++this.n, g = new THREE.Group(), all = floor < 0, key = [o.d.w, o.d.l, o.d.fl, floor, o.d.annex?.w, o.d.annex?.l, o.d.annex?.side].join()
    g.add(batchGroup(toBatches([...h.prims.filter(b => all || (b.lvl ?? 0) <= floor), ...h.doors.filter(d => all || d.mid[2] < (floor + 1) * 136 - 20).flatMap(d => d.prims)])))
    for (const m of h.props) if (all || m.p[2] < (floor + 1) * 136 - 12) modelGroup(m.model).then(x => { if (!x || this.n !== n) return; x.position.set(...m.p); x.rotation.set(m.ang[2] * rad, m.ang[0] * rad, m.ang[1] * rad, 'ZYX'); g.add(x); this.dirty = true })
    freeGroup(this.g); this.g.clear(); this.g.add(g); if (this.size !== key) { this.size = key; const U = units(o), X = [Math.min(...U.map(u => u.x - u.w / 2)), Math.max(...U.map(u => u.x + u.w / 2))], Y = [Math.min(...U.map(u => u.y - u.l / 2)), Math.max(...U.map(u => u.y + u.l / 2))]; this.tgt.set((X[0] + X[1]) / 2, (Y[0] + Y[1]) / 2, all ? o.d.fl * 68 : floor * 136 + 30); this.dist = Math.hypot(X[1] - X[0], Y[1] - Y[0], all ? o.d.fl * 136 + 120 : 90) * 1.8 * Math.max(1, 1.12 / this.c.aspect); if (!all) this.pol = Math.max(this.pol, 52) } this.dirty = true
  }
  dispose() { this.stop = true; this.n++; this.ro.disconnect(); freeGroup(this.g); this.r.dispose(); this.r.forceContextLoss(); this.r.domElement.remove() }
}
