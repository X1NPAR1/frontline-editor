import assert from 'node:assert/strict'
import test from 'node:test'
import { HEROES, HERONAMES, SEATS, aiOf, heroOf, manAi, menOf } from '../src/core/schema.ts'
test('a special character can have a seat and a place in a group', () => {
  assert.equal(aiOf('ally_airborne_thompson+foley'), 'ally_airborne_thompson'); assert.equal(heroOf('ally_airborne_thompson+foley'), 'foley'); assert.equal(heroOf('ally_airborne_thompson'), ''); assert.equal(heroOf(undefined as any), '')
  assert.equal(menOf({ veh: 'kubel', men: ['', 'ally_airborne_thompson+foley'] })[1], 'ally_airborne_thompson+foley')
  assert.equal(manAi({ ai: 'ally_airborne_garand', men: ['', 'ally_airborne_thompson+moody'] }, 1), 'ally_airborne_thompson+moody')
  for (const h of HEROES) if (h.team === 'allies') assert.ok(HERONAMES[h.id], h.id); assert.ok(Object.values(SEATS).every(s => s.length > 1))
})
