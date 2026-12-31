import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const f = (p: string) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
test('only one set of handles stands on the selected thing, unless all are wished for', () => {
  const s = f('src/ui/scene.ts'); for (const k of ['mv', 'rot', 'tilt', 'sz']) assert.ok(s.includes(`on('${k}')`), k)
  assert.ok(s.includes("addEventListener('keydown', this.gizKey, true)")); assert.ok(s.includes("removeEventListener('keydown', this.gizKey, true)")); assert.ok(s.includes('a.giz !== b.giz'))
})
test('the new keys are written in the help and in both guides', () => {
  const a = f('src/ui/app.tsx'), h = a.slice(a.indexOf('function Help()'), a.indexOf('function UpAsk()'))
  for (const k of ['F1  F2  F3  F4', '← ↑ → ↓', "'M'", "'End'", "'Enter'", "'V'", "'L'", 'Ctrl 1 – 9', 'F6  F7  F8', "'?'"]) assert.ok(h.includes(k), k)
  for (const g of ['docs/kilavuz.md', 'docs/guide.md', 'README.md']) for (const k of ['F1 / F2 / F3 / F4', 'F6 / F7 / F8', '| End |', '| ? |']) assert.ok(f(g).includes(k), g + ' ' + k)
})
