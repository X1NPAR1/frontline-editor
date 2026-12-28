import test from 'node:test'
import assert from 'node:assert/strict'
import { manName, rankOf } from '../src/core/schema.ts'
test('the rank follows the kind of soldier', () => {
  assert.equal(rankOf('ally_russianarmy_commissar_ppsh'), 'Commissar'); assert.equal(rankOf('ally_russianarmy_snow_officer_ppsh'), 'Lt.'); assert.equal(rankOf('ally_russianarmy_snow_nco_ppsh'), 'Sgt.'); assert.equal(rankOf('ally_russianarmy_mosin'), '')
  assert.equal(manName({ id: 's1', d: { ai: 'ally_russianarmy_commissar_ppsh', names: ['Volkov'] } }, 0), 'Commissar Volkov'); assert.equal(manName({ id: 's1', d: { ai: 'ally_russianarmy_mosin' } }, 0), '')
})
