import test from 'node:test'
import assert from 'node:assert/strict'
import { ownNames } from '../src/core/pipeline.ts'
test('scripts of a mission that replaces the original one get names of their own', () => {
  assert.equal(ownNames('maps\\_fe::start ();\r\nmaps\\fe_extra::pre ();\r\nmaps\\_load::main ();\r\nlevel.fe_x = maps\\_fe::me ();', 'dawnville'), 'maps\\_fe_dawnville::start ();\r\nmaps\\fe_extra_dawnville::pre ();\r\nmaps\\_load::main ();\r\nlevel.fe_x = maps\\_fe_dawnville::me ();')
  assert.equal(ownNames('maps/_fe', 'ship'), 'maps/_fe_ship'); assert.equal(ownNames('maps/dawnville', 'dawnville'), 'maps/dawnville'); assert.equal(ownNames('maps\\_feature::x', 'ship'), 'maps\\_feature::x')
})
