/** What a failed build means, what the program does about it by itself, and what the user can do when that is not enough. */
import type { L } from './schema.ts'
export type Ease = 'plants' | 'light' | 'again'
export interface Cure { id: string; why: L; todo: L[]; /** tried by itself, one after the other */ ease: Ease[]; /** what has to be said when it helped */ did: L }
const PLANTS: L = ['Haritadaki bitki sayısını azalt: büyük bitki alanlarını küçült, sıklığını düşür ya da üst üste gelenleri sil.', 'Use fewer plants: make large areas smaller, lower their density or delete those that lie on top of each other.'], FAST: L = ['Oyna düğmesinin yanındaki oktan hızlı kaliteyi seç.', 'Choose the fast quality from the arrow beside Play.']
const T: [RegExp, Cure][] = [
  [/disk space|write error|ENOSPC/i, { id: 'disk', why: ['Diskte yer kalmadı.', 'The disk is full.'], todo: [['Oyunun olduğu diskte en az 1 GB yer aç, sonra yeniden Oyna’ya bas.', 'Free at least 1 GB on the disk of the game, then press Play again.']], ease: [], did: ['', ''] }],
  [/MAX_MAP_LIGHTING|lightmaps? (used|allocation)|lightmap data|MAX_MAP_LIGHTINDEXES|MAX_MAP_LIGHTS|too many lights/i, { id: 'light', why: ['Haritada ışık için ayrılan yer doldu.', 'The room for light in the map is used up.'], todo: [['“Işık ve gölge kalitesi” ayarını “Hızlı” yap.', 'Set “Light and shadow quality” to “Fast”.'], FAST, ['Birbirine yakın lambaların birazını sil.', 'Delete some of the lamps that stand close together.']], ease: ['light'], did: ['Işık yeri dolduğu için gölgeler biraz daha kaba hesaplandı.', 'The room for light was full, so the shadows are a little coarser.'] }],
  [/Entity text too long|MAX_MAP_ENTITIES|maxpolys|maxverts|poly pool|vertex (group )?pool|vector pool|poly info|too many models|ALPHA_SHADOW|allocat|out of memory|OCCLUDER/i, { id: 'full', why: ['Haritada ışık programının kaldıramayacağı kadar çok eşya ve bitki var.', 'There are more objects and plants on the map than the light tool can hold.'], todo: [PLANTS, ['Çok sayıda eşya koyduysan birazını sil.', 'If you placed very many objects, delete some.']], ease: ['plants', 'plants'], did: ['Harita çok dolu olduğu için bitkiler bu sefer seyreltildi. Projen değişmedi.', 'The map was too full, so the plants were thinned out this time. Your project has not changed.'] }],
  [/leaked/i, { id: 'leak', why: ['Haritadaki bir şey dış sınırın dışına taşıyor.', 'Something on the map reaches past its outer limit.'], todo: [['Haritanın en kenarındaki binaları, yolları ve nehirleri biraz içeri çek.', 'Move buildings, roads and rivers at the very edge inwards.'], ['Çok yüksek konmuş bir şey varsa aşağı indir.', 'Lower anything placed very high.']], ease: [], did: ['', ''] }],
  [/MAX_MAP_|MAX_\w+ ?(\(|exceeded)|num_entities|terrain mesh|Too many textures/i, { id: 'much', why: ['Haritada oyunun kaldıramayacağı kadar çok yapı var.', 'There is more building work on the map than the game can hold.'], todo: [['Binaların, duvarların ya da enkazın birazını sil.', 'Delete some buildings, walls or rubble.'], ['Haritayı iki ayrı göreve böl.', 'Split the map into two missions.']], ease: ['plants'], did: ['Harita çok dolu olduğu için bitkiler bu sefer seyreltildi. Projen değişmedi.', 'The map was too full, so the plants were thinned out this time. Your project has not changed.'] }],
]
const REST: Cure = { id: 'other', why: ['Oyunun kendi harita aracı beklenmedik biçimde durdu.', 'The map tool of the game stopped unexpectedly.'], todo: [['Son eklediğin şeyi geri al (Ctrl+Z) ve yeniden dene.', 'Undo what you added last (Ctrl+Z) and try again.'], ['Olmazsa Denetle’ye bas ve çıkan sorunları düzelt.', 'If that does not help, press Check and fix what it lists.']], ease: ['again', 'plants'], did: ['İlk deneme yarıda kaldı, ikincisi başarılı oldu.', 'The first try stopped half way, the second one worked.'] }
export const cureOf = (step: string, log: string): Cure => T.find(q => q[0].test(log))?.[1] ?? (step === 'leak' ? T.find(q => q[1].id === 'leak')![1] : REST)
/** how many sown plants are left at each try */
export const LEAN = [1, .45, .15]
export interface Try { lean: number; soft: boolean }
/** builds, and when it fails makes it lighter and builds again */
export async function withCure<R>(run: (t: Try) => Promise<R>, stepOf: (e: unknown) => string | null, told: (c: Cure) => void = () => { }): Promise<{ r: R; did: L[] }> {
  const t: Try = { lean: 0, soft: false }, did: L[] = [], spent = new Map<string, number>()
  for (;;) try { return { r: await run({ ...t }), did } } catch (e: any) {
    const s = stepOf(e); if (!s) throw e; const c = cureOf(s, String(e?.message ?? e)), n = spent.get(c.id) ?? 0, k = c.ease[n]; if (!k || did.length > 5) throw e
    spent.set(c.id, n + 1); if (k === 'plants') { if (t.lean >= LEAN.length - 1) throw e; t.lean++ } else if (k === 'light') t.soft = true
    if (!did.includes(c.did)) did.push(c.did); told(c)
  }
}
