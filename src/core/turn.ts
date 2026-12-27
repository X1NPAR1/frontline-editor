import type { V3 } from './mapfile.ts'
/** turn of a placed object with its own rest pose inside: rows of the matrix */
export function turnBy(yaw: number, pitch: number, roll: number, p2: number, r2: number): number[][] {
  const r = Math.PI / 180, z = (a: number) => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]], y = (a: number) => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]], x = (a: number) => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]], mul = (a: number[][], b: number[][]) => a.map(q => [0, 1, 2].map(j => q[0] * b[0][j] + q[1] * b[1][j] + q[2] * b[2][j]))
  return [y(pitch * r), x(roll * r), y(p2 * r), x(r2 * r)].reduce(mul, z(yaw * r))
}
/** the same turn as pitch, yaw, roll of the game */
export const eulers = (m: number[][]): V3 => { const d = 180 / Math.PI, c = Math.hypot(m[0][0], m[1][0]); return [Math.atan2(-m[2][0], c) * d, c > 1e-6 ? Math.atan2(m[1][0], m[0][0]) * d : Math.atan2(-m[0][1], m[1][1]) * d, c > 1e-6 ? Math.atan2(m[2][1], m[2][2]) * d : 0].map(v => Math.round(v * 100) / 100 + 0) as V3 }
