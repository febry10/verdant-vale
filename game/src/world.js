// Verdant Vale — the world: plots, crops, the gardener, seasons, weather,
// inventories, coins, goals and the day cycle. Pure simulation, no drawing here.
import { BEDS, CROPS, DAY_SECONDS, SEASON_DAYS, SEASONS, START_COINS, START_SEEDS, STEP, WEATHERS } from './config.js';
import { clearInfestation, rollInfestation } from './pests.js';
import { SPRINKLER } from './decor.js';

export const EVENT_NONE = 0;
export const EVENT_PLANT = 1 << 0;
export const EVENT_WATER = 1 << 1;
export const EVENT_HARVEST = 1 << 2;
export const EVENT_NEW_DAY = 1 << 3;
export const EVENT_NEW_SEASON = 1 << 4;
export const EVENT_WILT = 1 << 5;
export const EVENT_GOAL = 1 << 6;
export const EVENT_PEST = 1 << 7;

export const PLOT_COUNT = BEDS.cols * BEDS.rows;

/** Plot centre in field coordinates. */
export function plotCenter(index) {
  const col = index % BEDS.cols;
  const row = Math.floor(index / BEDS.cols);
  return {
    x: BEDS.x + col * (BEDS.plotW + BEDS.gapX) + BEDS.plotW / 2,
    y: BEDS.y + row * (BEDS.plotH + BEDS.gapY) + BEDS.plotH / 2,
  };
}

/** Plot rectangle, for hit testing. */
export function plotRect(index) {
  const col = index % BEDS.cols;
  const row = Math.floor(index / BEDS.cols);
  return {
    x: BEDS.x + col * (BEDS.plotW + BEDS.gapX),
    y: BEDS.y + row * (BEDS.plotH + BEDS.gapY),
    w: BEDS.plotW,
    h: BEDS.plotH,
  };
}

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

export function seasonOf(day) {
  const index = Math.floor((day - 1) / SEASON_DAYS) % 4;
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_DAYS) + 1;
}

export function yearOf(day) {
  return Math.floor((day - 1) / (SEASON_DAYS * 4)) + 1;
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = cropById(plot.crop);
  const frac = plot.growth / crop.growDays;
  if (frac >= 1) return 3;
  if (frac >= 0.66) return 2;
  if (frac >= 0.33) return 1;
  return 0;
}

export function isMature(plot) {
  return plot.crop !== null && stageOf(plot) === 3;
}

export function goalFor(day) {
  const season = seasonOf(day);
  const year = yearOf(day);
  const target = 4 + (year - 1) * 2;
  return { text: `Harvest ${target} ${season.name} crops`, target, season: season.id };
}

export function createWorld(random) {
  const state = {
    day: 1,
    dayTime: 0, // seconds into the current day
    coins: START_COINS,
    score: 0,
    harvests: 0,
    seasonHarvests: 0,
    seeds: { ...START_SEEDS },
    basket: {}, // crop id -> harvested count (this season)
    selectedSeed: 'carrot',
    plots: [],
    gardener: { x: 640, y: 520, tx: 640, ty: 520, speed: 340, watering: 0, facing: 1 },
    weather: 'sunny',
    weatherTime: 0,
    hoverPlot: -1,
    shopOpen: false,
    message: '',
    messageTime: 0,
    goal: goalFor(1),
    seasonReport: null, // { season, harvests, earned } shown at season end
    particles: [], // water drops, sparkles, leaves: {x,y,vx,vy,life,maxLife,kind,color,size}
    rainDrops: [],
    totalEarned: 0,
  };
  for (let i = 0; i < PLOT_COUNT; i += 1) {
    state.plots.push({ crop: null, growth: 0, water: 0, wilted: false, sparkle: 0, pest: false });
  }
  CROPS.forEach((c) => { state.basket[c.id] = 0; });

  function say(text) {
    state.message = text;
    state.messageTime = 4;
  }

  function pickWeather() {
    const roll = random.next();
    const season = seasonOf(state.day);
    if (season.id === 'winter') return roll < 0.35 ? 'rain' : roll < 0.7 ? 'cloudy' : 'sunny';
    if (season.id === 'summer') return roll < 0.2 ? 'rain' : roll < 0.45 ? 'cloudy' : 'sunny';
    return roll < 0.3 ? 'rain' : roll < 0.6 ? 'cloudy' : 'sunny';
  }

  function burst(x, y, kind, color, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const a = random.next() * Math.PI * 2;
      const s = speed * (0.4 + random.next() * 0.8);
      state.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - speed * 0.5,
        life: 0.6 + random.next() * 0.4, maxLife: 1, kind, color, size: 2 + random.next() * 3,
      });
    }
  }

  function canPlant(crop) {
    return crop.seasons.includes(seasonOf(state.day).id);
  }

  function plant(index) {
    const plot = state.plots[index];
    if (plot.crop) return EVENT_NONE;
    const crop = cropById(state.selectedSeed);
    if (!crop) return EVENT_NONE;
    if (!canPlant(crop)) { say(`${crop.name} cannot grow in ${seasonOf(state.day).name}.`); return EVENT_NONE; }
    if ((state.seeds[crop.id] ?? 0) <= 0) { say(`No ${crop.name} seeds left — buy more in the shop (B).`); return EVENT_NONE; }
    state.seeds[crop.id] -= 1;
    plot.crop = crop.id;
    plot.growth = 0;
    plot.water = 0;
    plot.wilted = false;
    plot.pest = false;
    burst(plotCenter(index).x, plotCenter(index).y, 'leaf', crop.leaf, 10, 60);
    say(`Planted ${crop.name}. Water it every day!`);
    return EVENT_PLANT;
  }

  function water(index) {
    const plot = state.plots[index];
    if (!plot.crop) { say('Nothing planted here yet.'); return EVENT_NONE; }
    if (plot.water >= 1) { say('Already watered today.'); return EVENT_NONE; }
    plot.water = 1;
    if (plot.wilted) { plot.wilted = false; say('Revived! The plant perks up.'); }
    const c = plotCenter(index);
    state.gardener.watering = 0.7;
    for (let i = 0; i < 16; i += 1) {
      state.particles.push({
        x: state.gardener.x + state.gardener.facing * 26, y: state.gardener.y - 6,
        vx: state.gardener.facing * (60 + random.next() * 90), vy: 40 + random.next() * 60,
        life: 0.5 + random.next() * 0.3, maxLife: 0.8, kind: 'drop', color: '#6fc4f2', size: 2 + random.next() * 2,
      });
    }
    void c;
    return EVENT_WATER;
  }

  function harvest(index) {
    const plot = state.plots[index];
    if (!isMature(plot)) return EVENT_NONE;
    const crop = cropById(plot.crop);
    state.basket[crop.id] += 1;
    state.coins += crop.sell;
    state.totalEarned += crop.sell;
    state.score += crop.sell * 10 + 5;
    state.harvests += 1;
    state.seasonHarvests += 1;
    const c = plotCenter(index);
    burst(c.x, c.y - 10, 'spark', '#ffd94d', 14, 90);
    plot.crop = null;
    plot.growth = 0;
    plot.water = 0;
    plot.wilted = false;
    plot.pest = false;
    say(`Harvested ${crop.name} (+${crop.sell} coins)!`);
    let events = EVENT_HARVEST;
    if (state.seasonHarvests >= state.goal.target) {
      state.score += 100;
      say(`Season goal complete! +100 points.`);
      state.goal = { ...state.goal, target: state.goal.target + 4 };
      events |= EVENT_GOAL;
    }
    return events;
  }

  /** Clicking a plot does the sensible thing for its state. */
  function actOnPlot(index) {
    const plot = state.plots[index];
    if (plot.crop === null) return plant(index);
    if (clearInfestation(plot)) { // brush the aphid swarm off first
      const c = plotCenter(index);
      burst(c.x, c.y - 8, 'leaf', '#a8d86a', 12, 70);
      say('Shooed the pests away! The crop can grow again.');
      return EVENT_PEST;
    }
    if (plot.wilted) { // clear a dead plant
      plot.crop = null; plot.growth = 0; plot.water = 0; plot.wilted = false; plot.pest = false;
      say('Cleared the wilted plant.');
      return EVENT_NONE;
    }
    if (isMature(plot)) return harvest(index);
    return water(index);
  }

  function buySeed(cropId) {
    const crop = cropById(cropId);
    if (!crop) return false;
    if (state.coins < crop.seed) { say(`Not enough coins for ${crop.name} seeds.`); return false; }
    state.coins -= crop.seed;
    state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
    say(`Bought 1 ${crop.name} seed.`);
    return true;
  }

  function endDay() {
    let events = EVENT_NEW_DAY;
    let wilted = 0;
    // The sprinkler arcs over the two beds nearest it at dawn and waters them.
    const byDistance = state.plots
      .map((plot, i) => ({ i, d: Math.hypot(plotCenter(i).x - SPRINKLER.x, plotCenter(i).y - SPRINKLER.y) }))
      .sort((a, b) => a.d - b.d);
    for (const { i } of byDistance.slice(0, 2)) {
      if (state.plots[i].crop) state.plots[i].water = 1;
    }
    for (const plot of state.plots) {
      if (!plot.crop) continue;
      if (plot.pest) {
        plot.water = 0; // a pested crop stalls: no growth until the swarm is cleared
      } else if (plot.water >= 1) {
        plot.growth += 1;
        plot.water = 0;
      } else if (!isMature(plot)) {
        plot.wilted = true;
        wilted += 1;
      }
      plot.sparkle = 0;
    }
    if (wilted > 0) {
      say(`${wilted} plant${wilted > 1 ? 's' : ''} wilted without water!`);
      events |= EVENT_WILT;
    }
    const infested = rollInfestation(state.plots, stageOf, random);
    if (infested >= 0) {
      say('Aphids settled on a crop overnight — click it to shoo them off!');
      events |= EVENT_PEST;
    }
    const oldSeason = seasonOf(state.day);
    state.day += 1;
    state.dayTime = 0;
    state.weather = pickWeather();
    state.weatherTime = 0;
    if (state.weather === 'rain') {
      for (const plot of state.plots) if (plot.crop) plot.water = 1;
      say('Rain overnight watered every crop!');
    }
    const newSeason = seasonOf(state.day);
    if (newSeason.id !== oldSeason.id) {
      state.seasonReport = { season: oldSeason.name, harvests: state.seasonHarvests, earned: state.totalEarned };
      state.seasonHarvests = 0;
      CROPS.forEach((c) => { state.basket[c.id] = 0; });
      state.goal = goalFor(state.day);
      events |= EVENT_NEW_SEASON;
    }
    return events;
  }

  function step(dt, moveX, moveY, act) {
    let events = EVENT_NONE;
    // Day clock.
    state.dayTime += dt;
    if (state.dayTime >= DAY_SECONDS) events |= endDay();
    state.weatherTime += dt;
    if (state.weatherTime > 25) {
      state.weather = pickWeather();
      state.weatherTime = 0;
      if (state.weather === 'rain') {
        for (const plot of state.plots) if (plot.crop) plot.water = Math.max(plot.water, 0.5);
      }
    }
    if (state.messageTime > 0) state.messageTime -= dt;

    // Gardener movement toward target.
    const g = state.gardener;
    const dx = g.tx - g.x;
    const dy = g.ty - g.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const s = Math.min(dist, g.speed * dt);
      g.x += (dx / dist) * s;
      g.y += (dy / dist) * s;
      g.facing = dx < -2 ? -1 : dx > 2 ? 1 : g.facing;
    }
    if (moveX !== 0 || moveY !== 0) {
      g.x = Math.max(60, Math.min(1220, g.x + moveX * g.speed * dt));
      g.y = Math.max(150, Math.min(600, g.y + moveY * g.speed * dt));
      g.tx = g.x;
      g.ty = g.y;
      if (moveX !== 0) g.facing = moveX > 0 ? 1 : -1;
    }
    if (g.watering > 0) g.watering -= dt;

    // Rain drops.
    if (state.weather === 'rain') {
      for (let i = 0; i < 3; i += 1) {
        state.rainDrops.push({ x: random.next() * 1280, y: -10, vy: 420 + random.next() * 160 });
      }
    }
    for (let i = state.rainDrops.length - 1; i >= 0; i -= 1) {
      const d = state.rainDrops[i];
      d.y += d.vy * dt;
      if (d.y > 720) state.rainDrops.splice(i, 1);
    }
    // Particles.
    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const p = state.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 160 * dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    // Mature sparkle.
    for (const plot of state.plots) {
      if (isMature(plot)) {
        plot.sparkle += dt;
        if (plot.sparkle > 0.5) {
          plot.sparkle = 0;
          const c = plotCenter(state.plots.indexOf(plot));
          state.particles.push({
            x: c.x + (random.next() - 0.5) * 80, y: c.y - 20 - random.next() * 30,
            vx: 0, vy: -30, life: 0.7, maxLife: 0.7, kind: 'spark', color: '#ffe98a', size: 2 + random.next() * 2,
          });
        }
      }
    }
    if (act) events |= act;
    return events;
  }

  function reset() {
    state.day = 1;
    state.dayTime = 0;
    state.coins = START_COINS;
    state.score = 0;
    state.harvests = 0;
    state.seasonHarvests = 0;
    state.totalEarned = 0;
    state.seeds = { ...START_SEEDS };
    state.selectedSeed = 'carrot';
    state.plots.forEach((p) => { p.crop = null; p.growth = 0; p.water = 0; p.wilted = false; p.sparkle = 0; p.pest = false; });
    CROPS.forEach((c) => { state.basket[c.id] = 0; });
    state.gardener.x = 640; state.gardener.y = 520; state.gardener.tx = 640; state.gardener.ty = 520;
    state.weather = 'sunny';
    state.weatherTime = 0;
    state.shopOpen = false;
    state.seasonReport = null;
    state.particles.length = 0;
    state.rainDrops.length = 0;
    state.goal = goalFor(1);
    say('Welcome to Verdant Vale! Plant seeds, water them, harvest!');
  }

  return { state, step, reset, plant, water, harvest, actOnPlot, buySeed, endDay, canPlant, say };
}
