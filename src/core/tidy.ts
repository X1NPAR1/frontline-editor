/** a name on the picture: the middle, the half size, and what matters more (higher first) */
export interface Tag { x: number; y: number; w: number; h: number; rank: number }
/** which names can be written without covering another one; the others wait until one comes closer */
export function apart(l: Tag[], share = .95): boolean[] {
  const out = l.map(() => false), kept: Tag[] = []
  for (const i of l.map((_, i) => i).sort((a, b) => l[b].rank - l[a].rank || a - b)) { const t = l[i]; if (kept.some(k => Math.abs(k.x - t.x) < (k.w + t.w) * share && Math.abs(k.y - t.y) < (k.h + t.h) * share)) continue; kept.push(t); out[i] = true }
  return out
}
