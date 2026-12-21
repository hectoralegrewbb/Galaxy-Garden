// Sprites dibujados a mano en texto. Cada letra es un color de palette.js, '.' es transparente.
// El contorno exterior lo agrega textureFactory (outline: true), asi todo comparte el mismo borde redondeado.

const farmerHead = [
  '...wwwww....',
  '..wbbbbbww..',
  '.wbippppbbw.',
  '.wbppkpkpbw.',
  '.wbppppPpbw.',
  '.wbbpppppbw.',
  '..wwbbbbww..',
  '...wwwwww...',
];

const farmerBody = [
  '.sSoooooo...',
  '.sSooyoooop.',
  '.sSoooooo...',
  '.sSmmmmmm...',
  '..ooooooo...',
];

function farmerFrame(legs, bob = 0) {
  const rows = [...farmerHead, ...farmerBody, ...legs];
  return bob ? ['............', ...rows.slice(0, rows.length - 1)] : rows;
}

const legsIdle = ['..oo...oo...', '..MM...MM...', '.MMM...MMM..'];
const legsStepA = ['.oo.....oo..', '.MM.....MM..', 'MMM.....MMM.'];
const legsStepB = ['...oo.oo....', '...MMMMM....', '..MMM.MMM...'];

export const spriteDefs = {
  farmerIdle0: { outline: true, rows: farmerFrame(legsIdle) },
  farmerIdle1: { outline: true, rows: farmerFrame(legsIdle, 1) },
  farmerWalk0: { outline: true, rows: farmerFrame(legsStepA) },
  farmerWalk1: { outline: true, rows: farmerFrame(legsIdle, 1) },
  farmerWalk2: { outline: true, rows: farmerFrame(legsStepB) },
  farmerWalk3: { outline: true, rows: farmerFrame(legsIdle, 1) },
  farmerAct: {
    outline: true,
    rows: [
      '............',
      '............',
      '...wwwww....',
      '..wbbbbbww..',
      '.wbippppbbw.',
      '.wbppkpkpbw.',
      '.wbppppPpbw.',
      '.wbbpppppbw.',
      '..wwbbbbww..',
      '.sSwwwwww...',
      '.sSooyooo...',
      '.sSoooooopp.',
      '.sSmmmmmm...',
      '..ooooooo...',
      '.MMM...MMM..',
      '.MMM...MMM..',
    ],
  },

  // Brote recien plantado (todos los cultivos)
  sprout: {
    outline: true,
    rows: ['.l..l.', '.gllg.', '..gg..', '..G...'],
  },

  radish1: { outline: true, rows: ['g....g', 'lg..gl', '.gGGg.', '..GG..', '..G...'] },
  radish2: {
    outline: true,
    rows: ['.g....g.', 'lgg..ggl', 'lggGGggl', '.gGGGGg.', '...GG...', '...GG...'],
  },
  radish3: {
    outline: true,
    rows: [
      '.g......g.',
      'lgg....ggl',
      'lggg..gggl',
      '.ggGGGGgg.',
      '..gGGGGg..',
      '....GG....',
      '...eeee...',
      '..erreeE..',
      '..rrrrrE..',
      '...rrrE...',
    ],
  },

  carrot1: { outline: true, rows: ['g.g.g', '.ggg.', '..G..', '..G..'] },
  carrot2: {
    outline: true,
    rows: ['g.g..g.g', '.g.gg.g.', '.ggggGg.', '..gGGg..', '...GG...', '...GG...'],
  },
  carrot3: {
    outline: true,
    rows: [
      'g..g..g..g',
      '.g.gg.g.g.',
      '.gg.gggg..',
      '..ggGGgg..',
      '...gGGg...',
      '....GG....',
      '...oooo...',
      '...YoooO..',
      '....ooO...',
    ],
  },

  tomato1: { outline: true, rows: ['.g.g.', 'ggGgg', '.gGg.', '..G..', '..G..'] },
  tomato2: {
    outline: true,
    rows: [
      '....t....',
      '.gg.t.gg.',
      'gggGtGggg',
      '.ggGtGgg.',
      '..gGtGg..',
      '.ggGtGgg.',
      '..gGtGg..',
      '....t....',
      '....t....',
    ],
  },
  tomato3: {
    outline: true,
    rows: [
      '....t....',
      '.gg.t.gg.',
      'gggGtGggg',
      '.rrGtGgg.',
      'rYrrtGrr.',
      'rrrRtrYrr',
      '.RRgtrrrR',
      '..gGtRRR.',
      '.ggGtGgg.',
      '....t....',
      '....t....',
    ],
  },

  sunflower1: { outline: true, rows: ['..g..', '.gGg.', 'g.G.g', '..G..', '..G..'] },
  sunflower2: {
    outline: true,
    rows: [
      '...gg...',
      '..gGGg..',
      '...GG...',
      'gg.G....',
      'gGgG....',
      '...G.gg.',
      '...GgGg.',
      '...G....',
      '...G....',
      '...G....',
    ],
  },
  sunflower3: {
    outline: true,
    rows: [
      '...y.yy.y...',
      '..yyYyyYyy..',
      '.yYymmmmyYy.',
      '.yymMmmMmyy.',
      'yYymmMMmmyYy',
      '.yymMmmMmyy.',
      '.yYymmmmyYy.',
      '..yyYyyYyy..',
      '...y.yGy.y..',
      'gg....G.....',
      'gGg...G.....',
      '.gGG..G.gg..',
      '....GGGgGg..',
      '......G.....',
      '......G.....',
      '......G.....',
    ],
  },

  appleTree1: {
    outline: true,
    rows: ['..gg..', '.gGGg.', 'gGgGGg', '.gGGg.', '..m...', '..m...', '..m...'],
  },
  appleTree2: {
    outline: true,
    rows: [
      '.....gggg.....',
      '...ggGGggg....',
      '..gGgggGGgg...',
      '.gGggGgggGgg..',
      '.ggGgggGgGgg..',
      '..gggGGgggg...',
      '...ggGmgGg....',
      '.....mm.......',
      '.....mm.......',
      '.....mM.......',
      '.....mM.......',
      '....mmMM......',
    ],
  },
  appleTree3: {
    outline: true,
    rows: [
      '.......llggg..........',
      '....lggggggGGgg.......',
      '...lgggGGggggGGgg.....',
      '..lggrrgGGgggggGgg....',
      '..lgrYrrgggrrgggGgg...',
      '.lgggrRggggrYrggggGg..',
      '.lggGGgggGGgrRggrrgGg.',
      '.lgggGGgggggggggrYrGg.',
      '.ggrrggGgggrrgGgRrgGg.',
      '..grYrgGGggrYrgGggGg..',
      '..ggrRgggGggrRgggGGg..',
      '...gggGGggGgggGGGgg...',
      '....ggggGGmGGgggg.....',
      '.......Gg.mm.gG.......',
      '..........mm..........',
      '..........mM..........',
      '..........mM..........',
      '..........mM..........',
      '.........mmMM.........',
      '........mm.MMM........',
    ],
  },

  // Nave base (casa de la granja). Se apoya sobre el suelo con las patas.
  ship: {
    outline: true,
    rows: [
      '...............ww...............',
      '.............wwzzww.............',
      '...........wwzzzzzzww...........',
      '.........wwzzzbbbbzzzww.........',
      '........wzzzzbiibbbzzzzw........',
      '.......wzzzzzbibbbbzzzzzw.......',
      '......wzzzzzzbbbbBBzzzzzzw......',
      '......wzzzzzzzbBBBzzzzzzzw......',
      '.....wzzzzzzzzzzzzzzzzzzzzw.....',
      '.....wsszzzzzzzzzzzzzzzzsSw.....',
      '....rrrrrrrrrrrrrrrrrrrrrrRR....',
      '...rrYrrrrrrrrrrrrrrrrrrrrrRR...',
      '...wwwwwwwwwwwwwwwwwwwwwwwwsS...',
      '...wzzzzzwwwwzzzzzzzzzzzzzzsS...',
      '...wzbbbzwsswzzzzzzzzzzzzzzsS...',
      '...wzbibzwsswzzzzyyzzzzzzzzsS...',
      '...wzbbbzwsswzzzzyyzzzzzzzzsS...',
      '...wzzzzzwsswzzzzzzzzzzzzzzsS...',
      '...wwwwwwwsswwwwwwwwwwwwwwwsS...',
      '...SSSSSSSSSSSSSSSSSSSSSSSSSS...',
      '....SS....................SS....',
      '...SSS....................SSS...',
      '..SSSSS..................SSSSS..',
    ],
  },

  // Tanque de agua al costado de la nave
  waterTank: {
    outline: true,
    rows: [
      '..zzzzzz..',
      '.zbbbbbbz.',
      'zbiibbbbBz',
      'zbibbbbbBz',
      'zbbbbbbbBz',
      'zbbbbbbbBz',
      '.zBBBBBBz.',
      '..s....s..',
      '.sS....sS.',
    ],
  },

  // Caja de venta
  sellCrate: {
    outline: true,
    rows: [
      '.ygrrgyrg.....',
      'TTTTTTTTTTTT..',
      'TttttttttttT..',
      'TtmTTTTTTmtT..',
      'TtTmTTTTmTtT..',
      'TtTTmTTmTTtT..',
      'TtTTTmmTTTtT..',
      'TttttttttttT..',
      'mmmmmmmmmmmm..',
    ],
  },

  // Robot regador (flota), 2 cuadros
  waterBot0: {
    outline: true,
    rows: [
      '....yy....',
      '....S.....',
      '..zzzzzz..',
      '.zzbbbbzz.',
      'szbkbbkbzs',
      'szbbbbbbzs',
      '.zzzzzzzz.',
      '..SbbbbS..',
      '...b..b...',
    ],
  },
  waterBot1: {
    outline: true,
    rows: [
      '.....yy...',
      '....S.....',
      '..zzzzzz..',
      '.zzbbbbzz.',
      'szbkbbkbzs',
      'szbbbbbbzs',
      '.zzzzzzzz.',
      '..SbbbbS..',
      '..b....b..',
    ],
  },

  soilDry: { outline: true, rows: ['.TtTTtTTtTTtT.', 'tmtTmtTmtTmtmt', 'mmMmmMmmMmmMmm'] },
  soilWet: { outline: true, rows: ['.mMmmBmmMmmMm.', 'MKMmKMmKMmKMKM', 'KKKKKKKKKKKKKK'] },
  rockA: { outline: true, rows: ['..sss...', '.szzsss.', 'szssssSs', 'sssssSSS'] },
  rockB: { outline: true, rows: ['.ss..', 'szsS.', 'ssSSs'] },
  tuft: { outline: false, rows: ['.g.g.', 'gGgGg'] },
  flowerDeco: { outline: true, rows: ['.e.', 'eYe', '.e.', '.G.', 'gG.'] },
  flowerDecoB: { outline: true, rows: ['.u.', 'uYu', '.u.', '.G.', '.Gg'] },
  crackDeco: { outline: false, rows: ['m..m.', '.mm.m'] },
  signPost: {
    outline: true,
    rows: ['TTTTTTT', 'TmTmmTT', 'TTTTTTT', '...m...', '...m...', '...m...'],
  },
};

// Iconos de UI y de cosecha (chicos, siempre con contorno)
export const iconDefs = {
  coin: ['.yyy.', 'yYyyy', 'yyOyy', 'yyOyO', '.yOO.'],
  drop: ['..b..', '.bbb.', 'bibbb', 'bbbbB', '.bBB.'],
  dropEmpty: ['..s..', '.s.s.', 's...s', 's...s', '.sss.'],
  leaf: ['...gg', '.ggGg', 'glgGg', 'gGgg.', 'G....'],
  radish: ['g..g', '.gg.', 'reer', 'rrrE', '.rE.'],
  carrot: ['g.g', '.g.', 'ooo', 'ooO', '.o.', '.O.'],
  tomato: ['.gg.', 'rgrr', 'rYrr', 'rrrR', '.RR.'],
  sunflower: ['.yy.y', 'yymmy', 'ymMmy', 'yymmy', '.y.y.'],
  apple: ['..m.', '.rgr', 'rYrr', 'rrrR', '.RR.'],
  seedBag: ['.mm.', 'TTTT', 'TggT', 'TgGT', 'TTTT'],
  wateringCan: ['......b', 's..s.b.', 'sssss..', 'zbbbsS.', 'zbbbbS.', '.SSSS..'],
  robot: ['..y..', 'zzzzz', 'zkbkz', 'zbbbz', '.S.S.'],
  fuel: ['.rr..', 'rrrr.', 'rYrrR', 'rrrrR', 'rrrrR', '.RRR.'],
  planet: ['.ggg.', 'gGttg', 'gttGg', 'gGtgg', '.ggg.'],
  zoom: ['.ww..', 'w..w.', 'w..w.', '.ww.s', '....s'],
  soundOn: ['...w.', '.www.', 'wwww.', '.www.', '...w.'],
  soundOff: ['...s.', '.sss.', 'ssss.', '.sss.', '...s.'],
  hand: ['.w.w.', '.wwww', 'wwwww', 'wwwww', '.www.'],
  ship: ['..w..', '.wbw.', 'wwwww', 'rrrrr', 's...s'],
  arrowLeft: ['..w', '.ww', 'www', '.ww', '..w'],
  arrowRight: ['w..', 'ww.', 'www', 'ww.', 'w..'],
  arrowUp: ['..w..', '.www.', 'wwwww'],
  arrowDown: ['wwwww', '.www.', '..w..'],
  basket: ['.m..m.', 'mTTTTm', 'TtTtTt', 'tTtTtT', '.tttt.'],
  star: ['..y..', '.yYy.', 'yYYYy', '.yyy.', 'y...y'],
  lock: ['.sss.', 's...s', 'zzzzz', 'zzkzz', 'zzzzz'],
  close: ['w...w', '.w.w.', '..w..', '.w.w.', 'w...w'],
};

// Iconos grandes para los botones tactiles (a escala 1, igual que el resto del arte)
export const bigIconDefs = {
  bigCan: [
    '............b.',
    '...sss.....b.b',
    '..s...s...b...',
    '..zzzzzzzzb...',
    '.zzbbbbbbzz...',
    'szzbibbbbzz...',
    's.zbbbbbbz....',
    '..zbbbbbbz....',
    '..zBBBBBBz....',
    '...zzzzzz.....',
  ],
  bigSeed: [
    '...mm.....',
    '..m..m....',
    '..TTTT....',
    '.TTTTTT...',
    'TTgTTTTT..',
    'TgGgTTTT..',
    'TTgTTlTT..',
    'TTGTlGlT..',
    'TTTTTGTT..',
    '.TTTTTT...',
  ],
  bigShip: [
    '....ww....',
    '...wbbw...',
    '..wbibbw..',
    '.wzzzzzzw.',
    'rrrrrrrrrr',
    '.wwwwwwww.',
    '.s......s.',
    'ss......ss',
  ],
  bigApple: ['....m....', '...mg....', '.rrrgrrr.', 'rYrrrrrrR', 'rYrrrrrrR', 'rrrrrrrrR', 'rrrrrrrRR', '.rrrrrRR.', '..RRRRR..'],
  bigDropEmpty: ['...s...', '..s.s..', '.s...s.', 's.....s', 's.....s', 's.....s', '.s...s.', '..sss..'],
  bigHand: ['..w.w.....', '.ww.ww.w..', '.ww.ww.ww.', '.ww.ww.ww.', '.wwwwwwww.', 'wwwwwwwww.', 'wwwwwwwww.', '.wwwwwww..', '..wwwww...'],
  bigLeft: ['....ww', '...www', '..wwww', '.wwwww', 'wwwwww', '.wwwww', '..wwww', '...www', '....ww'],
  bigRight: ['ww....', 'www...', 'wwww..', 'wwwww.', 'wwwwww', 'wwwww.', 'wwww..', 'www...', 'ww....'],
  bigUp: ['....w....', '...www...', '..wwwww..', '.wwwwwww.', 'wwwwwwwww', '...www...', '...www...'],
};

// Iconos minis para la vista de planeta completo (sin contorno automatico, ya son chiquitos)
export const miniDefs = {
  miniSprout: ['.l.', 'lgl', '.G.'],
  miniGrow: ['.g.g.', 'gGgGg', '.gGg.', '..G..'],
  miniRadish: ['g.g', '.G.', 'rer', '.R.'],
  miniCarrot: ['g.g', '.G.', 'ooo', '.O.'],
  miniTomato: ['.g.', 'rgr', 'rGr', '.t.'],
  miniSunflower: ['.y.', 'ymy', '.y.', '.G.', '.G.'],
  miniApple1: ['.g.', 'gGg', '.m.'],
  miniApple2: ['.ggg.', 'gGgGg', '.gGg.', '..m..', '..m..'],
  miniApple3: ['.ggg.', 'grgrg', 'gGrGg', '.ggg.', '..m..', '..m..'],
  miniFarmer: ['.ww.', 'wbbw', '.oo.', '.oo.', '.MM.'],
  miniShip: ['...w...', '..wbw..', '.wwwww.', 'rrrrrrr', '.wwwww.', '.s...s.'],
  miniBot: ['zbz', '.s.'],
  miniTank: ['zbz', 'bbb', 's.s'],
  miniWilt: ['.t.t.', 'tmtmt', '.tmt.', '..m..'],
};
