// Verdant Vale — every tuning number, crop, season and colour in one place.
// The garden is a fixed 1280x720 logical field; the renderer scales it to the window,
// so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds. */
export const STEP = 1 / 60;

/** Real seconds in one in-game day. */
export const DAY_SECONDS = 75;

/** Days in each season; a year is four seasons. */
export const SEASON_DAYS = 5;

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#8fd694', dark: '#3f7d4a', sky: '#bfe6f2', ground: '#7fae62' },
  { id: 'summer', name: 'Summer', color: '#ffd94d', dark: '#a67c00', sky: '#a8dcf0', ground: '#8fae4e' },
  { id: 'autumn', name: 'Autumn', color: '#f28c3c', dark: '#8a4b12', sky: '#e8c9a0', ground: '#a08a52' },
  { id: 'winter', name: 'Winter', color: '#a8d8f0', dark: '#3d6b8a', sky: '#cfdde8', ground: '#9db3a4' },
];

export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', icon: '☀' },
  { id: 'cloudy', name: 'Cloudy', icon: '☁' },
  { id: 'rain', name: 'Rain', icon: '☂' },
];

/**
 * Crops. growDays counts watered days to maturity; price is the seed cost,
 * sell is what a harvested crop earns. seasons lists the seasons a crop
 * can be planted in — out of season the seed packet is greyed out.
 */
export const CROPS = [
  { id: 'lettuce', name: 'Lettuce', seed: 3, sell: 6, growDays: 2, seasons: ['spring'], color: '#7ed957', leaf: '#4da34d' },
  { id: 'carrot', name: 'Carrot', seed: 4, sell: 9, growDays: 3, seasons: ['spring', 'autumn'], color: '#f28c3c', leaf: '#3f9e4d' },
  { id: 'tomato', name: 'Tomato', seed: 6, sell: 14, growDays: 4, seasons: ['summer'], color: '#e5484d', leaf: '#2f7d32' },
  { id: 'sunflower', name: 'Sunflower', seed: 5, sell: 12, growDays: 3, seasons: ['summer'], color: '#ffd94d', leaf: '#4d8a3f' },
  { id: 'pumpkin', name: 'Pumpkin', seed: 8, sell: 22, growDays: 5, seasons: ['autumn'], color: '#ef7d1a', leaf: '#3d7a2e' },
  { id: 'frostberry', name: 'Frostberry', seed: 7, sell: 18, growDays: 4, seasons: ['winter'], color: '#7ec8f2', leaf: '#5b8fb0' },
];

/** Growth stages a crop passes through, as fractions of growDays. */
export const STAGES = ['seed', 'sprout', 'growing', 'mature'];

export const BEDS = { cols: 4, rows: 4, x: 88, y: 142, plotW: 138, plotH: 100, gapX: 20, gapY: 13 };

export const START_COINS = 30;
export const START_SEEDS = { lettuce: 3, carrot: 3, tomato: 0, sunflower: 2, pumpkin: 0, frostberry: 0 };

export const PALETTE = {
  panel: '#2e2118',
  panelSoft: '#4a3423',
  text: '#fff8e7',
  muted: '#d8c9a8',
  gold: '#ffd94d',
  soil: '#6b4a2f',
  soilWet: '#4e3421',
  bedEdge: '#8a6b45',
  grass: '#79a85b',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'verdant-vale.best';
