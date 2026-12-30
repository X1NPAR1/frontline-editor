import test from 'node:test'
import assert from 'node:assert/strict'
import { subjectOf } from '../src/core/speech.ts'

test('an English line gets its subject in Turkish, a Turkish one stays alone', () => {
  assert.equal(subjectOf('Look out, they have a tank on the bridge!'), 'tank, köprü')
  assert.equal(subjectOf('Get down and wait for me'), 'siper al, bekle')
  assert.equal(subjectOf('Tank geliyor, siper al!'), ''); assert.equal(subjectOf('Tank hazir, gidelim'), ''); assert.equal(subjectOf(''), '')
})
