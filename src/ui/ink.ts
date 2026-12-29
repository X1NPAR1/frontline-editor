/** The pink squares of the caulk brush, or the red ones where the ground was erased. One buffer that grows and shrinks in place, so a stroke is on the screen in the same frame. */
import * as THREE from 'three'
import { SQ, sqPos } from '../core/groundcut.ts'
import type { Terrain } from '../core/schema.ts'
export class Ink {
  at = new Map<number, number>(); own: number[] = []; pos = new Float32Array(18 * 256); geo = new THREE.BufferGeometry(); mesh: THREE.Mesh; T: Terrain; z: (x: number, y: number) => number
  constructor(T: Terrain, z: (x: number, y: number) => number, hole = false, color = '', soft = false) {
    this.T = T; this.z = z; this.mesh = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ color: color || (hole ? '#ef5350' : '#ff4fa3'), transparent: true, opacity: soft ? .1 : hole ? .3 : .55, side: THREE.DoubleSide, depthWrite: false })); this.mesh.raycast = () => { }; this.mesh.frustumCulled = false
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); for (const k of (hole ? T.gone : T.cut) ?? []) this.put(k, false); this.show()
  }
  /** true if the square was not like that before */
  put(k: number, off: boolean): boolean {
    const i = this.at.get(k); if (off) { if (i === undefined) return false; const l = this.own.length - 1, m = this.own[l]; if (i !== l) { this.pos.copyWithin(i * 18, l * 18, l * 18 + 18); this.own[i] = m; this.at.set(m, i) } this.own.pop(); this.at.delete(k); return true }
    if (i !== undefined) return false; const n = this.own.length; if ((n + 1) * 18 > this.pos.length) { const a = new Float32Array(this.pos.length * 2); a.set(this.pos); this.pos = a; this.geo.dispose(); this.geo.setAttribute('position', new THREE.BufferAttribute(a, 3)) }
    const [x, y] = sqPos(this.T, k), X = x + SQ, Y = y + SQ, z = (a: number, b: number) => this.z(a, b) + 3, A = z(x, y), B = z(X, y), C = z(x, Y), D = z(X, Y); this.pos.set([x, y, A, X, y, B, x, Y, C, X, y, B, X, Y, D, x, Y, C], n * 18); this.own.push(k); this.at.set(k, n); return true
  }
  show() { this.geo.setDrawRange(0, this.own.length * 6); this.geo.attributes.position.needsUpdate = true }
  list() { return this.own.length ? [...this.own].sort((a, b) => a - b) : undefined }
}
