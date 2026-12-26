/** Nobody new after a death (a man and a gunner), and the single panzerfaust shot at a moving tank, an upper window and a man below. node tools/wavestest.ts <game> */
import fs from 'node:fs'
import path from 'node:path'
import { Game } from '../src/core/assets.ts'
import { ACTS, EVENTS } from '../src/core/blocks.ts'
import { check } from '../src/core/check.ts'
import { newEvent, newObj, newProject } from '../src/core/defaults.ts'
import { compileMap, writeSources } from '../src/core/pipeline.ts'
import { defaults } from '../src/core/schema.ts'
import type { Act } from '../src/core/schema.ts'
const R = path.join(import.meta.dirname, '..'), game = process.argv[2], A = new Game(game, JSON.parse(fs.readFileSync(path.join(R, 'catalog/buildings.json'), 'utf8'))), p = newProject('Dalga', 65); p.map = 'fe_dalga'
const O = (t: string, x: number, y: number, z: number, yaw: number, d: any = {}) => { const o = newObj(p, t, [x, y, z], yaw, d); p.objs.push(o); return o }, a = (t: string, x: any = {}, bg = false): Act => ({ t, a: { ...defaults(ACTS[t].f), ...x }, bg }), w = (sec: number) => a('wait', { sec, rnd: 0 }), code = (c: string) => a('code', { code: c })
const G = 'ally_airborne_garand_82nd', K = 'axis_wehrmacht_soldier_kar98k'; O('player', 0, -2300, 0, 270)
const tekrar = O('soldier', -1500, 900, 0, 270, { ai: K, count: 1, task: 'stay', start: 'begin', born: 'any', waves: 20, alive: 1, gap: 1, calm: true }), mg = O('mg', 1500, 900, 0, 270, { manned: true, ai: K, refill: 10, gap: 1 })
const at = [O('soldier', 0, 0, 0, 270, { ai: G, count: 1, god: true, calm: true, task: 'stay', start: 'begin', born: 'any' }), O('soldier', 300, 0, 0, 270, { ai: G, count: 1, god: true, calm: true, task: 'stay', start: 'begin', born: 'any' }), O('soldier', -260, 0, 160, 270, { ai: G, count: 1, god: true, calm: true, task: 'stay', start: 'begin', born: 'any', still: true })]; O('block', -260, 0, 0, 0, { w: 160, l: 160, h: 160 })
const r = [O('vwp', -1800, -1200, 0, 0), O('vwp', 0, -1200, 0, 0), O('vwp', 2400, -1200, 0, 0)]; r[0].d.links = [{ to: r[1].id, w: 1 }]; r[1].d.links = [{ to: r[2].id, w: 1 }]
const tank = O('vehicle', -1800, -1200, 0, 0, { veh: 'panzer', start: 'event', born: 'any', route: r[0].id, speed: 10, fire: 'never', mgfire: 'never' }), kule = O('block', 700, -900, 0, 0, { w: 120, l: 120, h: 200 }), yukari = O('soldier', 700, -900, 200, 90, { ai: K, count: 1, task: 'stay', start: 'begin', born: 'any', calm: true, still: true }), asagi = O('soldier', -700, -700, 0, 90, { ai: K, count: 1, task: 'stay', start: 'begin', born: 'any', calm: true }); void kule
const men = (t: string) => code(`l = getaiarray ("axis");\nprintln ("FE CHK ${t} adam ", maps\\_fe::ents ("${tekrar.id}").size, " nisanci ", maps\\_fe::ents ("${mg.id}").size, " hepsi ", l.size);\nfor (i = 0; i < l.size; i++)\n\tprintln ("FE CHK   ", l[i].fe, " ", l[i].origin);`), gun = (t: string) => code(`l = getaiarray ("allies");\nfor (i = 0; i < l.size; i++)\n\tprintln ("FE CHK ${t} ", l[i].fe, " ", l[i].weapon, " kalkan ", isdefined (l[i].magic_bullet_shield));`), die = code(`l = getaiarray ("axis");\nfor (i = 0; i < l.size; i++)\n\tif (l[i].origin[1] > 500)\n\t\tl[i] dodamage (l[i].health + 500, l[i].origin);`)
const faust = (u: any, q: any) => a('faust', { u: u.id, p: q.id })
const e = newEvent(p, 'start', defaults(EVENTS.start.f), 'dene'); p.events.push(e); e.acts = [w(2), a('god', { u: '@player', on: true }), code('level.player.ignoreme = true;\nlevel.player takeallweapons();'), men('bas'), die, w(6), men('1. olum'), die, w(6), men('2. olum'), a('waves', { u: tekrar.id, on: false }), a('waves', { u: mg.id, on: false }), die, w(9), men('kapali'), a('waves', { u: tekrar.id, on: true }), a('waves', { u: mg.id, on: true }), w(9), men('acik'), a('waves', { u: tekrar.id, on: false }), a('waves', { u: mg.id, on: false }), die,
  a('spawn', { u: tank.id }), a('vgo', { v: tank.id }, true), w(3), faust(at[0], tank), w(1), code(`println ("FE CHK tank ", level.fe_v["${tank.id}"].org, " can ", isdefined (level.fe_dead["${tank.id}"]));`), faust(at[1], yukari), w(2), men('yukaridaki'), faust(at[2], asagi), w(2), men('asagidaki'), w(3), gun('sonra'), a('win')]
for (const i of check(p, A)) console.log(i.lv, i.m[0])
const dirs = { game, tools: game + '/Tools/bin', runtime: path.join(R, 'game/_fe.gsc') }, q = writeSources(p, A, dirs, { trace: true }); console.log(q.stats, q.missing); if (process.env.DRY) process.exit(); const x: any = await compileMap(p, q, dirs, 'fast', () => { }); console.log(x.ok, x.warn ?? '', x.errors ?? '')
