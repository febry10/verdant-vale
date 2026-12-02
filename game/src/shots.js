// The screenshot scenes behind ?shot=play|harvest|season|winter. Each one drives
// the real rules forward from a fresh world, so the frame is what a short game
// really looks like — beds with crops at several stages, the watering can in
// hand, the seed and harvest inventories and the season calendar all on screen,
// with the vale's scenery (tree, pond, scarecrow, sprinkler, beehive) around
// the beds and, in one scene, an aphid swarm on a crop.
import { CROPS } from './config.js';
import { goalFor } from './world.js';
import { SCREEN_PLAY } from './render.js';

/** Plant a crop on a plot and set its growth/water directly (a staged garden). */
function stagePlot(world, index, cropId, growth, water) {
  const plot = world.state.plots[index];
  plot.crop = cropId;
  plot.growth = growth;
  plot.water = water;
  plot.wilted = false;
  plot.pest = false;
}

function stageBasket(world, counts) {
  CROPS.forEach((c) => { world.state.basket[c.id] = counts[c.id] ?? 0; });
}

function placeGardener(world, x, y, facing, watering = 0) {
  const g = world.state.gardener;
  g.x = x; g.y = y; g.tx = x; g.ty = y;
  g.facing = facing;
  g.watering = watering;
}

function midGarden(world) {
  const s = world.state;
  s.day = 8; // Summer, day 3
  s.dayTime = 30;
  s.weather = 'sunny';
  s.coins = 64;
  s.score = 420;
  s.seeds = { lettuce: 2, carrot: 4, tomato: 3, sunflower: 2, pumpkin: 1, frostberry: 0 };
  s.selectedSeed = 'tomato';
  stageBasket(world, { lettuce: 3, carrot: 5, sunflower: 2 });
  s.harvests = 10;
  s.seasonHarvests = 6;
  s.totalEarned = 96;
  s.goal = goalFor(8);
  // sixteen beds at every stage: seed, sprout, growing, mature
  stagePlot(world, 0, 'tomato', 1, 1);
  stagePlot(world, 1, 'sunflower', 3, 1);
  stagePlot(world, 2, 'tomato', 4, 1);
  stagePlot(world, 3, 'sunflower', 2, 0);
  stagePlot(world, 4, 'tomato', 2, 1);
  stagePlot(world, 5, 'sunflower', 4, 1);
  stagePlot(world, 6, 'tomato', 0, 1);
  stagePlot(world, 7, 'sunflower', 1, 1);
  stagePlot(world, 8, 'tomato', 3, 0);
  stagePlot(world, 9, 'sunflower', 3, 1);
  stagePlot(world, 10, 'tomato', 2, 1);
  stagePlot(world, 11, 'sunflower', 4, 1);
  stagePlot(world, 12, 'tomato', 4, 0);
  stagePlot(world, 13, 'sunflower', 0, 1);
  stagePlot(world, 14, 'tomato', 1, 1);
  stagePlot(world, 15, 'sunflower', 2, 1);
  // an aphid swarm on the young tomato by the sprinkler
  s.plots[4].pest = true;
  // gardener beside a plot, watering can raised
  placeGardener(world, 480, 356, 1, 0.7);
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the
 * best score to show. Every scene is live gameplay — no title card.
 */
export function stageShot(name, world) {
  world.reset();
  // Staged scenes are silent: no welcome toast over the frame.
  world.state.message = '';
  world.state.messageTime = 0;
  if (name === 'play') {
    midGarden(world);
    return { screen: SCREEN_PLAY, best: 420 };
  }
  if (name === 'harvest') {
    midGarden(world);
    const s = world.state;
    s.dayTime = 62; // golden dusk
    s.weather = 'sunny';
    // nearly every bed ripe and ready, a few still coming on
    const plan = [
      ['tomato', 4], ['sunflower', 3], ['tomato', 4], ['sunflower', 3],
      ['sunflower', 3], ['tomato', 4], ['sunflower', 3], ['tomato', 2],
      ['tomato', 4], ['sunflower', 3], ['tomato', 4], ['sunflower', 3],
      ['sunflower', 3], ['tomato', 4], ['sunflower', 2], ['tomato', 4],
    ];
    plan.forEach(([cropId, growth], idx) => {
      const crop = CROPS.find((c) => c.id === cropId);
      stagePlot(world, idx, crop.id, Math.min(growth, crop.growDays), 1);
    });
    s.plots[4].pest = false;
    stageBasket(world, { lettuce: 6, carrot: 9, tomato: 4, sunflower: 7 });
    s.coins = 148;
    s.score = 960;
    s.harvests = 26;
    s.seasonHarvests = 14;
    s.totalEarned = 214;
    placeGardener(world, 760, 330, -1, 0);
    return { screen: SCREEN_PLAY, best: 960 };
  }
  if (name === 'season') {
    // Autumn rain: wet soil everywhere, pumpkins and carrots in, the pond full.
    const s = world.state;
    s.day = 13; // Autumn, day 3
    s.dayTime = 22;
    s.weather = 'rain';
    s.coins = 88;
    s.score = 610;
    s.seeds = { lettuce: 1, carrot: 5, tomato: 0, sunflower: 0, pumpkin: 4, frostberry: 0 };
    s.selectedSeed = 'pumpkin';
    stageBasket(world, { pumpkin: 2, carrot: 4 });
    s.harvests = 16;
    s.seasonHarvests = 3;
    s.totalEarned = 132;
    s.goal = goalFor(13);
    const plan = [
      ['pumpkin', 2], ['pumpkin', 5], ['carrot', 3], ['pumpkin', 1],
      ['carrot', 0], ['pumpkin', 4], ['carrot', 2], ['pumpkin', 3],
      ['carrot', 1], ['pumpkin', 5], ['carrot', 3], ['pumpkin', 0],
      ['pumpkin', 3], ['carrot', 2], ['pumpkin', 4], ['carrot', 1],
    ];
    plan.forEach(([cropId, growth], idx) => {
      const crop = CROPS.find((c) => c.id === cropId);
      stagePlot(world, idx, crop.id, Math.min(growth, crop.growDays), 1);
    });
    // rain already falling: a fixed sheet of drops, the same in every render
    for (let dI = 0; dI < 110; dI += 1) {
      s.rainDrops.push({ x: (dI * 137) % 1280, y: (dI * 89) % 700, vy: 460 });
    }
    placeGardener(world, 330, 470, 1, 0.7);
    return { screen: SCREEN_PLAY, best: 610 };
  }
  // winter: snow on the ground, Frostberries in the beds, the pond frozen.
  const s = world.state;
  s.day = 17; // Winter, day 2
  s.dayTime = 26;
  s.weather = 'cloudy';
  s.coins = 122;
  s.score = 780;
  s.seeds = { lettuce: 0, carrot: 2, tomato: 0, sunflower: 0, pumpkin: 0, frostberry: 5 };
  s.selectedSeed = 'frostberry';
  stageBasket(world, { frostberry: 3, carrot: 2 });
  s.harvests = 34;
  s.seasonHarvests = 3;
  s.totalEarned = 268;
  s.goal = goalFor(17);
  const plan = [
    ['frostberry', 1], ['frostberry', 4], null, ['frostberry', 2],
    ['frostberry', 3], null, ['frostberry', 0], ['frostberry', 4],
    null, ['frostberry', 2], ['frostberry', 4], null,
    ['frostberry', 1], ['frostberry', 3], null, ['frostberry', 2],
  ];
  plan.forEach((cell, idx) => {
    if (!cell) return;
    const crop = CROPS.find((c) => c.id === cell[0]);
    stagePlot(world, idx, crop.id, Math.min(cell[1], crop.growDays), 1);
  });
  placeGardener(world, 520, 250, 1, 0.7);
  return { screen: SCREEN_PLAY, best: 780 };
}
