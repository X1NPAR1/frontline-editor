/** Fine settings of soldiers: one list for the soldier itself, for reinforcements and for the action that changes them later.
 *  Nothing chosen means the game decides; then nothing is written into the script either. */
import type { Field, L } from './schema.ts'
export interface Fine { k: string; /** what the runtime calls it */ key: string; f: Field; to?: (v: any) => string; /** can be changed later by an action */ live?: boolean }
const none: L = ['Oyun karar versin', 'Game decides']
const num = (v: number) => { const s = String(+(+v).toFixed(4)); return s[0] === '-' ? `(0 - ${s.slice(1)})` : s }
const O = (k: string, key: string, l: L, min: number, max: number, x: Partial<Field> = {}, to: (v: any) => string = num): Fine => ({ k, key, to, live: true, f: { k, l, f: 'opt', def: null, min, max, fine: true, ...x } })
const S = (k: string, key: string, l: L, opts: [string, L][], x: Partial<Field> = {}, to: (v: any) => string = v => num(+v)): Fine => ({ k, key, to, live: true, f: { k, l, f: 'sel', def: '', opts: [['', none], ...opts], fine: true, ...x } })
export const FINES: Fine[] = [
  S('f_brave', 'brave', ['Cesareti', 'Courage'], [['1', ['Çekingen: ateş altında ilerlemez', 'Timid: does not advance under fire']], ['5000', ['Cesur: ateş altında da ilerler', 'Brave: advances under fire']], ['500000', ['Korkusuz: hiçbir şeye aldırmaz', 'Fearless: minds nothing']]]),
  S('f_bias', 'bias', ['Düşman onu ne kadar hedef alsın', 'How much the enemy aims at him'], [['-5000', ['En son ona ateş etsinler', 'Last of all']], ['500', ['Daha çok ona', 'More than others']], ['50000', ['Hep önce ona', 'Always him first']]]),
  O('f_supp', 'supp', ['Üstüne ateş edilince ne kadar sinsin', 'How long he stays down under fire'], 0, 60, { step: .1, unit: 'sn', help: ['0: hiç sinmez.', '0: he never ducks.'] }),
  O('f_stat', 'stat', ['Dururken isabeti kaç katı', 'Accuracy when standing still, times'], 0, 10, { step: .1, help: ['1: yürürkenki kadar. 2: iki kat iyi vurur.', '1: the same as on the move. 2: twice as good.'] }),
  O('f_gap', 'gap', ['Arkadaşlarıyla arasındaki boşluk', 'Space he keeps to the others'], 0, 500, { step: 8, unit: 'birim', help: ['0: dip dibe yürüyebilirler. 100: açık düzende ilerler.', '0: shoulder to shoulder. 100: spread out.'] }),
  O('f_walk', 'walk', ['Yakındaki yere yürüyerek gitsin', 'Walks to places closer than'], 0, 9999, { step: 10, unit: 'birim', help: ['Gideceği yer bundan yakınsa koşmaz, yürür. 0: hep koşar, 9999: hep yürür.', 'He walks when the place is closer than this. 0: always runs, 9999: always walks.'] }),
  O('f_rate', 'rate', ['Hareketleri ne kadar hızlı', 'How fast he moves'], 50, 150, { step: 5, unit: '%', help: ['100: normal. Orijinal görevlerde 80 ile 120 arası kullanılır.', '100: normal. The original missions use 80 to 120.'] }, v => num(+v / 100)),
  S('f_stand', 'stand', ['Nasıl dövüşsün', 'How he fights'], [['stand', ['Hep ayakta', 'Always standing']], ['crouch', ['Hep çömelerek', 'Always crouched']], ['prone', ['Hep yatarak', 'Always lying down']]], {}, v => `"${v}"`),
  S('f_pain', 'pain', ['Vurulunca', 'When he is hit'], [['0', ['Sendelemesin, işine devam etsin', 'Does not flinch and carries on']]]),
  S('f_die', 'die', ['Nasıl ölsün', 'How he dies'], [['spin', ['Kendi çevresinde dönüp düşsün', 'Spins round and falls']], ['crumple', ['Olduğu yere yığılsın', 'Crumples on the spot']], ['stumble', ['Sendeleyip düşsün', 'Stumbles and falls']], ['balcony', ['Balkondan ya da damdan aşağı düşsün', 'Falls from a balcony or roof']]], { help: ['Balkon: ayakta vurulursa öne düşer. Önü açık olmalı.', 'Balcony: falls forwards when shot standing. There must be room before him.'] }, v => `"${v}"`),
  S('f_comp', 'comp', ['Pusulada', 'On the compass'], [['0', ['Görünmesin', 'Not shown']]], { show: d => ally(d) }),
  { k: 'f_fav', key: 'fav', live: true, f: { k: 'f_fav', l: ['Önce kime saldırsın', 'Whom he attacks first'], f: 'ref', to: ['player', 'soldier'], def: '', opt: true, fine: true, help: ['Görebildiği sürece hep ona ateş eder. O ölünce kendisi seçer.', 'He keeps firing at him while he sees him. When he is dead he chooses himself.'] }, to: v => `"${String(v).replace(/^#/, '')}"` },
]
const ally = (d: any) => /^ally/.test(d.ai ?? d.ais?.[0] ?? 'ally')
/** health, aim and number for each difficulty: easy, medium, hard, veteran */
export const SKILLS: Field[] = [
  { k: 's_hp', l: ['Zorluğa göre can', 'Health by difficulty'], f: 'skill', def: null, min: 1, max: 95000, fine: true, help: ['Boş bıraktığın zorlukta yukarıdaki can kullanılır.', 'Where nothing is written the health above is used.'] },
  { k: 's_acc', l: ['Zorluğa göre isabet (%)', 'Accuracy by difficulty (%)'], f: 'skill', def: null, min: 0, max: 100, fine: true, help: ['Boş bıraktığın zorlukta yukarıdaki isabet kullanılır.', 'Where nothing is written the accuracy above is used.'] },
]
export const SKILLN: Field = { k: 's_n', l: ['Zorluğa göre kaç kişi', 'How many by difficulty'], f: 'skill', def: null, min: 1, max: 12, fine: true, show: d => d.count > 1 && !d.chute, help: ['En çok yukarıdaki sayı kadar olur. Kolayda daha az düşman istersen buradan azalt.', 'Never more than the number above. Fewer enemies on easy: write it here.'] }
const set = (v: any) => v !== undefined && v !== null && v !== ''
/** the lines that give a unit its fine settings */
export function fineCode(d: Record<string, any>, known: (id: string) => boolean = () => true): string[] {
  const L: string[] = []; let n = 0
  for (const q of FINES) { const v = d[q.k]; if (!set(v) || q.f.show && !q.f.show(d) || q.key === 'fav' && v !== '@player' && !known(String(v))) continue; L.push(`\tu.tk[${n}] = "${q.key}";`, `\tu.tv[${n}] = ${q.to!(v)};`); n++ }
  const four = (k: string, base: number, to: (v: number) => string) => Array.isArray(d[k]) && d[k].some(set) ? `maps\\_fe::by_skill (${[0, 1, 2, 3].map(i => to(set(d[k][i]) ? +d[k][i] : base)).join(', ')})` : ''
  const hp = four('s_hp', d.hp ?? 100, v => num(Math.round(v))), acc = four('s_acc', d.acc ?? 20, v => num(v / 100)), men = (d.count ?? 1) > 1 ? four('s_n', d.count, v => num(Math.max(1, Math.round(v)))) : ''
  return [...L, ...(hp ? [`\tu.hp = ${hp};`] : []), ...(acc ? [`\tu.acc = ${acc};`] : []), ...(men ? [`\tu.most = ${men};`] : [])]
}
/** the action: which setting, then its value */
export const TUNEF: Field[] = [{ k: 'what', l: ['Hangi ayar', 'Which setting'], f: 'sel', def: 'f_brave', opts: FINES.filter(q => q.live).map(q => [q.k, q.f.l] as [string, L]) }, ...FINES.filter(q => q.live).map(q => ({ ...q.f, l: q.f.f === 'ref' ? ['Kim', 'Who'] as L : ['Ne olsun', 'Set to'] as L, fine: false, show: (a: any) => (a.what ?? 'f_brave') === q.k }))]
export const tuneSay = (a: Record<string, any>): L => { const q = FINES.find(x => x.k === (a.what ?? 'f_brave'))!; return [`{u}, ${q.f.l[0].toLocaleLowerCase('tr')}: {${q.k}}`, `{u}, ${q.f.l[1].toLowerCase()}: {${q.k}}`] }
export function tuneCall(a: Record<string, any>, u: string): string { const q = FINES.find(x => x.k === (a.what ?? 'f_brave'))!, v = a[q.k]; return `maps\\_fe::a_tune (${u}, "${q.key}", ${set(v) ? q.to!(v) : 'undefined'})` }
/** machine guns: what the game does itself stays so until something is written */
const MO = (k: string, l: L, min: number, max: number, x: Partial<Field> = {}): Field => ({ k, l, f: 'opt', def: null, min, max, fine: true, ...x })
export const MGFINE: Field[] = [
  MO('b1', ['Atış en az ne kadar sürsün', 'A burst lasts at least'], .1, 60, { step: .1, unit: 'sn', show: d => d.manned }), MO('b2', ['Atış en çok ne kadar sürsün', 'A burst lasts at most'], .1, 60, { step: .1, unit: 'sn', show: d => d.manned }), MO('r1', ['İki atış arası en az', 'Pause between bursts at least'], .1, 60, { step: .1, unit: 'sn', show: d => d.manned }), MO('r2', ['İki atış arası en çok', 'Pause between bursts at most'], .1, 60, { step: .1, unit: 'sn', show: d => d.manned }),
  MO('gacc', ['İsabeti', 'Accuracy'], 0, 100, { step: 5, unit: '%' }), MO('gconv', ['Hedefi tutturması ne kadar sürsün', 'Time until it is on target'], 0, 60, { step: .5, unit: 'sn', help: ['Büyük: önce ıskalar, sonra yavaş yavaş isabet eder. Koşarak geçmeye fırsat verir.', 'Large: it misses at first and gets closer slowly. That leaves time to run past.'] }), MO('grange', ['En çok ne kadar uzağa ateş etsin', 'Longest range'], 100, 20000, { step: 100, unit: 'birim' }), MO('gdmg', ['Bir merminin hasarı', 'Damage of a bullet'], 0, 1000, { step: 5 }), MO('gup', ['Yukarı ve aşağı kaç derece dönsün', 'Degrees it turns up and down'], 5, 80, { unit: '°' }),
]
const has = (v: any) => v !== null && v !== undefined && v !== ''
export const mgKeys = (d: Record<string, any>): Record<string, number> => ({ ...(has(d.gacc) ? { accuracy: d.gacc / 100 } : {}), ...(has(d.gconv) ? { convergencetime: d.gconv } : {}), ...(has(d.grange) ? { maxrange: d.grange } : {}), ...(has(d.gdmg) ? { damage: d.gdmg } : {}), ...(has(d.gup) ? { toparc: d.gup, bottomarc: d.gup } : {}) })
/** least and most, whichever way round they were written; one alone counts for both */
const pair = (a: any, b: any, x: number, y: number): [number, number] => !has(a) && !has(b) ? [x, y] : has(a) && has(b) ? [Math.min(a, b), Math.max(a, b)] : has(a) ? [+a, Math.max(+a, y)] : [Math.min(+b, x), +b]
export const mgBursts = (id: string, d: Record<string, any>): string[] => [d.b1, d.b2, d.r1, d.r2].some(has) ? ['\tb = spawnstruct();', ...pair(d.b1, d.b2, .5, 2).map((v, i) => `\tb.${'ab'[i]} = ${num(v)};`), ...pair(d.r1, d.r2, .1, .6).map((v, i) => `\tb.${'cd'[i]} = ${num(v)};`), `\tlevel.fe_mgb["${id}"] = b;`] : []
export const VEHFINE: Field[] = [MO('pull', ['Ne kadar çabuk hızlansın', 'How quickly it picks up speed'], 1, 60, { help: ['5: ağır ağır kalkar. 20: birden fırlar.', '5: pulls away slowly. 20: darts off.'], show: d => d.route }), MO('mgacc', ['Makinelisinin isabeti', 'Accuracy of its machine gun'], 0, 100, { step: 5, unit: '%' })]
const NUMF = (k: string, l: L, def: number, min: number, max: number, on: string[], unit = '', step = 1): Field => ({ k, l, f: 'num', def, min, max, step, unit, show: (a: any) => on.includes(a.k ?? 'acc') })
export const MGTUNE: Field[] = [{ k: 'k', l: ['Hangi ayar', 'Which setting'], f: 'sel', def: 'acc', opts: [['acc', ['İsabeti (%)', 'Accuracy (%)']], ['conv', ['Hedefi tutturma süresi (sn)', 'Time until it is on target (s)']], ['range', ['En uzak atış (birim)', 'Longest range (units)']], ['burst', ['Atış süresi (sn)', 'Length of a burst (s)']], ['rest', ['İki atış arası (sn)', 'Pause between bursts (s)']]] }, { k: 'a', l: ['Ne olsun (en az)', 'Set to (at least)'], f: 'num', def: 30, min: 0, max: 20000, step: .1 }, { ...NUMF('b', ['En çok', 'At most'], 2, 0, 600, ['burst', 'rest'], 'sn', .1) }]
export const VTUNE: Field[] = [{ k: 'k', l: ['Hangi ayar', 'Which setting'], f: 'sel', def: 'rate', opts: [['rate', ['Top atışları arası (sn)', 'Time between shots (s)']], ['miss', ['Topun ıskalama payı (birim)', 'Aim error of the gun (units)']], ['mgacc', ['Makinelisinin isabeti (%)', 'Accuracy of its machine gun (%)']], ['pull', ['Hızlanması', 'How quickly it picks up speed']]] }, { k: 'n', l: ['Ne olsun', 'Set to'], f: 'num', def: 6, min: 0, max: 10000, step: .5 }]
