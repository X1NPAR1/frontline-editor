/** The light of the game in the 3D view: shadows of the sun, the open sky and the nearest lamps. The numbers are those of core/lightsum.ts. */
import * as THREE from 'three'
import { AMB, LAMP, SKY, SKYDIRS, SUN, lampReach, nearLamps } from '../core/lightsum.ts'
import { lampAt } from '../core/lamps.ts'
import type { Obj, Project } from '../core/schema.ts'
export interface LampIn { p: [number, number, number]; power: number; color: string }
interface LampOut { id: string; p: number[]; power: number; color: string }
const POOL = 6, raw = (c: THREE.Color, h: string) => c.setRGB(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number])
/** Teaches a material the sum of the game. It only holds where the sky lights are there: houses in the workshop and small pictures stay as they were. */
export function gameLight(m: THREE.MeshLambertMaterial) {
  m.onBeforeCompile = sh => {
    const RE = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );', T = THREE.ShaderChunk.lights_fragment_begin, i = T.indexOf('NUM_SPOT_LIGHTS'), j = T.indexOf('NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), ours = (a: string) => `\n#if NUM_DIR_LIGHT_SHADOWS > 3\n${a}\n#else\n${RE}\n#endif\n`
    const k = T.indexOf(RE, j); if (i < 0 || j < 0 || k < 0 || T.indexOf(RE) > i) return
    const lit = T.slice(0, i).replace(RE, ours('feX = directLight.color * pow( saturate( dot( geometryNormal, directLight.direction ) ), 1.35 ); feLamp += pow( feX / ( 1. + feX ), vec3( 2.2 ) );')) + T.slice(i, k) + ours('feSun += directLight.color * saturate( dot( geometryNormal, directLight.direction ) );') + T.slice(k + RE.length)
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', 'vec3 feSun = vec3( 0. ), feLamp = vec3( 0. ), feX;\n' + lit)
      .replace('#include <opaque_fragment>', '#if NUM_DIR_LIGHT_SHADOWS > 3\noutgoingLight = diffuseColor.rgb * max( pow( feSun, vec3( 2.2 ) ) + feLamp + irradiance, vec3( .006 ) ) + totalEmissiveRadiance;\n#endif\n#include <opaque_fragment>')
  }
  m.customProgramCacheKey = () => 'fe-light'; return m
}
export class LiveLight {
  on = false; private sky: THREE.DirectionalLight[] = []; private pool: THREE.PointLight[] = []; private used: string[] = []; private at = new THREE.Vector3(1e9, 0, 0); private R = 0; private stale = true; private rest = 0; private slow = 0; private n = 0; private low = false
  /** called when this computer cannot keep up */ tired: () => void = () => { }
  private r: THREE.WebGLRenderer; private s: THREE.Scene; private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight; private wake: () => void
  constructor(r: THREE.WebGLRenderer, s: THREE.Scene, sun: THREE.DirectionalLight, hemi: THREE.HemisphereLight, wake: () => void) { this.r = r; this.s = s; this.sun = sun; this.hemi = hemi; this.wake = wake; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap }
  /** the light of the project; without shadows it is the plain, bright one */
  env(e: Project['env'], on: boolean) {
    const s = this.sun, h = this.hemi; if (on !== this.on) { this.on = on; if (on) this.build(); else this.drop() } const y = e.sunyaw * Math.PI / 180, p = e.sunpitch * Math.PI / 180; s.userData.d = new THREE.Vector3(Math.cos(y) * Math.cos(p), Math.sin(y) * Math.cos(p), Math.sin(p)); this.stale = true
    if (!on) { s.color.set(e.suncolor); s.intensity = 1 + e.sun * 1.1; s.position.copy(s.userData.d).multiplyScalar(9000); s.target.position.set(0, 0, 0); s.target.updateMatrixWorld(); h.color.set(e.ambcolor); h.groundColor.set(0x57503f); h.intensity = .7 + e.amb * 5; return }
    raw(s.color, e.suncolor); s.intensity = e.sun * SUN; h.color.set(e.ambcolor); h.groundColor.set(e.ambcolor); h.intensity = e.amb * AMB; this.sky.forEach((q, i) => { raw(q.color, e.ambcolor); q.intensity = e.sun * SKY * SKYDIRS[i].k })
  }
  private shade(l: THREE.DirectionalLight | THREE.PointLight, size: number) { l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.autoUpdate = false; l.shadow.needsUpdate = true }
  private build() { this.shade(this.sun, 4096); this.sun.shadow.radius = 1.5; for (const q of SKYDIRS) { const l = new THREE.DirectionalLight(); l.userData.d = new THREE.Vector3(...q.d).normalize(); this.shade(l, 1024); l.shadow.radius = 4; this.sky.push(l); this.s.add(l, l.target) } this.at.x = 1e9 }
  private drop() { this.sun.castShadow = false; this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; for (const l of this.sky) { this.s.remove(l, l.target); l.dispose() } for (const l of this.pool) { this.s.remove(l); l.dispose() } this.sky = []; this.pool = []; this.used = [] }
  /** something moved, came or went */
  touch() { this.stale = true }
  private aim(l: THREE.DirectionalLight) {
    const d = l.userData.d as THREE.Vector3, R = this.R, D = R * 1.5 + 2500, c = l.shadow.camera, t = l.shadow.mapSize.x, up = Math.abs(d.z) > .99 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1), x = new THREE.Vector3().crossVectors(up, d).normalize(), y = new THREE.Vector3().crossVectors(d, x), k = 2 * R / t, a = this.at.dot(x), b = this.at.dot(y)
    // whole steps of the shadow picture, or its edges would crawl when the view moves
    const m = this.at.clone().addScaledVector(x, Math.round(a / k) * k - a).addScaledVector(y, Math.round(b / k) * k - b); l.target.position.copy(m); l.position.copy(m).addScaledVector(d, D); c.up.copy(up); c.left = c.bottom = -R; c.right = c.top = R; c.near = 10; c.far = D * 2; c.updateProjectionMatrix(); l.shadow.normalBias = k * 1.2; l.shadow.bias = -.0002; l.updateMatrixWorld(); l.target.updateMatrixWorld(); l.shadow.needsUpdate = true
  }
  private lamps(live: Iterable<{ o: Obj; g: THREE.Group }>): LampOut[] {
    const L: LampOut[] = [], v = new THREE.Vector3(); for (const { o, g } of live) { if (!g.visible) continue; const put = (p: number[], power: number, color: string) => { v.set(p[0], p[1], p[2]).applyMatrix4(g.matrixWorld); L.push({ id: o.id, p: [v.x, v.y, v.z], power, color }) }
      if (o.t === 'light') put([0, 0, 0], o.d.power, o.d.color); else if (o.t === 'prop') { const q = lampAt(o.d, 0), s = o.d.scale ?? 1; if (q) put(q.from.map(n => n / (g.scale.x === 1 ? 1 : s)), o.d.power ?? 200, o.d.color ?? '#ffe2c4') } for (const l of (g.userData.lights ?? []) as LampIn[]) put(l.p, l.power, l.color) } return L
  }
  /** before every picture. `eye`: what is looked at, `far`: from how far; `busy`: something is being dragged right now */
  frame(eye: THREE.Vector3, far: number, busy: boolean, live: Iterable<{ o: Obj; g: THREE.Group }>, roots: THREE.Object3D[], sel: string[]) {
    if (!this.on) return; const R = Math.max(900, Math.min(6000, far * .95)), away = this.at.distanceTo(eye) > this.R * .22 || R > this.R * 1.2 || R < this.R * .6, now = performance.now()
    if (!this.stale && !away && !(this.rest && now > this.rest)) return
    const full = !busy && (away || !!this.rest && now > this.rest); if (away) { this.R = R * 1.15; this.at.copy(eye) }
    if (this.stale || away) { for (const g of roots) { g.updateMatrixWorld(); g.traverse(o => { const m = o as THREE.Mesh, q = m.material as THREE.MeshLambertMaterial; if (!m.isMesh || !q?.isMeshLambertMaterial) return; m.castShadow = !q.transparent && !o.userData.air; m.receiveShadow = true }) } this.aim(this.sun) }
    if (this.stale) { this.stale = false; this.rest = now + 160; setTimeout(this.wake, 175); if (!away) { this.place(live, eye, sel, false); return } }
    if (full || away) { this.rest = 0; for (const l of this.sky) this.aim(l); this.place(live, eye, sel, true) }
  }
  private place(live: Iterable<{ o: Obj; g: THREE.Group }>, eye: THREE.Vector3, sel: string[], shadows: boolean) {
    const L = nearLamps(this.lamps(live), eye.toArray(), POOL, sel); if (L.length && !this.pool.length) for (let i = 0; i < POOL; i++) { const l = new THREE.PointLight(0xffffff, 0, 1000, 2); this.shade(l, 512); l.shadow.camera.near = 3; l.shadow.bias = -.002; l.shadow.normalBias = 1.5; l.shadow.radius = 2; this.pool.push(l); this.s.add(l) }
    this.pool.forEach((l, i) => { const q = L[i]; if (!q) { l.intensity = 0; return } raw(l.color, q.color); l.intensity = q.power * LAMP; l.distance = lampReach(q.power) * 1.4; const k = q.p.map(Math.round).join() + '|' + l.distance; if (this.used[i] !== k || shadows) { this.used[i] = k; l.position.set(q.p[0], q.p[1], q.p[2]); l.updateMatrixWorld(); l.shadow.needsUpdate = true } })
  }
  /** a weak computer first gets a coarser picture, then the plain light. `dt`: seconds since the last picture, only while pictures follow each other */
  pace(dt: number) { if (!this.on) return; this.n++; this.slow = this.slow * .95 + dt * .05; if (this.n < 90 || this.slow < .055) return; this.n = 0; this.slow = 0; if (!this.low) { this.low = true; this.r.setPixelRatio(1); this.wake() } else this.tired() }
}
