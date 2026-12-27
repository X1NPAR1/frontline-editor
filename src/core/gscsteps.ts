/** Everything in a step of an original scenario that can be changed: each value, the order, copies, removal. All of it is written at the one place in the script it stands for. */
import { readGsc } from './gscread.ts'
import type { Arg, Call, St } from './gscread.ts'
import type { L } from './schema.ts'
/** num, text and sound are single values; name is a thing of the map by its name; spot is a place; yes is on or off; code is anything else */
export interface Val { l: L; f: 'num' | 'text' | 'sound' | 'name' | 'spot' | 'yes' | 'code'; a: number; b: number; v: string; /** key the name is found by */ key?: string }
const S = (tr: string, en: string): L => [tr, en]
const SEC = S('Süre (sn)', 'Time (s)'), WHERE = S('Yer', 'Place'), SND = S('Ses', 'Sound'), SPD = S('Hız', 'Speed'), ANG = S('Açı', 'Angle'), NO = S('Görev no', 'Number'), TX = S('Yazı', 'Text'), UP = S('Hızlanma (sn)', 'Speeding up (s)'), DOWN = S('Yavaşlama (sn)', 'Slowing down (s)'), GUN = S('Silah', 'Weapon'), SIG = S('Sinyal', 'Signal'), HOW = S('Neye göre bulunsun', 'Found by')
/** what the values of a function mean, in their order */
const PAR: Record<string, L[]> = {
  moveto: [WHERE, SEC, UP, DOWN], movex: [S('Uzaklık', 'Distance'), SEC, UP, DOWN], movey: [S('Uzaklık', 'Distance'), SEC, UP, DOWN], movez: [S('Yükseklik', 'Height'), SEC, UP, DOWN], rotateyaw: [ANG, SEC, UP, DOWN], rotatepitch: [ANG, SEC, UP, DOWN], rotateroll: [ANG, SEC, UP, DOWN], rotateto: [ANG, SEC, UP, DOWN],
  dodamage: [S('Hasar', 'Damage'), WHERE], radiusdamage: [WHERE, S('Yarıçap', 'Radius'), S('En çok hasar', 'Most damage'), S('En az hasar', 'Least damage')], earthquake: [S('Şiddet', 'Strength'), SEC, WHERE, S('Yarıçap', 'Radius')], playsound: [SND, S('Bitince verilecek haber', 'Signal at the end')], playloopsound: [SND], musicplay: [S('Müzik', 'Music')], ambientplay: [SND, SEC], ambientstop: [SEC], musicstop: [SEC],
  objective_add: [NO, S('Durum', 'State'), TX, S('Yıldızın yeri', 'Place of the star')], objective_state: [NO, S('Durum', 'State')], objective_position: [NO, S('Yıldızın yeri', 'Place of the star')], objective_string: [NO, TX, S('Kalan', 'Left')], objective_current: [NO], setgoalpos: [WHERE], setgoalnode: [S('Nereye', 'Where to')], setgoalentity: [S('Kimin peşinden', 'Whom to follow')], setspeed: [SPD, S('Hızlanma', 'Acceleration')], teleport: [WHERE, ANG],
  setcullfog: [S('Başlangıç', 'From'), S('Görüş uzaklığı', 'Seen as far as'), S('Kırmızı', 'Red'), S('Yeşil', 'Green'), S('Mavi', 'Blue'), SEC], setexpfog: [S('Yoğunluk', 'Density'), S('Kırmızı', 'Red'), S('Yeşil', 'Green'), S('Mavi', 'Blue'), SEC], giveweapon: [GUN], takeweapon: [GUN], switchtoweapon: [GUN], setweaponslotweapon: [S('Yuva', 'Slot'), GUN], notify: [SIG], waittill: [SIG], endon: [SIG], flag_set: [SIG], flag_wait: [SIG], flag_clear: [SIG], iprintln: [TX], iprintlnbold: [TX], setmodel: [S('Model', 'Model')], attach: [S('Model', 'Model'), S('Nereye', 'Where')], spawn: [S('Tür', 'Kind'), WHERE], playfx: [S('Efekt', 'Effect'), WHERE], exploder: [S('Numara', 'Number')], missionsuccess: [S('Sıradaki bölüm', 'Next mission'), S('Silahlar kalsın', 'Keep the weapons')], sethintstring: [TX], getent: [S('Adı', 'Name'), HOW], getentarray: [S('Adı', 'Name'), HOW], getnode: [S('Adı', 'Name'), HOW], getvehiclenode: [S('Adı', 'Name'), HOW], random_wait: [SEC], magicbullet: [GUN, S('Nereden', 'From'), S('Nereye', 'To')], shellshock: [S('Tür', 'Kind'), SEC],
}
const GET = /^\(?\s*(getent\w*|getnode\w*|getvehiclenode\w*|getspawnerarray)\s*\(\s*("[^"]*")\s*,\s*"([^"]+)"\s*\)/i
function valOf(text: string, l: L, q: { a: number; b: number }): Val | null {
  const s = text.slice(q.a, q.b); if (!s.trim()) return null; const at = { a: q.a, b: q.b, l }; let m
  if (/^-?\s*\d*\.?\d+$/.test(s)) return { ...at, f: 'num', v: s.replace(/\s/g, '') }
  if (/^\(\s*0\s*-\s*\d*\.?\d+\s*\)$/.test(s)) return { ...at, f: 'num', v: '-' + s.replace(/^\(\s*0\s*-\s*|\s*\)$/g, '') }
  if (/^&?"(?:[^"\\]|\\.)*"$/.test(s)) return { ...at, f: l === SND || l[1] === 'Music' ? 'sound' : 'text', v: s.replace(/^&?"|"$/g, '') }
  if (/^(true|false)$/i.test(s)) return { ...at, f: 'yes', v: /^t/i.test(s) ? '1' : '0' }
  if (/^\(\s*-?\s*[\d.]+\s*,\s*-?\s*[\d.]+\s*,\s*-?\s*[\d.]+\s*\)$/.test(s)) return { ...at, f: 'spot', v: s.replace(/[()\s]/g, '') }
  if ((m = GET.exec(s))) { const i = q.a + s.indexOf(m[2], m[1].length); return { l, f: 'name', a: i, b: i + m[2].length, v: m[2].slice(1, -1), key: m[3].toLowerCase() } }
  return { ...at, f: 'code', v: s }
}
const nth = (i: number) => S(`${i + 1}. değer`, `Value ${i + 1}`)
/** the values of a call, whoever it is done to first */
function callVals(text: string, c: Call): Val[] {
  const P = PAR[c.fn.toLowerCase()] ?? [], o: Val[] = []
  if (c.who && !/^(level|self)$/i.test(c.who)) { const s = text.slice(c.a), i = s.search(/\S/), end = c.a + i + [...rawLen(s.slice(i), c.who)].length, v = valOf(text, S('Kim / ne', 'Who / what'), { a: c.a + i, b: end }); if (v) o.push(v) }
  const get = /^(getent|getentarray|getnode|getnodearray|getvehiclenode|getvehiclenodearray)$/i.test(c.fn), key = get ? /"([^"]+)"/.exec(c.args[1]?.t ?? '')?.[1]?.toLowerCase() : undefined
  c.args.forEach((a: Arg, i) => { const v = valOf(text, P[i] ?? nth(i), a); if (v) o.push(i === 0 && key && v.f === 'text' ? { ...v, f: 'name', key } : v) }); return o
}
/** the piece of source that reads as `want` once its spaces are put in order */
function rawLen(s: string, want: string): string { let i = 0, k = 0; while (k < want.length && i < s.length) { if (/\s/.test(want[k])) { k++; continue } if (/\s/.test(s[i])) { i++; continue } if (s[i] !== want[k]) break; i++; k++ } return s.slice(0, i) }
export function valuesOf(text: string, s: St): Val[] {
  if (s.k === 'call') return callVals(text, s.c); if (s.k === 'wait') { const v = valOf(text, SEC, s.v); return v ? [v] : [] }
  if (s.k === 'set') { if (s.c) return callVals(text, s.c); const v = s.r.t ? valOf(text, S('Yeni değer', 'New value'), s.r) : null; return v ? [v] : [] }
  if (s.k === 'if' && !s.off || s.k === 'loop') { const v = valOf(text, s.k === 'if' ? S('Şu doğruysa', 'When this is true') : S('Tekrar şartı', 'Repeated while'), s.v); return v ? [{ ...v, f: v.f === 'name' ? 'name' : 'code', v: v.f === 'name' ? v.v : text.slice(v.a, v.b) }] : [] }
  if (s.k === 'raw') return [{ l: S('Kod', 'Code'), f: 'code', a: s.a, b: s.b - (text[s.b - 1] === ';' ? 1 : 0), v: text.slice(s.a, s.b).replace(/;$/, '') }]
  return []
}
const plain = (s: string) => s.replace(/"[^"]*"/g, '')
/** the text with the new value; null when it cannot be read like that */
export function setVal(text: string, e: Val, v: string): string | null {
  const old = text.slice(e.a, e.b); let q: string
  if (e.f === 'num') { const n = Number(v.replace(',', '.')); if (!v.trim() || !Number.isFinite(n)) return null; q = n < 0 ? `(0 - ${-n})` : String(n) }
  else if (e.f === 'yes') q = v === '1' ? 'true' : 'false'
  else if (e.f === 'spot') { const n = v.split(',').map(Number); if (n.length !== 3 || !n.every(Number.isFinite)) return null; q = `(${n.join(', ')})` }
  else if (e.f === 'code' && plain(old).split(';').length === 3) { q = v.trim(); if (plain(q).split(';').length !== 3 || /[{}]/.test(plain(q)) || readGsc(`f(){ for (${q}) { x = 1; } }`).bad.length) return null }
  else if (e.f === 'code') { q = v.trim(); if (!q || /;/.test(plain(q)) || readGsc(`f(){ x = ${/^[^=]*[^=!<>]=[^=]/.test(q.replace(/"[^"]*"/g, '')) ? '1; ' + q : q}; }`).bad.length) return null }
  else q = (old[0] === '&' && v === old.replace(/^&?"|"$/g, '') ? '&' : '') + '"' + v.replace(/[\\"\r\n]/g, '') + '"'
  return text.slice(0, e.a) + q + text.slice(e.b)
}
/** takes the statement out, with its line when nothing else stands there */
export function drop(text: string, s: { a: number; b: number }): string { let a = s.a, b = s.b; const l = text.lastIndexOf('\n', a - 1) + 1, e = text.indexOf('\n', b), end = e < 0 ? text.length : e; if (!text.slice(l, a).trim() && !text.slice(b, end).trim()) { a = l; b = Math.min(text.length, end + 1) } return text.slice(0, a) + text.slice(b) }
const pad = (text: string, a: number) => /^[ \t]*/.exec(text.slice(text.lastIndexOf('\n', a - 1) + 1))![0]
export const twin = (text: string, s: { a: number; b: number }) => text.slice(0, s.b) + '\n' + pad(text, s.a) + text.slice(s.a, s.b) + text.slice(s.b)
/** two statements of one list change places; what stands between them stays */
export function swap(text: string, x: { a: number; b: number }, y: { a: number; b: number }): string { if (x.a > y.a) [x, y] = [y, x]; if (x.b > y.a) return text; return text.slice(0, x.a) + text.slice(y.a, y.b) + text.slice(x.b, y.a) + text.slice(x.a, x.b) + text.slice(y.b) }
const OFF = ' if (1)/*feoff*/ return;'
/** a whole part of the mission that never happens, and back */
export function part(text: string, fn: string): { off: boolean; flip: () => string } | null { const f = readGsc(text).fns.find(q => q.name.toLowerCase() === fn.toLowerCase()); if (!f) return null; let d = 0, i = f.a; for (; i < f.b; i++) { if (text[i] === '(') d++; else if (text[i] === ')') d--; else if (text[i] === '{' && !d) break } i++; const off = text.startsWith(OFF, i); return { off, flip: () => off ? text.slice(0, i) + text.slice(i + OFF.length) : text.slice(0, i) + OFF + text.slice(i) } }
