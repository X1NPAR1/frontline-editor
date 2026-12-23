/** Ready mixes for sowing plants over an area: model, share, room it needs */
export const PLANTS: Record<string, { l: [string, string]; gap: number; m: [string, number, number][] }> = {
  meadow: { l: ['Çimen', 'Grass'], gap: 44, m: [['grasstuft', 6, 0], ['grasstuft2', 2, 0], ['grasstuft3', 2, 0]] },
  scrub: { l: ['Ot ve çalı', 'Weeds and bushes'], gap: 84, m: [['grasstuft', 6, 0], ['genericshrub', 2, 40], ['fullspikeyshrub', 2, 40]] },
  bushes: { l: ['Çalılık', 'Thicket'], gap: 110, m: [['fullspikeyshrub', 4, 50], ['genericshrub', 3, 50], ['tallshrub', 1, 50], ['roundfullshrub', 1, 50]] },
  leafy: { l: ['Yapraklı orman', 'Leafy wood'], gap: 210, m: [['tallskinnytreea', 4, 90], ['fulltreea', 2, 130], ['tallleafytreenormal', 2, 120], ['fullspikeyshrub', 3, 50], ['grasstuft', 5, 0]] },
  pines: { l: ['Çam ormanı', 'Pine wood'], gap: 190, m: [['pine', 4, 90], ['tree_pine_mid', 3, 90], ['tree_shortpine', 2, 70], ['tree_tallfir', 1, 110], ['grasstuft', 3, 0]] },
  orchard: { l: ['Meyve bahçesi', 'Orchard'], gap: 230, m: [['tree_towntree1', 1, 110], ['tree_towntree2', 1, 110]] },
  dead: { l: ['Yanmış, ölü ağaçlar', 'Dead trees'], gap: 200, m: [['hurtgendeadtree', 5, 80], ['highsplittree', 1, 90], ['brush_gnarly', 2, 50]] },
  winter: { l: ['Karlı orman', 'Snowy wood'], gap: 200, m: [['tree_winter_firhighbranch', 4, 100], ['tree_winter_pine', 2, 90], ['tree_winter_shortpine', 2, 70], ['tree_wintertree1', 1, 90]] },
}
