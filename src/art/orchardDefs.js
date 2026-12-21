// Arte de la actualizacion de huerto: arboles frutales, cultivos nuevos y robots ayudantes.
// Mismo formato que spriteDefs.js: cada letra es un color de palette.js y '.' es transparente.

// Copa redonda tipo Kenney: elipse con luz arriba a la izquierda y frutas de 2x2.
function treeRows({ width, canopy, trunk, leaf, fruit, fruitSpots = [], seed = 1 }) {
  const [light, mid, dark, deep] = leaf;
  const rows = [];
  const cx = (width - 1) / 2;
  const cy = (canopy - 1) / 2;
  for (let y = 0; y < canopy; y += 1) {
    let row = '';
    for (let x = 0; x < width; x += 1) {
      const dx = (x - cx) / (width / 2);
      const dy = (y - cy) / (canopy / 2);
      // lobulos suaves alrededor del borde: copa de nube redondeada, sin pixeles sueltos
      const bump = 0.1 * Math.cos(Math.atan2(dy, dx) * 5 + seed);
      if (dx * dx + dy * dy > 0.92 + bump) {
        row += '.';
        continue;
      }
      const lit = -dx * 0.55 - dy * 0.85;
      let ch = lit > 0.5 ? light : lit > -0.15 ? mid : lit > -0.6 ? dark : deep;
      if ((x * 7 + y * 5 + seed) % 13 === 0 && ch === mid) ch = dark;
      if ((x * 3 + y * 11 + seed) % 17 === 0 && ch === dark) ch = mid;
      row += ch;
    }
    rows.push(row);
  }
  const put = (x, y, ch) => {
    if (y < 0 || y >= rows.length || x < 0 || x >= width) return;
    rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1);
  };
  const tx = Math.floor(cx);
  put(tx, canopy - 1, 'm');
  put(tx + 1, canopy - 1, 'M');
  for (let i = 0; i < trunk; i += 1) {
    const isRoot = i === trunk - 1;
    let row = '.'.repeat(width);
    const chars = isRoot ? 'mmMM' : 'mM';
    const start = isRoot ? tx - 1 : tx;
    row = row.slice(0, start) + chars + row.slice(start + chars.length);
    rows.push(row.slice(0, width));
  }
  if (fruit) {
    const [shine, body, shade] = fruit;
    for (const [fx, fy] of fruitSpots) {
      put(fx, fy, shine);
      put(fx + 1, fy, body);
      put(fx, fy + 1, body);
      put(fx + 1, fy + 1, shade);
    }
  }
  return rows;
}

const appleLeaf = ['l', 'g', 'G', 'd'];
const orangeLeaf = ['g', 'G', 'd', 'd'];

function botRows(body, bodyDark, antenna, bottom) {
  return [
    antenna,
    '....S.....',
    '..zzzzzz..',
    `.zz${body}${body}${body}${body}zz.`,
    `sz${body}k${body}${body}k${body}zs`,
    `sz${body}${body}${body}${body}${bodyDark}${body}zs`,
    '.zzzzzzzz.',
    ...bottom,
  ];
}

export const orchardSprites = {
  // Hoyo para arbol: anillo de piedras con un cartelito de hoja, se ve distinto a los canteros
  treeSpotDry: { outline: true, rows: ['.....ggg.....', '.....gGg.....', '......m......', '..sSssmssSs..', '.sTtTtmtTtTs.', 'sSmmMmmMmmMSs'] },
  treeSpotWet: { outline: true, rows: ['.....ggg.....', '.....gGg.....', '......m......', '..sSssmssSs..', '.sMKMKmKMKMs.', 'sSKKKKKKKKKSs'] },

  // Arboles grandes: viven en la capa de atras, asi que pueden pasar por encima de los canteros
  appleTreeBig2: { outline: true, rows: treeRows({ width: 16, canopy: 11, trunk: 6, leaf: appleLeaf, seed: 2 }) },
  appleTreeBig3: {
    outline: true,
    rows: treeRows({
      width: 28,
      canopy: 19,
      trunk: 9,
      leaf: appleLeaf,
      seed: 4,
      fruit: ['Y', 'r', 'R'],
      fruitSpots: [[7, 4], [15, 3], [21, 6], [5, 9], [12, 8], [18, 11], [23, 10], [9, 13], [15, 14]],
    }),
  },
  orangeTree2: { outline: true, rows: treeRows({ width: 16, canopy: 11, trunk: 6, leaf: orangeLeaf, seed: 3 }) },
  orangeTree3: {
    outline: true,
    rows: treeRows({
      width: 28,
      canopy: 19,
      trunk: 9,
      leaf: orangeLeaf,
      seed: 5,
      fruit: ['Y', 'o', 'O'],
      fruitSpots: [[6, 5], [14, 3], [20, 7], [4, 10], [11, 9], [17, 12], [23, 11], [8, 14], [14, 15]],
    }),
  },

  bananaTree1: { outline: true, rows: ['g...g', 'lg.gl', '.gGg.', '..m..', '..m..'] },
  bananaTree2: {
    outline: true,
    rows: [
      '.ll.....ll.',
      'lggg...gggl',
      'g..gg.gg..g',
      '.....Gm....',
      '.....mm....',
      '.....mM....',
      '.....mM....',
      '.....mM....',
      '....mmMM...',
    ],
  },
  bananaTree3: {
    outline: true,
    rows: [
      '.........lll.........',
      '...lllll.lggl.llll...',
      '.llggggglgGGglggggll.',
      'lgggGGGGgGmGgGGGGgggl',
      'gGG....GGmmmGG....GGg',
      'G.....yyyMmMyyy.....G',
      '.....yYyyMmMyYyy.....',
      '.....yyyO.mM.yyyO....',
      '......yO..mM..yO.....',
      '..........mM.........',
      '..........mM.........',
      '..........mM.........',
      '..........mM.........',
      '..........mM.........',
      '..........mM.........',
      '..........mM.........',
      '..........mM.........',
      '..........mM.........',
      '.........mmMM........',
      '........mm..MM.......',
    ],
  },

  lettuce1: { outline: true, rows: ['.l.l.', 'lgGgl', '.gGg.'] },
  lettuce2: { outline: true, rows: ['..l.l..', '.lgggl.', 'lgGlGgl', '.gGGGg.'] },
  lettuce3: { outline: true, rows: ['...ll...', '.llggll.', 'lgglGggl', 'lglGGlgl', 'gGGgGGGg', '.gGGGGg.'] },

  strawberry1: { outline: true, rows: ['g.g', '.G.', '.G.'] },
  strawberry2: { outline: true, rows: ['.g...g.', 'gGg.gGg', '.gGgGg.', '...G...'] },
  strawberry3: {
    outline: true,
    rows: ['..g...g..', '.gGg.gGg.', 'gGgGgGgGg', '.gGgGgGg.', '.gr..grg.', 'rrYr.rYrr', 'rYrR.rrrR', '.rR...rR.'],
  },

  corn1: { outline: true, rows: ['.g.', 'gGg', '.G.', '.G.'] },
  corn2: { outline: true, rows: ['..g..', '.gG.g', 'g.Gg.', '.gG..', '..G..', '..G..'] },
  corn3: {
    outline: true,
    rows: [
      '....g...',
      '...gG.g.',
      '.g..G.g.',
      'g..yGg..',
      '..yYyG..',
      '.gyyy.G.',
      'g.yyOG.g',
      '..gyG.g.',
      '..g.G...',
      '...gG...',
      '....G...',
      '....G...',
    ],
  },

  pumpkin1: { outline: true, rows: ['g.g', 'gGg', '.G.'] },
  pumpkin2: { outline: true, rows: ['.g..g.', 'gGggGg', '.gGGg.', 'G.GG.G'] },
  pumpkin3: {
    outline: true,
    rows: ['....m.....', '..g.mg....', '.gGgm.....', '.oOoooOo..', 'oYooOoooO.', 'ooooOooooO', 'ooooOooooO', '.oOoOooOO.', '..OOOOOO..'],
  },

  // Robots ayudantes (2 cuadros cada uno). El regador ya esta en spriteDefs.
  harvestBot0: { outline: true, rows: botRows('o', 'O', '....rr....', ['..STTTTS..', '..tTtTtT..']) },
  harvestBot1: { outline: true, rows: botRows('o', 'O', '.....rr...', ['..STTTTS..', '..TtTtTt..']) },
  careBot0: { outline: true, rows: botRows('g', 'G', '....ll....', ['..SggggS..', '...e..e...']) },
  careBot1: { outline: true, rows: botRows('g', 'G', '.....ll...', ['..SggggS..', '..e....e..']) },
  plantBot0: { outline: true, rows: botRows('y', 'O', '....gg....', ['..SmmmmS..', '...mTTm...']) },
  plantBot1: { outline: true, rows: botRows('y', 'O', '.....gg...', ['..SmmmmS..', '...mTTm...']) },
};

export const orchardIcons = {
  lettuce: ['.ll..', 'lgglg', 'glGgl', 'gGGGg', '.GGG.'],
  strawberry: ['.g.g.', '.ggg.', 'rrYrr', 'rYrrR', '.rrR.', '..R..'],
  corn: ['..y..', '.yYy.', 'gyyyg', 'gyyOg', '.gGg.'],
  pumpkin: ['..m..', '.oOo.', 'oYoOo', 'ooOoO', '.OOO.'],
  orange: ['..g..', '.oogg', 'oYooo', 'ooooO', '.oOO.'],
  banana: ['...m.', '..yY.', '.yyY.', 'yyyy.', 'yyy..', '.y...'],
  robotHarvest: ['..r..', 'zzzzz', 'zkokz', 'zoooz', '.TTT.'],
  robotCare: ['..l..', 'zzzzz', 'zkgkz', 'zgggz', '.e.e.'],
  robotPlant: ['..g..', 'zzzzz', 'zkykz', 'zyyyz', '.mmm.'],
  tree: ['.ggg.', 'gGgGg', 'gGgGg', '.gmg.', '..m..'],
};

export const orchardBigIcons = {
  bigTreeSeed: ['...ll....', '..lggl...', '.lgGggl..', '.gGgGgg..', '..gGGg...', '....m....', '....m....', '..TTmTT..', '.TtTTtTT.'],
  bigOrange: ['....g....', '...gGg...', '.ooogooo.', 'oYoooooOO', 'oYoooooOO', 'oooooooOO', 'ooooooOOO', '.oooooOO.', '..OOOOO..'],
  bigBanana: ['.......mm', '......yYm', '....yyYy.', '..yyyYy..', '.yyyyy...', 'yyyyyO...', 'yyyOO....', '.yO......'],
  bigCorn: ['...g.....', '..gyy....', '.gyYyg...', '.gyyyg...', 'g.yyyOg..', 'g.yyyOg..', '.gyyOg...', '..gGg....', '...G.....'],
};

export const orchardMinis = {
  miniLettuce: ['.l.', 'lgl', 'gGg'],
  miniStrawberry: ['g.g', 'rGr', '.r.'],
  miniCorn: ['.y.', 'gyg', '.G.', '.G.'],
  miniPumpkin: ['.m.', 'oOo', '.O.'],
  miniOrange3: ['.ddd.', 'dodod', 'dGoGd', '.ddd.', '..m..', '..m..'],
  miniBanana1: ['g.g', '.m.', '.m.'],
  miniBanana2: ['g.g.g', '.gmg.', '..m..', '..m..'],
  miniBanana3: ['g.g.g', '.gmg.', '.ymy.', '..m..', '..m..'],
  miniTreeSpot: ['..m..', 'tmmmt'],
  miniBotHarvest: ['zoz', '.T.'],
  miniBotCare: ['zgz', '.s.'],
  miniBotPlant: ['zyz', '.m.'],
};
