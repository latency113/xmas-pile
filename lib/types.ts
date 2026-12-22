export const GIFT_KINDS = [
  'box',
  'sock',
  'ring',
  'teddy',
  'candy',
  'ornament',
  'book',
  'mug',
  'star',
] as const;

export type GiftKind = (typeof GIFT_KINDS)[number];

export type GiftPlace = 'ground' | 'tree';

export const PLACE_LABELS: Record<GiftPlace, string> = {
  ground: 'ใต้ต้นไม้',
  tree: 'บนต้นไม้',
};

export const GIFT_LABELS: Record<GiftKind, string> = {
  box: 'กล่องของขวัญ',
  sock: 'ถุงเท้า',
  ring: 'เครื่องประดับ',
  teddy: 'ตุ๊กตา',
  candy: 'ลูกกวาด',
  ornament: 'ลูกบอลประดับ',
  book: 'หนังสือ',
  mug: 'โกโก้ร้อน',
  star: 'ดาว',
};

export type Gift = {
  id: string;
  giver: string;
  kind: GiftKind;
  message: string | null;
  place: GiftPlace;
  slot: number;
  /** manual spot in percent: scene for ground, tree box for tree; null on older rows */
  x: number | null;
  y: number | null;
  created_at: string;
};

export type GiftDraft = {
  giver: string;
  kind: GiftKind;
  message: string;
};

export type NewGift = GiftDraft & {
  place: GiftPlace;
  x: number;
  y: number;
};

export const PALETTE: Record<string, string> = {
  k: '#160f22',
  w: '#fff7ea',
  s: '#cfd8e6',
  r: '#ff4d5e',
  h: '#ff8a94',
  d: '#c22a44',
  y: '#ffd23f',
  o: '#ff9a3c',
  g: '#35d07f',
  b: '#4aa8ff',
  n: '#9a6239',
  t: '#d9a066',
  p: '#b06bff',
  c: '#6ee7ff',
  m: '#ff9ad5',
  v: '#6b4a8f',
  u: '#8b93a8',
};

/** 16x16 pixel sprites. "." is transparent. */
export const SPRITES: Record<GiftKind, string[]> = {
  box: [
    '................',
    '....kkk..kkk....',
    '...kyyykkyyyk...',
    '...kyyykkyyyk...',
    '....kkk..kkk....',
    '..kkkkkkkkkkkk..',
    '..khhhhyyrrrrk..',
    '..krrrryyrrrrk..',
    '..krrrryyrrrrk..',
    '..krrrryyrrrrk..',
    '..krrrryyrrrrk..',
    '..krrrryyrrrrk..',
    '..kddddyyddddk..',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
  ],
  sock: [
    '................',
    '..kkkkkkkk......',
    '..kwwwwwwk......',
    '..kwsssswk......',
    '..kwwwwwwk......',
    '..kkkkkkkk......',
    '..krrrrrrk......',
    '..krrrrrrk......',
    '..krrrrrrk......',
    '..krrrrrrk......',
    '..krrrrrrkkk....',
    '..krrrrrrrrrk...',
    '..krrrrrrrrrk...',
    '...krrrrrrrk....',
    '...kkkkkkkkk....',
    '................',
  ],
  ring: [
    '................',
    '......kkkk......',
    '.....kcccck.....',
    '....kccwwcck....',
    '....kccwwcck....',
    '.....kcccck.....',
    '......kkkk......',
    '....kkyyyykk....',
    '...kyykkkkyyk...',
    '...kyk....kyk...',
    '...kyk....kyk...',
    '...kyk....kyk...',
    '....kyk..kyk....',
    '.....kyyyyk.....',
    '......kkkk......',
    '................',
  ],
  teddy: [
    '................',
    '...kkk....kkk...',
    '..knnnk..knnnk..',
    '..knwnk..knwnk..',
    '..knnnkkkknnnk..',
    '..knnnnnnnnnnk..',
    '..knknnnnnnknk..',
    '..knnnnkknnnnk..',
    '..knnnnnnnnnnk..',
    '..knnnkkkknnnk..',
    '...knnnnnnnnk...',
    '..knnnnnnnnnnk..',
    '..knnttttttnnk..',
    '..knnttttttnnk..',
    '..knnk....knnk..',
    '...kk......kk...',
  ],
  candy: [
    '................',
    '................',
    '.....kkkkkk.....',
    '...kkwwwwwwkk...',
    '..kwwrrrrrrwwk..',
    '.kwwrrrrrrrrwwk.',
    '.kwrrwwrrwwrrwk.',
    '.kwrwwrrrrwwrwk.',
    '.kwrwwrrrrwwrwk.',
    '.kwrrwwrrwwrrwk.',
    '.kwwrrrrrrrrwwk.',
    '..kwwrrrrrrwwk..',
    '...kkwwwwwwkk...',
    '.....kkkkkk.....',
    '................',
    '................',
  ],
  ornament: [
    '................',
    '......kkkk......',
    '......kyyk......',
    '.....kkkkkk.....',
    '...kkbbbbbbkk...',
    '..kbbbbbbbbbbk..',
    '.kbbbwwbbbbbbbk.',
    '.kbbwwwwbbbbbbk.',
    '.kbbbwwbbbbbbbk.',
    '.kbbbbbbbbbbbbk.',
    '.kbbbbbbbbbbbbk.',
    '..kbbbbbbbbbbk..',
    '...kkbbbbbbkk...',
    '.....kkkkkk.....',
    '................',
    '................',
  ],
  book: [
    '................',
    '..kkkkkkkkkkkk..',
    '..kppppppppppk..',
    '..kppppyyppppk..',
    '..kpppyyyypppk..',
    '..kppppyyppppk..',
    '..kppppppppppk..',
    '..kppppppppppk..',
    '..kppppppppppk..',
    '..kppppppppppk..',
    '..kppppppppppk..',
    '..kwwwwwwwwwwk..',
    '..kwwwwwwwwwwk..',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
  ],
  mug: [
    '................',
    '....kkkkkk......',
    '....kwwwwk..kk..',
    '....kwmmwk.kyyk.',
    '....kwmmwk.kyyk.',
    '....kwwwwk.kyyk.',
    '....kwwwwk..kk..',
    '....kwwwwk......',
    '....kwwwwk......',
    '....kwwwwk......',
    '...kkwwwwkk.....',
    '...kwwwwwwk.....',
    '....kkkkkk......',
    '................',
    '................',
    '................',
  ],
  star: [
    '.......kk.......',
    '......kyyk......',
    '......kyyk......',
    '.....kyyyyk.....',
    '.....kyyyyk.....',
    'kkkkkkyyyykkkkkk',
    'kyyyyyyyyyyyyyyk',
    '.kyyyyyyyyyyyyk.',
    '..kyyyyyyyyyyk..',
    '...kyyyyyyyyk...',
    '..kyyykkyyyyk...',
    '..kyykkkkyyyk...',
    '.kyyk....kyyk...',
    '.kkk......kkk...',
    '................',
    '................',
  ],
};
