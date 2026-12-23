/** Walking through the map in first person: floors, steps and walls come from the triangles that are drawn. */
import * as THREE from 'three'
const S = 128, EYE = 60, R = 15
export class Walk {
  tri = new Float32Array(0); cells = new Map<number, number[]>(); p = new THREE.Vector3(); yaw = 0; pitch = 0; vz = 0; keys = new Set<string>(); eye = EYE; stamp = new Uint32Array(0); st = 0; bob = 0
  key(x: number, y: number) { return (Math.floor(x / S) + 32768) * 65536 + Math.floor(y / S) + 32768 }
  /** collects every solid looking triangle once; a big original map takes a fraction of a second */
  take(roots: THREE.Object3D[]) {
    const T: number[] = [], v = new THREE.Vector3(); let n = 0
    for (const r of roots) r.traverseVisible(o => {
      const m = o as THREE.Mesh; if (!m.isMesh || (m.material as any).isMeshBasicMaterial || m.userData.air) return; const mt = m.material as any; if (mt.alphaTest > 0 || mt.uniforms?.at?.value > 0 || mt.transparent) return
      const g = m.geometry, a = g.getAttribute('position'), ix = m.userData.full ?? g.index; m.updateWorldMatrix(true, false); const c = ix ? ix.count : a.count; for (let i = 0; i < c; i++) { v.fromBufferAttribute(a as any, ix ? ix.getX(i) : i).applyMatrix4(m.matrixWorld); T.push(v.x, v.y, v.z) }
    })
    this.tri = new Float32Array(T); n = T.length / 9; this.stamp = new Uint32Array(n); this.cells.clear()
    for (let i = 0; i < n; i++) { const k = i * 9, t = this.tri, x0 = Math.floor(Math.min(t[k], t[k + 3], t[k + 6]) / S), x1 = Math.floor(Math.max(t[k], t[k + 3], t[k + 6]) / S), y0 = Math.floor(Math.min(t[k + 1], t[k + 4], t[k + 7]) / S), y1 = Math.floor(Math.max(t[k + 1], t[k + 4], t[k + 7]) / S); if ((x1 - x0) * (y1 - y0) > 4000) continue; for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { const q = (x + 32768) * 65536 + y + 32768, l = this.cells.get(q); l ? l.push(i) : this.cells.set(q, [i]) } }
    return n
  }
  /** nearest hit of a ray shorter than `max`; also gives the wall direction */
  ray(o: THREE.Vector3, d: THREE.Vector3, max: number): { t: number; nx: number; ny: number; nz: number } | null {
    const t = this.tri, s = ++this.st; let best = max, hit: any = null
    const n = Math.max(1, Math.ceil(Math.hypot(d.x, d.y) * max / 64)); for (let c = 0; c <= n; c++) for (const i of this.cells.get(this.key(o.x + d.x * max * c / n, o.y + d.y * max * c / n)) ?? []) {
      if (this.stamp[i] === s) continue; this.stamp[i] = s; const k = i * 9, ax = t[k], ay = t[k + 1], az = t[k + 2], e1x = t[k + 3] - ax, e1y = t[k + 4] - ay, e1z = t[k + 5] - az, e2x = t[k + 6] - ax, e2y = t[k + 7] - ay, e2z = t[k + 8] - az, px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-7) continue
      const f = 1 / det, sx = o.x - ax, sy = o.y - ay, sz = o.z - az, u = f * (sx * px + sy * py + sz * pz); if (u < -.001 || u > 1.001) continue; const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (d.x * qx + d.y * qy + d.z * qz); if (v < -.001 || u + v > 1.002) continue; const h = f * (e2x * qx + e2y * qy + e2z * qz); if (h <= .001 || h >= best) continue
      const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x, l = Math.hypot(nx, ny, nz) || 1; best = h; hit = { t: h, nx: nx / l, ny: ny / l, nz: nz / l }
    } return hit
  }
  floor(x: number, y: number, z: number, down = 4000) { const h = this.ray(new THREE.Vector3(x, y, z), new THREE.Vector3(0, 0, -1), down); return h ? z - h.t : null }
  start(at: number[], yaw: number) { this.p.set(at[0], at[1], at[2] + 2); const z = this.floor(at[0], at[1], at[2] + 40); if (z !== null) this.p.z = z; this.yaw = yaw; this.pitch = 0; this.vz = 0; this.eye = EYE }
  step(dt: number) {
    const k = this.keys, f = +(k.has('w') || k.has('arrowup')) - +(k.has('s') || k.has('arrowdown')), r = +(k.has('d') || k.has('arrowright')) - +(k.has('a') || k.has('arrowleft')), low = k.has('c') || k.has('control'), sp = (low ? 90 : k.has('shift') ? 330 : 190) * dt, c = Math.cos(this.yaw), s = Math.sin(this.yaw); let dx = c * f + s * r, dy = s * f - c * r; const l = Math.hypot(dx, dy)
    if (l) { dx = dx / l * sp; dy = dy / l * sp; for (let n = 0; n < 3; n++) { const m = Math.hypot(dx, dy); if (m < .01) break; let w: any = null; for (const h of [24, 44, 62]) for (const a of [0, -.7, .7]) { const ux = dx / m, uy = dy / m, q = this.ray(new THREE.Vector3(this.p.x, this.p.y, this.p.z + h), new THREE.Vector3(ux * Math.cos(a) - uy * Math.sin(a), ux * Math.sin(a) + uy * Math.cos(a), 0), R + m); if (q && Math.abs(q.nz) < .7 && (!w || q.t < w.t)) w = q } if (!w) { this.p.x += dx; this.p.y += dy; break } const nl = Math.hypot(w.nx, w.ny) || 1, nx = w.nx / nl, ny = w.ny / nl, dd = dx * nx + dy * ny; dx -= nx * dd * 1.001; dy -= ny * dd * 1.001 } }
    const z = this.floor(this.p.x, this.p.y, this.p.z + 30, 6000); if (z === null) this.vz = 0; else if (z >= this.p.z - 1 || (this.vz <= 0 && this.p.z - z < 20)) { if (this.vz <= 0) { this.p.z += (z - this.p.z) * Math.min(1, dt * 18); this.vz = 0; if (k.has(' ')) this.vz = 230 } } if (z !== null && (this.p.z - z > 1 || this.vz > 0) && !(this.vz === 0 && this.p.z - z < 20)) { this.vz -= 800 * dt; this.p.z = Math.max(z, this.p.z + this.vz * dt); if (this.p.z === z) this.vz = 0 }
    this.eye += ((low ? 40 : EYE) - this.eye) * Math.min(1, dt * 12)
  }
  look(c: THREE.PerspectiveCamera) { const q = Math.cos(this.pitch); c.position.set(this.p.x, this.p.y, this.p.z + this.eye); c.lookAt(this.p.x + Math.cos(this.yaw) * q, this.p.y + Math.sin(this.yaw) * q, this.p.z + this.eye + Math.sin(this.pitch)) }
}
