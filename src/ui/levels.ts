/** Opening roofs: triangles above the highest floor (or above the ground floor) are left out of the drawing. */
import * as THREE from 'three'
/** 0 all, 1 without the roof, 2 only the ground floor, 3 up to the first floor ... */
export type Lv = number
const C = 112
export class Levels {
  /** heights of the storeys */ floors: number[] = []
  m = new Map<number, number[]>(); constructor(nodes: number[][]) { const c = new Map<number, number>(); for (const n of nodes) { const z = Math.round(n[2] / 8) * 8; c.set(z, (c.get(z) ?? 0) + 1) } for (const [z, n] of [...c].sort((a, b) => a[0] - b[0])) if (n >= Math.max(3, nodes.length * .04) && (!this.floors.length || z - this.floors.at(-1)! > 88)) this.floors.push(z); for (const n of nodes) { const k = this.k(n[0], n[1]), l = this.m.get(k); l ? l.push(n[2]) : this.m.set(k, [n[2]]) } }
  k(x: number, y: number) { return (Math.floor(x / C) + 32768) * 65536 + Math.floor(y / C) + 32768 }
  near(x: number, y: number) { const i = Math.floor(x / C) + 32768, j = Math.floor(y / C) + 32768, o: number[] = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = this.m.get((i + a) * 65536 + j + b); if (l) o.push(...l) } return o }
  apply(g: THREE.Object3D, lv: Lv) { g.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry && !m.userData.model) this.one(m, lv) }) }
  private one(m: THREE.Mesh, lv: Lv) {
    const g = m.geometry; if (m.userData.full === undefined) { if (!lv) return; m.userData.full = g.index; if (!g.index) { const n = g.getAttribute('position').count, a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; m.userData.full = new THREE.BufferAttribute(a, 1) } m.userData.lv = [] }
    const L = m.userData.lv as THREE.BufferAttribute[]; if (lv && !L[lv]) L[lv] = this.cut(m, lv); g.setIndex(lv ? L[lv] : m.userData.full)
  }
  private cut(m: THREE.Mesh, lv: Lv) {
    const ix = m.userData.full as THREE.BufferAttribute, p = m.geometry.getAttribute('position'), out: number[] = []
    for (let i = 0; i < ix.count; i += 3) {
      const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2), ax = p.getX(a), ay = p.getY(a), az = p.getZ(a), bx = p.getX(b), by = p.getY(b), bz = p.getZ(b), cx = p.getX(c), cy = p.getY(c), cz = p.getZ(c), nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay), ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az), nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax), l = Math.hypot(nx, ny, nz) || 1, flat = Math.abs(nz / l) > .3, lo = Math.min(az, bz, cz), hi = Math.max(az, bz, cz), x = (ax + bx + cx) / 3, y = (ay + by + cy) / 3; let hide = false
      if (hi - lo < 4000) { const N = this.near(x, y).filter(z => z < hi - 60 && z > hi - 900); if (N.length) { if (lv === 1) { const up = Math.max(...N), all = this.near(x, y); hide = flat ? !all.some(z => z >= lo - 40 && z < hi + 80 && z > lo - 40) && lo > up + 60 : lo > up + 120 } else { const cap = this.floors[lv - 2], M = lv > 2 && cap !== undefined ? N.filter(z => z <= cap + 48) : [], dn = M.length ? Math.max(...M) : Math.min(...N); hide = lo > dn + (flat ? 70 : 118) || flat && Math.abs(nz / l) < .96 && hi > dn + 150 } } }
      if (!hide) out.push(a, b, c)
    }
    return new THREE.BufferAttribute(new Uint32Array(out), 1)
  }
}
