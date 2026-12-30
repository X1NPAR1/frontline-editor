/** a small picture of a ready shape */
import { smooth } from '../core/lines.ts'
import { LAKES } from '../core/lake.ts'
export const LakePic = ({ q }: { q: typeof LAKES[0] }) => <svg viewBox="-1.25 -1.25 2.5 2.5"><polygon points={smooth(q[2].map(v => [v[0] * 100, v[1] * 100]), q[3], true).map(v => (v[0] / 100).toFixed(2) + ',' + (-v[1] / 100).toFixed(2)).join(' ')} /></svg>
