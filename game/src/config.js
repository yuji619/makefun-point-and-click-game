// config.js — one place for the game's constants: canvas size, palette, item and scene ids.
// 灯塔守望者的一夜 · The Keeper's Night

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const TITLE_ZH = '灯塔守望者的一夜';
export const TITLE_EN = "THE KEEPER'S NIGHT";
export const LIGHTHOUSE_NAME = '白沙角灯塔';
export const SHIP_NAME = '海燕号';
export const KEEPER_NAME = '小满';
export const CAT_NAME = '煤球';

export const SCENES = {
  TITLE: 'title',
  COTTAGE: 'cottage',
  CLIFF: 'cliff',
  LAMP: 'lamp',
  ENDING: 'ending',
};

export const ITEMS = {
  oil: { id: 'oil', name: '煤油罐', desc: '装满煤油的铁罐，沉甸甸的。' },
  matches: { id: 'matches', name: '火柴盒', desc: '里面还剩 3 根火柴。' },
  key: { id: 'key', name: '铜钥匙', desc: '灯塔大门的铜钥匙，磨得发亮。' },
  cloth: { id: 'cloth', name: '镜头布', desc: '擦透镜用的软布，洗得发白。' },
};

export const MATCHES_START = 3;

// Warm interior palette vs. cold storm palette: the game swings between the two.
export const PALETTE = {
  warmWall: '#7a5230',
  warmWallDark: '#5a3a20',
  woodDark: '#4a2e18',
  woodMid: '#6b4423',
  fireGlow: '#ff9a3c',
  nightSkyTop: '#0b1026',
  nightSkyMid: '#1b2a52',
  stormSea: '#12263f',
  lampBrass: '#c9a227',
  beamGold: '#ffe9a8',
};
