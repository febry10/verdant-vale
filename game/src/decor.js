// Verdant Vale — the scenery that fills the vale around the beds: an old apple
// tree, a pond, a scarecrow, the sprinkler, a beehive, a wheelbarrow and the
// stone path from the gate. Pure layout data plus the small seasonal helpers
// the renderer needs; nothing here draws, so the outline of the game reads as
// beds (world.js) + scenery (here) + ink (render.js).

/** The apple tree in the top-right corner: trunk base and canopy centre. */
export const TREE = { x: 1152, y: 252, trunkW: 26, canopyR: 86, apples: 7 };

/** The pond in the bottom-right: an ellipse with lily pads and a reed edge. */
export const POND = { x: 1064, y: 512, rx: 168, ry: 62, lilies: 4 };

/** The scarecrow standing guard between the beds and the pond. */
export const SCARECROW = { x: 800, y: 330 };

/** The sprinkler at the beds' right edge; its spray waters the two nearest beds in play. */
export const SPRINKLER = { x: 726, y: 452, range: 120 };

/** The beehive on its stand, left of the tree. */
export const BEEHIVE = { x: 986, y: 218 };

/** The wheelbarrow resting by the fence, full of harvested greens. */
export const WHEELBARROW = { x: 872, y: 560 };

/** Stepping stones from the gate (right) curving to the beds: fixed, hand-placed. */
export const PATH_STONES = [
  { x: 1240, y: 420, r: 17 }, { x: 1196, y: 436, r: 15 }, { x: 1154, y: 424, r: 16 },
  { x: 1112, y: 442, r: 14 }, { x: 1072, y: 428, r: 15 }, { x: 1030, y: 446, r: 14 },
  { x: 988, y: 432, r: 15 }, { x: 946, y: 448, r: 13 }, { x: 906, y: 434, r: 14 },
  { x: 864, y: 450, r: 13 }, { x: 824, y: 438, r: 14 }, { x: 784, y: 452, r: 13 },
  { x: 748, y: 440, r: 12 },
];

/** Flower patches scattered over the right-hand meadow: {x, y, spread, hue set}. */
export const FLOWER_PATCHES = [
  { x: 820, y: 210, n: 7 }, { x: 940, y: 300, n: 6 }, { x: 830, y: 520, n: 6 },
  { x: 1180, y: 580, n: 5 }, { x: 760, y: 250, n: 5 },
];

/** Deterministic pseudo-random from an integer seed (scenery never flickers between frames). */
export function scatter(seed, salt) {
  const v = Math.sin(seed * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/** Snow settles on the tree, the fence and the hive in winter; the pond freezes over. */
export function winterDressing(seasonId) {
  return seasonId === 'winter'
    ? { snowCaps: true, pondFrozen: true, bareTree: false }
    : { snowCaps: false, pondFrozen: false, bareTree: false };
}

/** Autumn drops the tree's leaves to a russet canopy; spring dresses it in blossom. */
export function canopyStyle(seasonId) {
  if (seasonId === 'autumn') return { leaf: '#d98a3c', leafDark: '#b06a24', fruit: '#e5484d' };
  if (seasonId === 'winter') return { leaf: '#7a94a8', leafDark: '#5b7a94', fruit: null };
  if (seasonId === 'spring') return { leaf: '#8fd694', leafDark: '#5da868', fruit: '#ffb7d5' };
  return { leaf: '#5da24d', leafDark: '#3f7d33', fruit: '#e5484d' };
}
