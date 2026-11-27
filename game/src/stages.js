// The five stages of the escape, farmyard to kitchen, as plain data: walls, low fences the turkey
// can flap over, cover to hide in, ovens, knife blocks, corn, the farmer's rounds and the way out.
// Coordinates are field units: (0, 0) is the field's top-left corner, 996 x 668.

export const STAGES = [
  {
    id: 'farmyard',
    name: 'The Farmyard',
    objective: 'Slip past the farmer to the east gate',
    ground: 'yard',
    entry: [60, 560],
    exit: { x: 950, y: 270, w: 46, h: 120, label: 'EAST GATE' },
    walls: [
      [180, 40, 190, 120], // hen house
      [620, 470, 210, 130], // tool shed
      [0, 0, 996, 14], [0, 654, 996, 14], [0, 0, 14, 668], [982, 0, 14, 270], [982, 390, 14, 278],
    ],
    fences: [[420, 200, 14, 190], [600, 120, 220, 14], [300, 420, 200, 14]],
    cover: [
      { x: 470, y: 290, w: 70, h: 52, kind: 'hay', label: 'HAYSTACK' },
      { x: 80, y: 230, w: 66, h: 50, kind: 'hay' },
      { x: 860, y: 520, w: 70, h: 54, kind: 'hay' },
    ],
    ovens: [],
    knifeBlocks: [],
    corn: [[250, 300], [520, 470], [700, 220], [880, 140], [150, 450], [760, 380]],
    labels: [[275, 100, 'HEN HOUSE'], [725, 535, 'TOOL SHED'], [520, 600, 'MUD PATCH']],
    farmer: { start: [700, 300], patrol: [[700, 300], [860, 420], [560, 560], [300, 300], [560, 100]], speed: 1, cone: 210, throws: false },
    quips: ['Here, turkey turkey...', 'Thursday is coming, Gobbles!', 'Where did that bird go?'],
  },
  {
    id: 'barn',
    name: 'The Red Barn',
    objective: 'Cross the barn and out the hay door',
    ground: 'barn',
    entry: [50, 330],
    exit: { x: 950, y: 520, w: 46, h: 120, label: 'HAY DOOR' },
    walls: [
      [200, 14, 22, 230], [200, 424, 22, 230], // stall row west
      [460, 180, 22, 300], // centre beam
      [700, 14, 22, 200], [700, 380, 22, 274], // stall row east
      [0, 0, 996, 14], [0, 654, 996, 14], [0, 0, 14, 668], [982, 0, 14, 520], [982, 640, 14, 28],
    ],
    fences: [[300, 100, 14, 150], [560, 470, 120, 14], [800, 260, 140, 14]],
    cover: [
      { x: 280, y: 520, w: 72, h: 54, kind: 'hay', label: 'HAY BALES' },
      { x: 540, y: 80, w: 72, h: 54, kind: 'hay' },
      { x: 820, y: 120, w: 70, h: 52, kind: 'crate', label: 'FEED CRATE' },
    ],
    ovens: [],
    knifeBlocks: [],
    corn: [[110, 120], [340, 330], [600, 300], [620, 600], [860, 420], [900, 80]],
    labels: [[110, 560, 'STALL 1'], [330, 40, 'STALL 2'], [840, 330, 'LOFT LADDER']],
    farmer: { start: [600, 330], patrol: [[600, 330], [340, 330], [340, 600], [600, 600], [860, 400], [860, 120]], speed: 1.06, cone: 225, throws: true },
    quips: ['I see feathers!', 'Mind the knife, bird!', 'You can\'t hide in my barn.'],
  },
  {
    id: 'patch',
    name: 'Pumpkin Patch',
    objective: 'Duck the smokehouse oven, reach the porch',
    ground: 'patch',
    entry: [50, 120],
    exit: { x: 950, y: 300, w: 46, h: 120, label: 'PORCH STEPS' },
    walls: [
      [380, 250, 160, 110], // smokehouse
      [0, 0, 996, 14], [0, 654, 996, 14], [0, 0, 14, 668], [982, 0, 14, 300], [982, 420, 14, 248],
    ],
    fences: [[200, 14, 14, 200], [200, 440, 14, 214], [700, 160, 14, 180], [700, 460, 14, 194]],
    cover: [
      { x: 110, y: 330, w: 70, h: 56, kind: 'pumpkins', label: 'PUMPKINS' },
      { x: 600, y: 560, w: 72, h: 56, kind: 'pumpkins' },
      { x: 800, y: 90, w: 72, h: 56, kind: 'pumpkins' },
      { x: 280, y: 560, w: 60, h: 60, kind: 'scarecrow', label: 'SCARECROW' },
    ],
    ovens: [{ x: 430, y: 360, w: 60, h: 34, dir: 'down', offset: 0.4, label: 'SMOKER' }],
    knifeBlocks: [],
    corn: [[300, 120], [460, 160], [470, 520], [620, 340], [850, 560], [880, 230]],
    labels: [[460, 236, 'SMOKEHOUSE'], [810, 640, 'CORN ROWS']],
    farmer: { start: [600, 180], patrol: [[600, 180], [850, 360], [600, 470], [300, 470], [300, 200]], speed: 1.12, cone: 235, throws: true },
    quips: ['The smoker is warm, Gobbles!', 'Stop right there!', 'I know you\'re in the pumpkins.'],
  },
  {
    id: 'kitchen',
    name: 'The Kitchen',
    objective: 'Dodge the ovens and knives, reach the pantry',
    ground: 'kitchen',
    entry: [50, 560],
    exit: { x: 950, y: 60, w: 46, h: 120, label: 'PANTRY' },
    walls: [
      [14, 14, 300, 70], // counter north-west
      [420, 14, 340, 70], // ovens counter
      [300, 300, 260, 90], // kitchen island
      [760, 400, 90, 254], // fridge wall
      [0, 0, 996, 14], [0, 654, 996, 14], [0, 0, 14, 668], [982, 180, 14, 488], [982, 0, 14, 60],
    ],
    fences: [[620, 200, 14, 140], [150, 400, 120, 14]],
    cover: [
      { x: 90, y: 200, w: 90, h: 60, kind: 'table', label: 'UNDER THE TABLE' },
      { x: 640, y: 520, w: 70, h: 56, kind: 'basket', label: 'LAUNDRY BASKET' },
    ],
    ovens: [
      { x: 440, y: 84, w: 70, h: 26, dir: 'down', offset: 0, label: 'OVEN' },
      { x: 640, y: 84, w: 70, h: 26, dir: 'down', offset: 1.6, label: 'OVEN 2' },
    ],
    knifeBlocks: [{ x: 280, y: 40, dir: [1, 2.2], period: 2.4, offset: 0.8, label: 'KNIFE BLOCK' }, { x: 560, y: 380, dir: [1, 0.25], period: 2.8, offset: 1.9 }],
    corn: [[240, 140], [560, 240], [400, 470], [880, 300], [880, 560], [140, 600]],
    labels: [[164, 52, 'COUNTER'], [430, 345, 'ISLAND'], [805, 520, 'FRIDGE']],
    farmer: { start: [500, 520], patrol: [[500, 520], [200, 520], [200, 160], [700, 200], [880, 300]], speed: 1.2, cone: 250, throws: true },
    quips: ['Into the roasting pan with you!', 'The oven is preheated!', 'Corner it by the fridge!'],
  },
  {
    id: 'dining',
    name: 'Dining Room',
    objective: 'Past the feast table and out the back door',
    ground: 'dining',
    entry: [50, 120],
    exit: { x: 950, y: 520, w: 46, h: 120, label: 'BACK DOOR' },
    walls: [
      [320, 250, 360, 120], // feast table
      [14, 560, 200, 94], // sideboard
      [820, 14, 162, 90], // china cabinet
      [0, 0, 996, 14], [0, 654, 996, 14], [0, 0, 14, 668], [982, 0, 14, 520], [982, 640, 14, 28],
    ],
    fences: [[250, 120, 14, 130], [740, 380, 14, 150], [420, 470, 160, 14]],
    cover: [
      { x: 470, y: 370, w: 80, h: 40, kind: 'cloth', label: 'TABLECLOTH' },
      { x: 120, y: 330, w: 64, h: 56, kind: 'basket' },
      { x: 860, y: 260, w: 70, h: 56, kind: 'crate', label: 'WINE CRATE' },
    ],
    ovens: [{ x: 620, y: 14, w: 80, h: 30, dir: 'down', offset: 0.9, label: 'ROASTER' }],
    knifeBlocks: [{ x: 300, y: 600, dir: [1, -0.5], period: 2.1, offset: 0.3, label: 'CARVING SET' }, { x: 700, y: 240, dir: [0.4, -1], period: 2.6, offset: 1.4 }],
    corn: [[160, 220], [400, 160], [600, 470], [880, 400], [760, 600], [300, 450]],
    labels: [[500, 310, 'FEAST TABLE'], [900, 60, 'CHINA'], [110, 610, 'SIDEBOARD']],
    farmer: { start: [700, 160], patrol: [[700, 160], [880, 400], [600, 560], [250, 450], [180, 200]], speed: 1.28, cone: 265, throws: true },
    quips: ['Dinner is in ten minutes!', 'You\'re the main course, bird!', 'Block the back door!'],
  },
];
