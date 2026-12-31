/** Which army the player belongs to, and the points where the game saves itself. */
import { newEvent } from './defaults.ts'
import type { Ev, L, Project } from './schema.ts'

export const NATIONS: Record<string, { l: L; say: L; fn: string; hands: string; weapons: string[] }> = {
  us: { l: ['Amerikan', 'American'], say: ['ABD paraşütçüsü', 'US paratrooper'], fn: 'american', hands: 'viewmodel_hands_us', weapons: ['m1garand', 'thompson', 'colt', 'fraggrenade'] },
  uk: { l: ['İngiliz', 'British'], say: ['İngiliz hava indirme askeri', 'British airborne soldier'], fn: 'british', hands: 'viewmodel_hands_british_air', weapons: ['enfield', 'sten', 'colt', 'mk1britishfrag'] },
  ru: { l: ['Sovyet (Rus)', 'Soviet (Russian)'], say: ['Kızıl Ordu askeri', 'Red Army soldier'], fn: 'russian', hands: 'viewmodel_hands_russian', weapons: ['mosin_nagant', 'ppsh', 'luger', 'rgd-33russianfrag'] },
}
export const nationOf = (p: Project) => NATIONS[p.start.nat] ? String(p.start.nat) : 'us'
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i])
/** weapons chosen by hand stay; the usual ones of an army change with the army */
export const setNation = (p: Project, nat: string): Project => { const W = (p.start.weapons ?? []) as string[]; return { ...p, start: { ...p.start, nat, weapons: Object.values(NATIONS).some(n => same(n.weapons, W)) ? [...NATIONS[nat].weapons] : W } } }

/** moments that can save the game, as kinds of events */
export const SAVEON: Record<string, { l: L; a: () => Record<string, any> }> = {
  enter: { l: ['Oyuncu bölgeye girince', 'The player enters a zone'], a: () => ({ u: '@player', z: '', n: 1 }) },
  signal: { l: ['Sinyal gelince', 'A signal arrives'], a: () => ({ name: 'kayit' }) },
  objend: { l: ['Görev tamamlanınca', 'An objective is done'], a: () => ({ n: 1, how: 'done' }) },
  dead: { l: ['Düşmanlar ölünce', 'Enemies are dead'], a: () => ({ u: '' }) },
}
/** only a save and nothing else: these are shown on the mission page */
export const isSave = (e: Ev) => !!SAVEON[e.on.t] && !e.host && !e.also?.length && !e.conds.length && e.acts.length === 1 && e.acts[0].t === 'save'
export const saves = (p: Project): Ev[] => p.events.filter(isSave)
export function addSave(p: Project, on = 'enter', a: Record<string, any> = {}): Project { const q = { ...p }, e = newEvent(q, on, { ...SAVEON[on].a(), ...a }, 'Otomatik kayıt'); e.acts = [{ t: 'save', a: {} }]; return { ...q, events: [...q.events, e] } }
export const zoneSave = (p: Project, z: string) => saves(p).find(e => e.on.t === 'enter' && e.on.a.z === z && e.on.a.u === '@player')
/** the switch of a zone */
export const setZoneSave = (p: Project, z: string, on: boolean): Project => { const e = zoneSave(p, z); return on === !!e ? p : e ? { ...p, events: p.events.filter(q => q !== e) } : addSave(p, 'enter', { z }) }
