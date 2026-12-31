/** Which small tab a setting or a heading of the panels stands under. What is not named here stands under the first tab, so nothing can get lost. */
type L = [string, string]
export type Group = [id: string, icon: string, l: L]
const EV: Group = ['ev', 'story', ['Olay', 'Events']]
/** the list at the left, by page */
export const LISTS: Record<string, Group[]> = {
  ground: [['env', 'tree', ['Çevre', 'Setting']], ['shape', 'raise', ['Şekil', 'Shape']], ['road', 'road', ['Yol', 'Roads']], ['water', 'river', ['Su', 'Water']], ['paint', 'pen', ['Boya', 'Paint']]],
  build: [['house', 'house', ['Evler', 'Houses']], ['wall', 'wall', ['Duvar, çit', 'Walls']], ['door', 'door', ['Kapı, cam', 'Doors']], ['ruin', 'breach', ['Yıkıntı', 'Ruins']]],
  plant: [['area', 'zone', ['Alan', 'Area']], ['one', 'tree', ['Tek tek', 'Single']], ['row', 'vwp', ['Sıra, 2D', 'Rows, 2D']], ['edge', 'fit', ['Sınır', 'Border']]],
  soldier: [['men', 'soldier', ['Asker', 'Soldiers']], ['gear', 'mg', ['Donanım', 'Gear']], ['hero', 'group', ['Özel kişi', 'Heroes']], ['scene', 'clap', ['Sahne', 'Scenes']]],
  zone: [['job', 'flag', ['Görev', 'Tasks']], ['fight', 'target', ['Çatışma', 'Combat']], ['use', 'use', ['Etkileşim', 'Actions']], ['area', 'zone', ['Bölge', 'Zones']]],
  air: [['sky', 'sun', ['Hava', 'Weather']], ['sound', 'sound', ['Ses', 'Sounds']], ['light', 'light', ['Işık, efekt', 'Light, effects']]],
}
/** the settings at the right, by kind */
export const PANELS: Record<string, Group[]> = {
  house: [['gen', 'list', ['Genel', 'General']], ['out', 'house', ['Dış', 'Outside']], ['door', 'door', ['Kapı, cam', 'Doors']], ['in', 'frame', ['İç', 'Inside']], EV],
  soldier: [['gen', 'soldier', ['Kim', 'Who']], ['job', 'check', ['Görev', 'Task']], ['come', 'time', ['Geliş', 'Arrival']], ['fight', 'target', ['Savaş', 'Combat']], EV],
  vehicle: [['gen', 'vehicle', ['Araç', 'Vehicle']], ['way', 'vwp', ['Rota', 'Route']], ['men', 'group', ['İçindeki', 'Crew']], ['fire', 'target', ['Ateş', 'Guns']], EV],
  flak: [['gen', 'mg', ['Top', 'Gun']], ['men', 'group', ['Ekip', 'Crew']], ['ev', 'story', ['Görev', 'Task']]],
}
PANELS.building = PANELS.house
const door = 'wst wglass shutters dkind dturn dup dway dfall dfuse dhold dhurt', inside = 'fin bod bodlid bodls bodhi bodlk bodx body bodsh use rooms ents rub rubm burn hfire hfk hsmoke hoff stairs srail lamps open seed'
const F: Record<string, Record<string, string>> = {
  house: { gen: 'w l fl fh0 fh1 fh2 fh3 noin seal damage', out: 'style roof roofsh aroofsh rooft roofk legs legh chimney turn pitch rich earth sink sinkh sinkrun lum lumc', door, in: inside },
  soldier: { gen: 'ai captive cpose cseat csith cscene chelp csay cby cdoor cwait carm cgun cthen cto hurt', job: 'task rz ridle rsee rout rlook rlost rpace gait form wp post fdist fcov covm covz radius still', come: 'start delay born spots sorder away late chute cfrom ch cspeed cfall cwide cland waves alive gap', fight: 'hp acc nades god calm spare sight first unseen tough gun dropmed f_brave f_bias f_supp f_stat f_gap f_walk f_rate f_stand f_pain f_die f_fav s_hp s_acc s_n' },
  vehicle: { way: 'start delay born late route move mto mh mside msec mdmg lead space chase cpos cside cstart czone crash cdir cto pf speed stopm nobend give pull fit', men: 'men pman driver crew crewai crewhp crewwp crewdo fcov crewcov arms rshoot enterby pseat px py pz enter leave', fire: 'fire firewp firezone mg mgfire target rate miss mgacc', ev: 'jcnt jl jn jt jwhen jz jafter jhide' },
  flak: { men: 'men job target rate miss task post wp chp', ev: 'bomb fuse jcnt jl jn jt jwhen jz jafter jhide' },
}
F.building = { out: F.house.out, door, in: inside }
export const groupOf = (kind: string, f: { k: string; l: L }): string => {
  if (kind === 'soldier' && f.k === 'cto') return /^Uçak/.test(f.l[0]) ? 'come' : 'gen'
  for (const [g, ks] of Object.entries(F[kind] ?? {})) if (ks.split(' ').includes(f.k)) return g
  return 'gen'
}
/** the settings of one tab, the important ones first */
export const inGroup = <T extends { k: string; l: L }>(kind: string, g: string, fs: T[]): T[] => { const o = (F[kind]?.[g] ?? '').split(' '), at = (f: T) => { const i = o.indexOf(f.k); return i < 0 ? 999 : i }; return fs.filter(f => groupOf(kind, f) === g).map((f, i) => [f, i] as const).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map(x => x[0]) }
