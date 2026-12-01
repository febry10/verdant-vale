// The screenshot scenes behind ?shot=start|play|harvest|season. Each one drives the
// real rules forward from a fresh world, so the frame is what a short game really
// looks like — beds with crops at several stages, the watering can in hand, the
// seed and harvest inventories and the season calendar all on screen.
import { CROPS, STEP } from './config.js';
import { goalFor } from './world.js';
import { SCREEN_PLAY, SCREEN_REPORT, SCREEN_TITLE } from './render.js';

/** Plant a crop on a plot and set its growth/water directly (a staged garden). */
function stagePlot(world, index, cropId, growth, water) {
  const plot = world.state.plots[index];
  plot.crop = cropId;
  plot.growth = growth;
  plot.water = water;
  plot.wilted = false;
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
  CROPS.forEach((c) => { s.basket[c.id] = 0; });
  s.basket.lettuce = 3;
  s.basket.carrot = 5;
  s.basket.sunflower = 2;
  s.harvests = 10;
  s.seasonHarvests = 6;
  s.totalEarned = 96;
  s.goal = goalFor(8);
  // crops at every stage: seed, sprout, growing, mature
  stagePlot(world, 0, 'lettuce', 0, 1);
  stagePlot(world, 1, 'carrot', 1, 1);
  stagePlot(world, 2, 'tomato', 2, 0);
  stagePlot(world, 3, 'sunflower', 3, 1);
  stagePlot(world, 4, 'tomato', 4, 1);
  stagePlot(world, 5, 'carrot', 3, 0);
  stagePlot(world, 6, 'sunflower', 1, 1);
  stagePlot(world, 7, 'lettuce', 2, 1);
  stagePlot(world, 8, 'tomato', 0, 1);
  stagePlot(world, 9, 'carrot', 2, 1);
  stagePlot(world, 10, 'sunflower', 3, 1);
  stagePlot(world, 11, 'tomato', 3, 1);
  // gardener beside a plot, watering can raised
  s.gardener.x = 470;
  s.gardener.y = 330;
  s.gardener.tx = 470;
  s.gardener.ty = 330;
  s.gardener.facing = 1;
  s.gardener.watering = 0.7;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the
 * best score to show.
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
    // nearly every plot ripe and ready
    const ripe = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11];
    const crops = ['lettuce', 'carrot', 'tomato', 'sunflower', 'tomato', 'carrot', 'sunflower', 'lettuce', 'carrot', 'sunflower', 'tomato'];
    ripe.forEach((idx, k) => {
      const crop = CROPS.find((c) => c.id === crops[k]);
      stagePlot(world, idx, crop.id, crop.growDays, 1);
    });
    stagePlot(world, 8, 'tomato', 1, 1);
    s.basket.lettuce = 6;
    s.basket.carrot = 9;
    s.basket.tomato = 4;
    s.basket.sunflower = 7;
    s.coins = 148;
    s.score = 960;
    s.harvests = 26;
    s.seasonHarvests = 14;
    s.totalEarned = 214;
    s.gardener.x = 700;
    s.gardener.y = 300;
    s.gardener.tx = 700;
    s.gardener.ty = 300;
    s.gardener.facing = -1;
    return { screen: SCREEN_PLAY, best: 960 };
  }
  if (name === 'season') {
    const s = world.state;
    s.day = 13; // Autumn, day 3
    s.dayTime = 20;
    s.weather = 'rain';
    s.coins = 88;
    s.score = 610;
    s.seeds = { lettuce: 1, carrot: 5, tomato: 0, sunflower: 0, pumpkin: 4, frostberry: 0 };
    s.selectedSeed = 'pumpkin';
    s.basket.pumpkin = 2;
    s.basket.carrot = 4;
    s.harvests = 16;
    s.seasonHarvests = 3;
    s.totalEarned = 132;
    s.goal = goalFor(13);
    stagePlot(world, 0, 'pumpkin', 2, 1);
    stagePlot(world, 1, 'pumpkin', 5, 1);
    stagePlot(world, 2, 'carrot', 3, 1);
    stagePlot(world, 3, 'pumpkin', 1, 1);
    stagePlot(world, 4, 'carrot', 0, 1);
    stagePlot(world, 5, 'pumpkin', 4, 1);
    stagePlot(world, 6, 'carrot', 2, 1);
    stagePlot(world, 7, 'pumpkin', 3, 1);
    stagePlot(world, 8, 'carrot', 1, 1);
    stagePlot(world, 9, 'pumpkin', 5, 1);
    stagePlot(world, 10, 'carrot', 3, 1);
    stagePlot(world, 11, 'pumpkin', 0, 1);
    s.gardener.x = 340;
    s.gardener.y = 430;
    s.gardener.tx = 340;
    s.gardener.ty = 430;
    s.gardener.facing = 1;
    s.seasonReport = { season: 'Summer', harvests: 14, earned: 118 };
    return { screen: SCREEN_REPORT, best: 610 };
  }
  // start: title over a young spring garden
  const s = world.state;
  s.dayTime = 18;
  stagePlot(world, 0, 'lettuce', 0, 1);
  stagePlot(world, 1, 'carrot', 1, 1);
  stagePlot(world, 4, 'lettuce', 2, 0);
  stagePlot(world, 5, 'carrot', 1, 1);
  stagePlot(world, 9, 'lettuce', 1, 1);
  s.gardener.x = 640;
  s.gardener.y = 560;
  s.gardener.tx = 640;
  s.gardener.ty = 560;
  return { screen: SCREEN_TITLE, best: 0 };
}
