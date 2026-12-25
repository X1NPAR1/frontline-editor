/** Everything that grows: the room it needs around its stem and its name */
export const SPECIES: Record<string, { r: number; l: [string, string]; c: string }> = {
  grasstuft: { r: 0, l: ['Çimen', 'Grass'], c: 'grass' }, grasstuft2: { r: 0, l: ['Uzun çimen', 'Long grass'], c: 'grass' }, grasstuft3: { r: 0, l: ['Seyrek çimen', 'Thin grass'], c: 'grass' }, grasstuft_small3: { r: 0, l: ['Kısa çimen', 'Short grass'], c: 'grass' },
  fullspikeyshrub: { r: 50, l: ['Dikenli çalı', 'Spiky bush'], c: 'bush' }, genericshrub: { r: 50, l: ['Çalı', 'Bush'], c: 'bush' }, roundfullshrub: { r: 50, l: ['Yuvarlak çalı', 'Round bush'], c: 'bush' }, tallshrub: { r: 50, l: ['Uzun çalı', 'Tall bush'], c: 'bush' }, brush_gnarly: { r: 50, l: ['Kuru çalı', 'Dry brush'], c: 'bush' },
  tallskinnytreea: { r: 90, l: ['İnce uzun ağaç', 'Tall thin tree'], c: 'leaf' }, fulltreea: { r: 130, l: ['Geniş ağaç', 'Full tree'], c: 'leaf' }, tallleafytreenormal: { r: 120, l: ['Yapraklı ağaç', 'Leafy tree'], c: 'leaf' }, tallleafytreetall: { r: 120, l: ['Yüksek yapraklı ağaç', 'Tall leafy tree'], c: 'leaf' }, largeheavytreea: { r: 150, l: ['Büyük yaşlı ağaç', 'Large old tree'], c: 'leaf' }, tree_towntree1: { r: 110, l: ['Kasaba ağacı', 'Town tree'], c: 'leaf' }, tree_towntree2: { r: 110, l: ['Kasaba ağacı 2', 'Town tree 2'], c: 'leaf' },
  pine: { r: 90, l: ['Çam', 'Pine'], c: 'pine' }, tree_pine_mid: { r: 90, l: ['Orta çam', 'Medium pine'], c: 'pine' }, tree_shortpine: { r: 70, l: ['Kısa çam', 'Short pine'], c: 'pine' }, hurtgentallpine: { r: 100, l: ['Yüksek çam', 'Tall pine'], c: 'pine' }, tree_tallfir: { r: 110, l: ['Yüksek köknar', 'Tall fir'], c: 'pine' }, tree_firhighbranch: { r: 100, l: ['Köknar', 'Fir'], c: 'pine' }, tree_shortspruce: { r: 70, l: ['Kısa ladin', 'Short spruce'], c: 'pine' }, tree_tallspruce: { r: 100, l: ['Yüksek ladin', 'Tall spruce'], c: 'pine' },
  hurtgendeadtree: { r: 80, l: ['Ölü ağaç', 'Dead tree'], c: 'dead' }, highsplittree: { r: 90, l: ['Kırık ağaç', 'Split tree'], c: 'dead' },
  tree_winter_firhighbranch: { r: 100, l: ['Karlı köknar', 'Snowy fir'], c: 'snow' }, tree_winter_pine: { r: 90, l: ['Karlı çam', 'Snowy pine'], c: 'snow' }, tree_winter_shortpine: { r: 70, l: ['Karlı kısa çam', 'Snowy short pine'], c: 'snow' }, tree_winter_tallfir: { r: 110, l: ['Karlı yüksek köknar', 'Snowy tall fir'], c: 'snow' }, tree_spruce_winter: { r: 100, l: ['Karlı ladin', 'Snowy spruce'], c: 'snow' }, tree_shortspruce_winter: { r: 70, l: ['Karlı kısa ladin', 'Snowy short spruce'], c: 'snow' }, tree_wintertree1: { r: 90, l: ['Kışlık çıplak ağaç', 'Bare winter tree'], c: 'snow' }, tree_wintertree2: { r: 90, l: ['Kışlık çıplak ağaç 2', 'Bare winter tree 2'], c: 'snow' },
}
export const PLANTCATS: Record<string, [string, string]> = { grass: ['Çimen ve ot', 'Grass and weeds'], bush: ['Çalı', 'Bushes'], leaf: ['Yapraklı ağaç', 'Leafy trees'], pine: ['Çam ve köknar', 'Pines and firs'], dead: ['Ölü ağaç', 'Dead trees'], snow: ['Karlı', 'Snowy'] }
/** Ready mixes for sowing plants over an area: model and share */
const G: [string, number][] = [['grasstuft', 4], ['grasstuft2', 1], ['grasstuft3', 1]]
export const PLANTS: Record<string, { l: [string, string]; gap: number; m: [string, number][] }> = {
  meadow: { l: ['Çimen', 'Grass'], gap: 44, m: [['grasstuft', 6], ['grasstuft2', 2], ['grasstuft3', 2]] },
  scrub: { l: ['Ot ve çalı', 'Weeds and bushes'], gap: 84, m: [['grasstuft', 6], ['genericshrub', 2], ['fullspikeyshrub', 1], ['roundfullshrub', 1]] },
  bushes: { l: ['Çalılık', 'Thicket'], gap: 110, m: [['fullspikeyshrub', 3], ['genericshrub', 3], ['tallshrub', 2], ['roundfullshrub', 2]] },
  mixed: { l: ['Karışık orman', 'Mixed wood'], gap: 200, m: [['fulltreea', 1], ['tallleafytreenormal', 1], ['tallskinnytreea', 1], ['pine', 1], ['tree_tallfir', 1], ['tree_shortspruce', 1], ['genericshrub', 1], ['fullspikeyshrub', 1], ...G] },
  leafy: { l: ['Yapraklı orman', 'Leafy wood'], gap: 200, m: [['fulltreea', 2], ['tallleafytreenormal', 2], ['tallskinnytreea', 2], ['tallleafytreetall', 1], ['largeheavytreea', 1], ['tree_towntree1', 1], ['fullspikeyshrub', 1], ['genericshrub', 1], ...G] },
  pines: { l: ['Çam ormanı', 'Pine wood'], gap: 180, m: [['pine', 2], ['tree_pine_mid', 2], ['hurtgentallpine', 1], ['tree_shortpine', 1], ['tree_tallfir', 1], ['tree_firhighbranch', 1], ['tree_shortspruce', 1], ['grasstuft', 3]] },
  orchard: { l: ['Meyve bahçesi', 'Orchard'], gap: 230, m: [['tree_towntree1', 1], ['tree_towntree2', 1]] },
  dead: { l: ['Yanmış, ölü ağaçlar', 'Dead trees'], gap: 200, m: [['hurtgendeadtree', 4], ['highsplittree', 2], ['brush_gnarly', 2]] },
  winter: { l: ['Karlı orman', 'Snowy wood'], gap: 190, m: [['tree_winter_firhighbranch', 2], ['tree_winter_pine', 2], ['tree_winter_shortpine', 1], ['tree_winter_tallfir', 1], ['tree_spruce_winter', 1], ['tree_shortspruce_winter', 1], ['tree_wintertree1', 1]] },
}
/** Flat pictures of trees the game itself puts around its maps: picture, height, width for that height, and whether one runs into the next */
export const CARDS: Record<string, { l: [string, string]; sh: string; h: number; w: number; run?: boolean }> = {
  leafy: { l: ['Yapraklı orman', 'Leafy wood'], sh: 'fe/card_leafy', h: 640, w: 1, run: true }, bocage: { l: ['Koyu ağaçlık', 'Dark wood'], sh: 'fe/card_bocage', h: 640, w: 1, run: true },
  wood: { l: ['Karışık orman', 'Mixed wood'], sh: 'normandy/foliage/foliage_clamp_2048_treeline', h: 860, w: 1, run: true }, grove: { l: ['Küçük koru', 'Small grove'], sh: 'normandy/foliage/foliage_clamp_nrmdy_single', h: 760, w: 1 },
  oak: { l: ['Tek ağaç', 'Single tree'], sh: 'normandy/foliage/cartree1', h: 560, w: 1 }, oak2: { l: ['Tek ağaç 2', 'Single tree 2'], sh: 'normandy/foliage/cartree2', h: 560, w: 1 },
  pinewall: { l: ['Çam ormanı', 'Pine wood'], sh: 'austria/background/truckride_cntr', h: 700, w: 2, run: true }, firs: { l: ['Köknar grubu', 'Group of firs'], sh: 'austria/background/truck_single', h: 720, w: 1 },
  bare: { l: ['Yapraksız ağaçlar', 'Bare trees'], sh: 'fe/card_bare', h: 640, w: 1, run: true },
  hedge: { l: ['Çalı duvarı', 'Hedge'], sh: 'fe/card_hedge', h: 150, w: 1, run: true }, hedge2: { l: ['Sık çalı', 'Dense hedge'], sh: 'fe/card_hedge2', h: 130, w: 1, run: true },
  snowwood: { l: ['Karlı orman', 'Snowy wood'], sh: 'belgium/foliage/wintertreeline_c', h: 760, w: 1, run: true }, snowfirs: { l: ['Karlı köknarlar', 'Snowy firs'], sh: 'belgium/foliage/winter_fir1', h: 560, w: 2, run: true },
  copse: { l: ['Karlı koru', 'Snowy grove'], sh: 'belgium/foliage/copse1', h: 720, w: 1 }, copse2: { l: ['Karlı koru 2', 'Snowy grove 2'], sh: 'belgium/foliage/copse2', h: 680, w: 1 }, snowtree: { l: ['Tek karlı ağaç', 'Single snowy tree'], sh: 'belgium/foliage/singletree1', h: 620, w: .5 },
}
