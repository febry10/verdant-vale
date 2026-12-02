// Verdant Vale — boot and the one loop. Input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is there. Screens:
// title, play, paused and the season report.
//
// ?seed=N fixes the random pattern. ?shot=play|harvest|season|winter (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, BEDS, CROPS, STEP } from './config.js';
import { createRandom } from './random.js';
import { EVENT_GOAL, EVENT_HARVEST, EVENT_NEW_DAY, EVENT_NEW_SEASON, EVENT_PEST, EVENT_PLANT, EVENT_WATER, EVENT_WILT, PLOT_COUNT, createWorld, plotRect } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_NEXT_DAY, ACTION_PAUSE, ACTION_RESTART, ACTION_SHOP, ACTION_WATER, createInput } from './input.js';
import { createRenderer, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_REPORT, SCREEN_TITLE } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();

// Test hook: the play-test driver reads the live state through this.
window.__verdant = { state: world.state, world };

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, 1.2);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let elapsed = 0;
  let shopGeom = null;
  let pendingPlot = -1;
  const input = createInput(canvas, (pos) => handleClick(pos));

  function announce(message) {
    status.textContent = message;
  }

  function playEvents(events) {
    if (events & EVENT_PLANT) sound.plant();
    if (events & EVENT_WATER) sound.water();
    if (events & EVENT_HARVEST) { sound.harvest(); sound.coin(); }
    if (events & EVENT_WILT) sound.wilt();
    if (events & EVENT_PEST) sound.click();
    if (events & EVENT_NEW_SEASON) { /* the report screen opens below */ }
    if (events & EVENT_GOAL) sound.coin();
    if (events & EVENT_NEW_DAY) announce(`Day ${world.state.day}.`);
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Plant seeds, water them, harvest!');
  }

  function endSeasonReport() {
    screen = SCREEN_REPORT;
    announce(`Season over. ${world.state.seasonReport.harvests} crops harvested.`);
  }

  function plotAt(pos) {
    for (let i = 0; i < PLOT_COUNT; i += 1) {
      const r = plotRect(i);
      if (pos.x >= r.x && pos.x <= r.x + r.w && pos.y >= r.y && pos.y <= r.y + r.h) return i;
    }
    return -1;
  }

  function seedPacketAt(pos) {
    if (pos.y < 634 || pos.y > 716) return -1;
    const i = Math.floor((pos.x - 16) / 106);
    return i >= 0 && i < 6 ? i : -1;
  }

  function handleClick(pos) {
    if (screen === SCREEN_TITLE || screen === SCREEN_REPORT) { startGame(); return; }
    if (screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; announce('Playing.'); return; }
    if (screen !== SCREEN_PLAY) return;
    const st = world.state;
    // Shop rows first.
    if (st.shopOpen && shopGeom) {
      const { x, y, w, rowY, rowH } = shopGeom;
      if (pos.x >= x && pos.x <= x + w && pos.y >= y && pos.y <= y + 420) {
        const i = Math.floor((pos.y - rowY) / rowH);
        if (i >= 0 && i < CROPS.length) {
          if (world.buySeed(CROPS[i].id)) sound.coin();
          else sound.click();
        }
        return;
      }
      st.shopOpen = false;
      return;
    }
    // Seed packet selection.
    const packet = seedPacketAt(pos);
    if (packet >= 0) {
      st.selectedSeed = CROPS[packet].id;
      sound.click();
      return;
    }
    // Shop button zone (right end of the harvest panel).
    if (pos.x >= 1180 && pos.x <= 1264 && pos.y >= 612 && pos.y <= 640) {
      st.shopOpen = true;
      sound.click();
      return;
    }
    const plot = plotAt(pos);
    if (plot >= 0) {
      const g = st.gardener;
      g.tx = plotRect(plot).x + plotRect(plot).w / 2;
      g.ty = plotRect(plot).y + plotRect(plot).h + 46;
      // Act at once if the gardener is already close, else walk there first
      // and act on arrival (the click is remembered).
      const near = Math.hypot(g.x - g.tx, g.y - g.ty) < 120;
      if (near) playEvents(world.actOnPlot(plot));
      else pendingPlot = plot;
      return;
    }
    // Otherwise just walk there.
    st.gardener.tx = Math.max(60, Math.min(1220, pos.x));
    st.gardener.ty = Math.max(150, Math.min(600, pos.y));
    pendingPlot = -1;
  }

  function handleActions() {
    const actions = input.takeActions();
    const seedIdx = input.takeSeedPick();
    if (seedIdx >= 0) {
      world.state.selectedSeed = CROPS[seedIdx].id;
      sound.click();
    }
    if (actions & ACTION_MUTE) {
      const muted = sound.toggleMute();
      announce(muted ? 'Muted.' : 'Sound on.');
    }
    if (actions & ACTION_RESTART && screen !== SCREEN_TITLE) { startGame(); return; }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_REPORT)) { startGame(); return; }
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); return; }
    if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; announce('Playing.'); return; }
    if (screen !== SCREEN_PLAY) return;
    if (actions & ACTION_SHOP) { world.state.shopOpen = !world.state.shopOpen; sound.click(); }
    if (actions & ACTION_NEXT_DAY) playEvents(world.endDay());
    if (actions & ACTION_WATER) {
      const g = world.state.gardener;
      let nearest = -1;
      let nearestDist = Infinity;
      for (let i = 0; i < PLOT_COUNT; i += 1) {
        const r = plotRect(i);
        const d = Math.hypot(g.x - (r.x + r.w / 2), g.y - (r.y + r.h / 2));
        if (d < nearestDist) { nearestDist = d; nearest = i; }
      }
      if (nearest >= 0) playEvents(world.water(nearest));
    }
  }

  function step(dt) {
    if (screen === SCREEN_TITLE) {
      world.step(dt, 0, 0, 0);
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    const dir = input.direction();
    let events = world.step(dt, dir.x, dir.y, 0);
    // Arrived at a clicked plot: act on it.
    if (pendingPlot >= 0) {
      const g = world.state.gardener;
      const r = plotRect(pendingPlot);
      if (Math.hypot(g.x - (r.x + r.w / 2), g.y - (r.y + r.h + 46)) < 24) {
        events |= world.actOnPlot(pendingPlot);
        pendingPlot = -1;
      }
    }
    if (events & EVENT_NEW_SEASON) {
      playEvents(events);
      endSeasonReport();
      return;
    }
    playEvents(events);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    elapsed += dt;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      accumulator += dt;
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step(STEP);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    shopGeom = renderer.draw(world.state, screen, best, elapsed);
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Verdant Vale. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
