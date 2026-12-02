// Verdant Vale — all drawing. Canvas 2D art drawn in code: the garden, the crops
// at their four growth stages, the gardener with her watering can, the season
// calendar, the seed and harvest inventories, the shop and the screens.
import { BEDS, CROPS, DAY_SECONDS, FIELD, FONT, PALETTE, SEASON_DAYS, SEASONS, WEATHERS } from './config.js';
import { cropById, dayInSeason, isMature, plotCenter, plotRect, seasonOf, stageOf, yearOf } from './world.js';
import { BEEHIVE, FLOWER_PATCHES, PATH_STONES, POND, SCARECROW, SPRINKLER, TREE, WHEELBARROW, canopyStyle, scatter, winterDressing } from './decor.js';
import { PEST_LABEL } from './pests.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_REPORT = 'report';

const TOP_H = 64;
const BOTTOM_Y = 604;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw one crop at a growth stage, centred at (x, y) on the soil line. */
function drawCrop(ctx, crop, stage, cx, cy, t, wilted, scale = 1) {
  const sway = Math.sin(t * 1.6 + cx * 0.05) * 0.06;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  // a soft shadow pools under every grown plant, so the crop sits on the soil
  if (stage >= 1) {
    ctx.fillStyle = 'rgba(30,20,8,0.22)';
    ctx.beginPath(); ctx.ellipse(0, 4, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.rotate(sway);
  if (wilted) ctx.globalAlpha = 0.75;
  if (stage === 0) {
    ctx.fillStyle = wilted ? '#8a7a5a' : '#5a3d24';
    for (const [dx, dy] of [[-14, 0], [0, 4], [14, -2]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 1) {
    leaf(ctx, -5, -4, 16, -0.5, wilted ? '#8a8a5a' : '#69b455');
    leaf(ctx, 5, -4, 16, 0.5, wilted ? '#8a8a5a' : '#7ed957');
    ctx.fillStyle = wilted ? '#9a8a5a' : '#4da34d';
    ctx.fillRect(-2, -12, 4, 12);
  } else {
    const green = wilted ? '#8a8a5a' : crop.leaf;
    if (crop.id === 'lettuce') {
      for (const [dx, dy, r] of [[-14, -8, 13], [12, -10, 13], [0, -18, 15], [-6, -4, 12], [8, -4, 12]]) {
        ctx.fillStyle = wilted ? '#8a8a5a' : (dx + dy > -10 ? '#7ed957' : '#5cb85c');
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (crop.id === 'carrot') {
      leaf(ctx, -8, -14, 26, -0.4, green);
      leaf(ctx, 0, -18, 30, 0, green);
      leaf(ctx, 8, -14, 26, 0.4, green);
      if (stage === 3) {
        ctx.fillStyle = '#f28c3c';
        ctx.beginPath(); ctx.moveTo(-11, -2); ctx.lineTo(11, -2); ctx.lineTo(0, 16); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#d96f1e'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(6, 4); ctx.moveTo(-3, 10); ctx.lineTo(3, 10); ctx.stroke();
      }
    } else if (crop.id === 'tomato') {
      for (const [dx, dy] of [[-16, -6], [0, -16], [16, -6], [-8, -20], [10, -18]]) leaf(ctx, dx, dy, 20, dx * 0.02, green);
      ctx.fillStyle = '#3f7d2e';
      ctx.fillRect(-3, -26, 6, 26);
      if (stage === 3) {
        for (const [dx, dy, r] of [[-12, -10, 8], [10, -14, 8], [0, -6, 7]]) {
          ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ff8a80'; ctx.beginPath(); ctx.arc(dx - 2, dy - 2, 2.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (crop.id === 'sunflower') {
      ctx.strokeStyle = green; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -30, 0, -52); ctx.stroke();
      leaf(ctx, -8, -24, 18, -0.7, green);
      leaf(ctx, 8, -32, 18, 0.7, green);
      if (stage === 3) {
        ctx.fillStyle = '#ffd94d';
        for (let i = 0; i < 10; i += 1) {
          const a = (i / 10) * Math.PI * 2;
          ctx.beginPath(); ctx.ellipse(Math.cos(a) * 20, -58 + Math.sin(a) * 20, 9, 5, a, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#6b4a2f'; ctx.beginPath(); ctx.arc(0, -58, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3d2c17';
        for (const [dx, dy] of [[-5, -61], [4, -55], [0, -62], [-2, -54]]) { ctx.beginPath(); ctx.arc(dx, dy, 1.6, 0, Math.PI * 2); ctx.fill(); }
      } else {
        ctx.fillStyle = green; ctx.beginPath(); ctx.arc(0, -54, 9, 0, Math.PI * 2); ctx.fill();
      }
    } else if (crop.id === 'pumpkin') {
      ctx.strokeStyle = green; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-24, -8, -34, 2); ctx.moveTo(0, 0); ctx.quadraticCurveTo(24, -10, 34, 0); ctx.stroke();
      leaf(ctx, -18, -8, 16, -0.5, green);
      leaf(ctx, 18, -10, 16, 0.5, green);
      if (stage === 3) {
        ctx.fillStyle = '#ef7d1a';
        ctx.beginPath(); ctx.ellipse(0, -8, 24, 17, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#d96f1e'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, -8, 15, 17, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, -8, 6, 17, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#4d7a2e'; ctx.fillRect(-2, -28, 5, 8);
      }
    } else if (crop.id === 'frostberry') {
      for (const [dx, dy, r] of [[-14, -8, 12], [12, -10, 12], [0, -20, 13], [0, -6, 11]]) {
        ctx.fillStyle = wilted ? '#8a8a7a' : '#5b8fb0';
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      }
      if (stage === 3) {
        for (const [dx, dy] of [[-12, -12], [10, -16], [2, -24], [-4, -6], [14, -6]]) {
          ctx.fillStyle = '#bfe3ff'; ctx.beginPath(); ctx.arc(dx, dy, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(dx - 1.5, dy - 1.5, 1.8, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }
  if (wilted && stage > 0) {
    ctx.strokeStyle = '#7a6a4a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-16, -28); ctx.lineTo(16, 6); ctx.moveTo(16, -28); ctx.lineTo(-16, 6); ctx.stroke();
  }
  ctx.restore();
}

/** The gardener: straw hat, green apron, and a watering can in hand. */
function drawGardener(ctx, g, t) {
  const bob = Math.abs(Math.sin(t * 6)) * 2;
  const walking = Math.hypot(g.tx - g.x, g.ty - g.y) > 4;
  const bounce = walking ? bob : 0;
  ctx.save();
  ctx.translate(g.x, g.y - bounce);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 2 + bounce, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
  // legs
  ctx.fillStyle = '#5b4636';
  ctx.fillRect(-9, -16, 7, 16);
  ctx.fillRect(3, -16, 7, 16);
  // apron dress
  ctx.fillStyle = '#4d8a3f';
  ctx.beginPath(); ctx.moveTo(-13, -34); ctx.lineTo(13, -34); ctx.lineTo(16, -14); ctx.lineTo(-16, -14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff8e7'; ctx.fillRect(-13, -34, 26, 5);
  // arms
  ctx.strokeStyle = '#f2c9a0'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-11, -30); ctx.lineTo(-18, -18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(11, -30); ctx.lineTo(11 + g.facing * 14, -20); ctx.stroke();
  // head
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(0, -44, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3d2c17';
  ctx.beginPath(); ctx.arc(-4 + g.facing * 2, -45, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4 + g.facing * 2, -45, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b06a4a'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(1 + g.facing * 2, -40, 3.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // hair
  ctx.fillStyle = '#4a2f1d';
  ctx.beginPath(); ctx.arc(0, -47, 11, Math.PI, 0); ctx.fill();
  ctx.fillRect(-11, -48, 4, 14);
  ctx.fillRect(7, -48, 4, 14);
  // straw hat
  ctx.fillStyle = '#f2d06b';
  ctx.beginPath(); ctx.ellipse(0, -52, 19, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -54, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e5484d'; ctx.fillRect(-9, -56, 18, 3);
  // watering can in the facing hand
  const canX = 11 + g.facing * 20;
  const canY = -20;
  const tilt = g.watering > 0 ? -0.5 * g.facing : -0.15 * g.facing;
  ctx.save();
  ctx.translate(canX, canY);
  ctx.rotate(tilt);
  ctx.fillStyle = '#4d9ec9';
  roundRect(ctx, -13, -9, 26, 17, 5); ctx.fill();
  ctx.fillStyle = '#3d8ab5';
  ctx.fillRect(-13, -12, 26, 4);
  ctx.strokeStyle = '#3d8ab5'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(12, -6); ctx.lineTo(22, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22, -2); ctx.lineTo(26, 2); ctx.stroke();
  ctx.fillStyle = '#6fc4f2';
  ctx.beginPath(); ctx.arc(26, 3, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d8ab5'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-13, 0, 7, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke();
  ctx.restore();
  // water stream while watering
  if (g.watering > 0) {
    ctx.strokeStyle = 'rgba(111,196,242,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(canX + g.facing * 26, canY + 4);
    ctx.quadraticCurveTo(canX + g.facing * 40, canY + 22, canX + g.facing * 34, canY + 40);
    ctx.stroke();
  }
  ctx.restore();
}

/** The aphid swarm on an infested crop: three dark bugs crawling the leaves. */
function drawPests(ctx, cx, cy, t) {
  for (let b = 0; b < 3; b += 1) {
    const bx = cx - 14 + b * 13 + Math.sin(t * 3 + b * 2.1) * 3;
    const by = cy - 16 - (b % 2) * 9 + Math.cos(t * 2.4 + b) * 2;
    ctx.fillStyle = '#2e2a1a';
    ctx.beginPath(); ctx.ellipse(bx, by, 4.5, 3.2, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2e2a1a'; ctx.lineWidth = 1.2;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(bx - 3, by + 2); ctx.lineTo(bx - 5, by + 5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx + 3, by + 2); ctx.lineTo(bx + 5, by + 5); ctx.stroke();
    }
    ctx.fillStyle = '#57503a';
    ctx.beginPath(); ctx.arc(bx + 3.5, by - 1.5, 1.7, 0, Math.PI * 2); ctx.fill();
  }
}

/** The vale's scenery (decor.js lays it out): path, pond, tree, hive, scarecrow, barrow. */
function drawScenery(ctx, season, t) {
  const dress = winterDressing(season.id);
  const canopy = canopyStyle(season.id);
  // stepping-stone path from the gate to the beds
  for (const s of PATH_STONES) {
    ctx.fillStyle = '#b8ab90';
    ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r, s.r * 0.62, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    ctx.beginPath(); ctx.ellipse(s.x - 3, s.y + 2, s.r * 0.55, s.r * 0.3, 0.2, 0, Math.PI * 2); ctx.fill();
  }
  // flower patches over the meadow
  FLOWER_PATCHES.forEach((patch, pi) => {
    for (let f = 0; f < patch.n; f += 1) {
      const fx = patch.x + (scatter(pi * 31 + f, 7) - 0.5) * 74;
      const fy = patch.y + (scatter(pi * 17 + f, 13) - 0.5) * 40;
      ctx.fillStyle = ['#ff8ab0', '#ffd94d', '#c9a0ff', '#ffffff', '#ff9a6a'][(f + pi) % 5];
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#f28c3c'; ctx.beginPath(); ctx.arc(fx, fy, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  });
  // pond: water (or ice), lily pads, reeds
  const pondGrad = ctx.createRadialGradient(POND.x - 30, POND.y - 14, 20, POND.x, POND.y, POND.rx);
  if (dress.pondFrozen) { pondGrad.addColorStop(0, '#dceef8'); pondGrad.addColorStop(1, '#a8c8de'); }
  else { pondGrad.addColorStop(0, '#7ec8f2'); pondGrad.addColorStop(1, '#3d8ab5'); }
  ctx.fillStyle = pondGrad;
  ctx.beginPath(); ctx.ellipse(POND.x, POND.y, POND.rx, POND.ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(POND.x, POND.y, POND.rx - 8, POND.ry - 6, 0, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
  if (dress.pondFrozen) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(POND.x - 90, POND.y - 18); ctx.lineTo(POND.x - 30, POND.y + 4); ctx.lineTo(POND.x - 52, POND.y + 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(POND.x + 20, POND.y - 26); ctx.lineTo(POND.x + 58, POND.y - 2); ctx.lineTo(POND.x + 30, POND.y + 20); ctx.stroke();
  } else {
    for (let l = 0; l < POND.lilies; l += 1) {
      const lx = POND.x - 100 + l * 58 + scatter(l, 21) * 22;
      const ly = POND.y - 16 + (l % 2) * 30;
      ctx.fillStyle = '#4da34d';
      ctx.beginPath(); ctx.ellipse(lx, ly, 13, 8, 0.3 * l, 0, Math.PI * 2); ctx.fill();
      if (l === 1) { ctx.fillStyle = '#ffb7d5'; ctx.beginPath(); ctx.arc(lx, ly - 5, 4.5, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 3;
  for (let rI = 0; rI < 5; rI += 1) {
    const rx = POND.x - POND.rx + 12 + rI * 10;
    ctx.beginPath(); ctx.moveTo(rx, POND.y + 26); ctx.quadraticCurveTo(rx + 3, POND.y - 6, rx + 7, POND.y - 22 - (rI % 3) * 5); ctx.stroke();
  }
  // the apple tree
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(TREE.x - TREE.trunkW / 2, TREE.y + 66);
  ctx.quadraticCurveTo(TREE.x - 8, TREE.y + 10, TREE.x - 16, TREE.y - 34);
  ctx.lineTo(TREE.x + 14, TREE.y - 30);
  ctx.quadraticCurveTo(TREE.x + 9, TREE.y + 16, TREE.x + TREE.trunkW / 2, TREE.y + 66);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(TREE.x - 6, TREE.y - 22); ctx.lineTo(TREE.x - 40, TREE.y - 52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(TREE.x + 6, TREE.y - 26); ctx.lineTo(TREE.x + 42, TREE.y - 48); ctx.stroke();
  const canopyY = TREE.y - 78;
  for (const [ox, oy, r] of [[-52, 8, 52], [0, -16, 66], [54, 6, 54], [-16, 20, 48], [30, 22, 46]]) {
    ctx.fillStyle = (ox + oy) % 3 === 0 ? canopy.leafDark : canopy.leaf;
    ctx.beginPath(); ctx.arc(TREE.x + ox, canopyY + oy, r, 0, Math.PI * 2); ctx.fill();
  }
  if (canopy.fruit) {
    ctx.fillStyle = canopy.fruit;
    for (let a = 0; a < TREE.apples; a += 1) {
      const ax = TREE.x - 62 + scatter(a, 31) * 124;
      const ay = canopyY - 26 + scatter(a, 47) * 66;
      ctx.beginPath(); ctx.arc(ax, ay, season.id === 'spring' ? 4 : 6, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (dress.snowCaps) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (const [ox, oy, r] of [[-52, -2, 40], [0, -28, 52], [54, -4, 42]]) {
      ctx.beginPath(); ctx.ellipse(TREE.x + ox, canopyY + oy, r, r * 0.36, 0, Math.PI, Math.PI * 2); ctx.fill();
    }
  }
  // beehive on its stand, with two bees on patrol
  ctx.fillStyle = '#8a6b45'; ctx.fillRect(BEEHIVE.x - 22, BEEHIVE.y + 26, 6, 20); ctx.fillRect(BEEHIVE.x + 16, BEEHIVE.y + 26, 6, 20);
  for (let tier = 0; tier < 3; tier += 1) {
    ctx.fillStyle = tier % 2 === 0 ? '#f2c14e' : '#e0a83a';
    roundRect(ctx, BEEHIVE.x - 24 + tier * 3, BEEHIVE.y + 16 - tier * 15, 48 - tier * 6, 14, 5); ctx.fill();
  }
  ctx.fillStyle = '#4a3423'; ctx.beginPath(); ctx.arc(BEEHIVE.x, BEEHIVE.y + 22, 3.5, 0, Math.PI * 2); ctx.fill();
  if (dress.snowCaps) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; roundRect(ctx, BEEHIVE.x - 20, BEEHIVE.y - 32, 40, 7, 3); ctx.fill(); }
  for (let b = 0; b < 2; b += 1) {
    const bx = BEEHIVE.x + Math.sin(t * 2.2 + b * 2.6) * 30;
    const by = BEEHIVE.y - 6 + Math.cos(t * 3.1 + b * 1.7) * 9;
    ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.ellipse(bx, by, 4.5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(bx - 1, by - 4, 3.4, 2, -0.5, 0, Math.PI * 2); ctx.fill();
  }
  // scarecrow: post, crossbar arms, checked shirt, straw hat and straw hands
  const sc = SCARECROW;
  ctx.fillStyle = '#7a5c38'; ctx.fillRect(sc.x - 4, sc.y - 58, 8, 116);
  ctx.fillRect(sc.x - 44, sc.y - 34, 88, 7);
  ctx.fillStyle = '#b0503c'; ctx.beginPath(); ctx.moveTo(sc.x - 17, sc.y - 30); ctx.lineTo(sc.x + 17, sc.y - 30); ctx.lineTo(sc.x + 13, sc.y + 26); ctx.lineTo(sc.x - 13, sc.y + 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d98a6a'; ctx.fillRect(sc.x - 17, sc.y - 12, 34, 6); ctx.fillRect(sc.x - 3, sc.y - 30, 6, 56);
  ctx.strokeStyle = '#e8c96a'; ctx.lineWidth = 3;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sc.x + s * 44, sc.y - 30); ctx.lineTo(sc.x + s * 54, sc.y - 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sc.x + s * 8, sc.y + 26); ctx.lineTo(sc.x + s * 12, sc.y + 38); ctx.stroke();
  }
  ctx.fillStyle = '#f2e2b8'; ctx.beginPath(); ctx.arc(sc.x, sc.y - 44, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3d2c17';
  ctx.beginPath(); ctx.arc(sc.x - 4.5, sc.y - 45, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(sc.x + 4.5, sc.y - 45, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d2c17'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(sc.x, sc.y - 39, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#f2d06b';
  ctx.beginPath(); ctx.ellipse(sc.x, sc.y - 55, 21, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(sc.x, sc.y - 57, 10, Math.PI, 0); ctx.fill();
  if (dress.snowCaps) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(sc.x, sc.y - 58, 18, 4, 0, Math.PI, Math.PI * 2); ctx.fill(); }
  // wheelbarrow full of greens
  const wb = WHEELBARROW;
  ctx.fillStyle = '#4d8a3f';
  ctx.beginPath(); ctx.moveTo(wb.x - 40, wb.y - 16); ctx.lineTo(wb.x + 40, wb.y - 16); ctx.lineTo(wb.x + 28, wb.y + 4); ctx.lineTo(wb.x - 28, wb.y + 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7ed957';
  for (const [ox, r] of [[-20, 11], [0, 13], [20, 11]]) { ctx.beginPath(); ctx.arc(wb.x + ox, wb.y - 20, r, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#5b4636'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(wb.x + 30, wb.y); ctx.lineTo(wb.x + 50, wb.y - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wb.x - 26, wb.y + 4); ctx.lineTo(wb.x - 32, wb.y + 16); ctx.stroke();
  ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(wb.x - 34, wb.y + 14, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#999'; ctx.beginPath(); ctx.arc(wb.x - 34, wb.y + 14, 3.5, 0, Math.PI * 2); ctx.fill();
  // sprinkler post at the beds' edge (its spray is drawn over the beds later)
  ctx.fillStyle = '#7a8894'; ctx.fillRect(SPRINKLER.x - 4, SPRINKLER.y - 16, 8, 22);
  ctx.fillStyle = '#4d9ec9'; ctx.beginPath(); ctx.arc(SPRINKLER.x, SPRINKLER.y - 20, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e2118'; ctx.beginPath(); ctx.arc(SPRINKLER.x, SPRINKLER.y - 20, 2.6, 0, Math.PI * 2); ctx.fill();
}

/** The sprinkler's fan of water, arcing left over the beds' edge and the path. */
function drawSprinklerSpray(ctx, t) {
  ctx.fillStyle = 'rgba(140,205,245,0.75)';
  for (let ring = 0; ring < 3; ring += 1) {
    const radius = 40 + ring * 30 + Math.sin(t * 5 + ring) * 3;
    for (let dI = 0; dI <= 8; dI += 1) {
      const a = Math.PI * (0.78 + (dI / 8) * 0.5);
      const dx = SPRINKLER.x + Math.cos(a) * radius;
      const dy = SPRINKLER.y - 20 + Math.sin(a) * radius * 0.72 + (radius * radius) / 260;
      ctx.beginPath(); ctx.arc(dx, dy, 2.4 - ring * 0.4, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawSeasonCalendar(ctx, state) {
  const x0 = 470;
  const bw = 100;
  const gap = 6;
  const season = seasonOf(state.day);
  text(ctx, `Year ${yearOf(state.day)} · Day ${state.day} · ${season.name} ${dayInSeason(state.day)}/${SEASON_DAYS}`, x0 + (4 * bw + 3 * gap) / 2, 11, 11, PALETTE.muted, 'center');
  SEASONS.forEach((s, i) => {
    const x = x0 + i * (bw + gap);
    const y = 20;
    const h = 36;
    const current = s.id === season.id;
    ctx.fillStyle = current ? s.color : 'rgba(255,255,255,0.10)';
    roundRect(ctx, x, y, bw, h, 7); ctx.fill();
    if (current) { ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2.5; roundRect(ctx, x, y, bw, h, 7); ctx.stroke(); }
    const labelColor = current ? '#2e2118' : PALETTE.text;
    text(ctx, s.name, x + bw / 2, y + 11, 12, labelColor, 'center');
    // day dots
    for (let d = 0; d < SEASON_DAYS; d += 1) {
      const dx = x + 16 + d * 17;
      const dy = y + 27;
      const filled = current && d < dayInSeason(state.day);
      ctx.fillStyle = filled ? '#2e2118' : (current ? 'rgba(46,33,24,0.35)' : 'rgba(255,255,255,0.35)');
      ctx.beginPath(); ctx.arc(dx, dy, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  });
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, FIELD.width, TOP_H);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, TOP_H - 4, FIELD.width, 4);
  text(ctx, '🌱 Verdant Vale', 16, 22, 24, '#8fd694');
  text(ctx, 'Grow · Water · Harvest', 16, 46, 11, PALETTE.muted);
  // coins + score
  ctx.fillStyle = 'rgba(255,217,77,0.15)';
  roundRect(ctx, 250, 10, 96, 44, 8); ctx.fill();
  text(ctx, '🪙', 262, 32, 20, PALETTE.gold);
  text(ctx, `${state.coins}`, 288, 33, 20, PALETTE.gold);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  roundRect(ctx, 354, 10, 104, 44, 8); ctx.fill();
  text(ctx, 'SCORE', 366, 22, 10, PALETTE.muted);
  text(ctx, `${state.score}`, 366, 40, 18, PALETTE.text);
  drawSeasonCalendar(ctx, state);
  // weather + clock
  const weather = WEATHERS.find((w) => w.id === state.weather);
  const frac = state.dayTime / DAY_SECONDS;
  const clockIcon = frac < 0.75 ? '☀️ Day' : frac < 0.92 ? '🌇 Dusk' : '🌙 Night';
  text(ctx, `${weather.icon} ${weather.name}`, 920, 22, 15, PALETTE.text, 'left');
  text(ctx, clockIcon, 920, 46, 13, PALETTE.muted, 'left');
  text(ctx, `Goal: ${state.goal.text}`, 1264, 22, 12, '#ffd94d', 'right');
  text(ctx, `Harvested: ${state.seasonHarvests}/${state.goal.target}`, 1264, 42, 11, PALETTE.muted, 'right');
}

function drawSeedInventory(ctx, state) {
  const y = BOTTOM_Y + 8;
  text(ctx, '🎒 SEED INVENTORY  (keys 1–6 select · click a plot to plant)', 16, y + 8, 13, PALETTE.text);
  CROPS.forEach((crop, i) => {
    const x = 16 + i * 106;
    const count = state.seeds[crop.id] ?? 0;
    const inSeason = crop.seasons.includes(seasonOf(state.day).id);
    const selected = state.selectedSeed === crop.id;
    ctx.fillStyle = selected ? '#5b4636' : 'rgba(255,255,255,0.07)';
    roundRect(ctx, x, y + 22, 98, 82, 9); ctx.fill();
    if (selected) { ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2.5; roundRect(ctx, x, y + 22, 98, 82, 9); ctx.stroke(); }
    if (!inSeason) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; roundRect(ctx, x, y + 22, 98, 82, 9); ctx.fill(); }
    text(ctx, `${i + 1} ${crop.name}`, x + 49, y + 33, 12, PALETTE.text, 'center');
    ctx.globalAlpha = inSeason ? 1 : 0.45;
    // Sunflowers are tall: draw them a touch smaller and lower so the head
    // stays inside the packet.
    const iconScale = crop.id === 'sunflower' ? 0.48 : 0.62;
    const iconY = crop.id === 'sunflower' ? y + 70 : y + 62;
    drawCrop(ctx, crop, 3, x + 49, iconY, 0, false, iconScale);
    ctx.globalAlpha = 1;
    text(ctx, `×${count}  ·  🪙${crop.seed}`, x + 49, y + 92, 11, count > 0 ? PALETTE.gold : '#e5484d', 'center');
    if (!inSeason) text(ctx, 'off-season', x + 49, y + 78, 10, '#ff9a9a', 'center');
  });
}

function drawHarvestInventory(ctx, state) {
  const x = 668;
  const y = BOTTOM_Y + 8;
  ctx.fillStyle = 'rgba(255,217,77,0.12)';
  roundRect(ctx, x, y, 596, 100, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,77,0.45)'; ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, 596, 100, 10); ctx.stroke();
  text(ctx, '🧺 HARVEST BASKET — this season', x + 14, y + 16, 13, PALETTE.gold);
  const total = CROPS.reduce((s, c) => s + (state.basket[c.id] ?? 0), 0);
  text(ctx, total === 0 ? 'Nothing harvested yet — grow something!' : `${total} crops · ${state.harvests} total · earned 🪙${state.totalEarned}`, x + 14, y + 38, 12, PALETTE.text);
  CROPS.forEach((crop, i) => {
    const bx = x + 16 + i * 96;
    const iconScale = crop.id === 'sunflower' ? 0.48 : 0.62;
    const iconY = crop.id === 'sunflower' ? y + 84 : y + 76;
    drawCrop(ctx, crop, 3, bx + 24, iconY, 0, false, iconScale);
    text(ctx, `×${state.basket[crop.id] ?? 0}`, bx + 52, y + 76, 15, PALETTE.text);
    text(ctx, crop.name, bx + 24, y + 98, 9, PALETTE.muted, 'center');
  });
  text(ctx, 'Shop: press B', x + 580, y + 16, 12, PALETTE.muted, 'right');
  text(ctx, 'N: end day', x + 580, y + 38, 12, PALETTE.muted, 'right');
}

function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(20,14,8,0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const w = 560;
  const h = 420;
  const x = (FIELD.width - w) / 2;
  const y = (FIELD.height - h) / 2;
  ctx.fillStyle = '#f7ead0';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  text(ctx, '🌻 Vale Seed Shop', x + w / 2, y + 32, 26, '#2e2118', 'center');
  text(ctx, `Your coins: 🪙${state.coins}   (click a row to buy · B or Esc to close)`, x + w / 2, y + 60, 13, '#6b4a2f', 'center');
  CROPS.forEach((crop, i) => {
    const ry = y + 84 + i * 50;
    const inSeason = crop.seasons.includes(seasonOf(state.day).id);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(107,74,47,0.08)' : 'rgba(107,74,47,0.03)';
    roundRect(ctx, x + 20, ry, w - 40, 44, 8); ctx.fill();
    drawCrop(ctx, crop, 3, x + 56, ry + 30, 0, false);
    text(ctx, crop.name, x + 92, ry + 16, 15, '#2e2118');
    text(ctx, inSeason ? `Grows in ${crop.seasons.join(' / ')}` : `Off-season now (${crop.seasons.join(' / ')})`, x + 92, ry + 33, 11, inSeason ? '#4d8a3f' : '#b0503c');
    text(ctx, `🪙${crop.seed} → sells ${crop.sell}`, x + w - 120, ry + 16, 13, '#2e2118', 'center');
    text(ctx, `owned ×${state.seeds[crop.id] ?? 0}`, x + w - 120, ry + 33, 11, '#6b4a2f', 'center');
  });
  return { x, y, w, h, rowY: y + 84, rowH: 50 };
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    scale = Math.min(w / FIELD.width, h / FIELD.height) * dpr;
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }
  resize();
  window.addEventListener('resize', resize);

  function draw(state, screen, best, t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#1d140d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    const season = seasonOf(state.day);
    const frac = state.dayTime / DAY_SECONDS;

    // sky + grass
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 620);
    skyGrad.addColorStop(0, season.sky);
    skyGrad.addColorStop(1, '#e8f3d8');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // sun / moon arc
    const sunX = 80 + frac * 1120;
    const sunY = 120 - Math.sin(frac * Math.PI) * 60;
    if (frac < 0.85) {
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath(); ctx.arc(sunX, sunY, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,217,77,0.4)';
      ctx.beginPath(); ctx.arc(sunX, sunY, 36, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#f2ead8';
      ctx.beginPath(); ctx.arc(sunX, sunY, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = season.sky;
      ctx.beginPath(); ctx.arc(sunX + 8, sunY - 4, 17, 0, Math.PI * 2); ctx.fill();
    }
    // drifting clouds
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((t * 12 + i * 430) % 1500) - 120;
      const cy = 70 + i * 26;
      ctx.beginPath(); ctx.ellipse(cx, cy, 46, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 30, cy + 4, 34, 11, 0, 0, Math.PI * 2); ctx.fill();
    }
    // grass
    ctx.fillStyle = season.ground;
    ctx.fillRect(0, 130, FIELD.width, FIELD.height - 130);
    // grass tufts
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2;
    for (let i = 0; i < 60; i += 1) {
      const gx = (i * 173) % 1280;
      const gy = 140 + ((i * 97) % 440);
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 3, gy - 7); ctx.moveTo(gx + 6, gy); ctx.lineTo(gx + 8, gy - 6); ctx.stroke();
    }
    // fence
    ctx.fillStyle = '#8a6b45';
    ctx.fillRect(0, 128, FIELD.width, 8);
    for (let x = 8; x < FIELD.width; x += 64) {
      ctx.fillRect(x, 108, 10, 28);
      ctx.beginPath(); ctx.moveTo(x, 108); ctx.lineTo(x + 5, 100); ctx.lineTo(x + 10, 108); ctx.closePath(); ctx.fill();
    }
    // flowers along the fence
    for (let i = 0; i < 12; i += 1) {
      const fx = 40 + i * 106;
      const fy = 148;
      ctx.fillStyle = ['#ff8ab0', '#ffd94d', '#c9a0ff', '#ffffff'][i % 4];
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 3.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#f28c3c'; ctx.beginPath(); ctx.arc(fx, fy, 3, 0, Math.PI * 2); ctx.fill();
    }

    // the vale's scenery fills the ground around the beds
    drawScenery(ctx, season, t);
    // winter snow settles over the grass in soft drifts
    if (season.id === 'winter') {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (let dI = 0; dI < 16; dI += 1) {
        const dx = scatter(dI, 3) * 1240 + 20;
        const dy = 150 + scatter(dI, 9) * 430;
        ctx.beginPath(); ctx.ellipse(dx, dy, 26 + scatter(dI, 5) * 30, 8 + scatter(dI, 6) * 6, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fillRect(0, 126, FIELD.width, 5);
    }

    // beds + plots
    for (let i = 0; i < state.plots.length; i += 1) {
      const plot = state.plots[i];
      const r = plotRect(i);
      ctx.fillStyle = PALETTE.bedEdge;
      roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 10); ctx.fill();
      ctx.fillStyle = plot.water > 0 ? PALETTE.soilWet : PALETTE.soil;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
      // furrows
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3;
      for (let f = 1; f < 4; f += 1) {
        ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + (r.h / 4) * f); ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * f); ctx.stroke();
      }
      // soil texture: pebbles and crumbs, fixed per plot so the ground has grain
      for (let dI = 0; dI < 7; dI += 1) {
        const dx = r.x + 12 + scatter(i * 13 + dI, 41) * (r.w - 24);
        const dy = r.y + 10 + scatter(i * 7 + dI, 43) * (r.h - 20);
        ctx.fillStyle = dI % 2 === 0 ? 'rgba(0,0,0,0.13)' : 'rgba(255,240,200,0.10)';
        ctx.beginPath(); ctx.arc(dx, dy, 2 + scatter(i + dI, 47) * 1.6, 0, Math.PI * 2); ctx.fill();
      }
      if (plot.crop) {
        const crop = cropById(plot.crop);
        const c = plotCenter(i);
        drawCrop(ctx, crop, stageOf(plot), c.x, c.y + 18, t, plot.wilted);
        if (plot.pest) drawPests(ctx, c.x, c.y + 18, t);
        if (isMature(plot)) {
          ctx.strokeStyle = `rgba(255,217,77,${0.5 + 0.4 * Math.sin(t * 4)})`;
          ctx.lineWidth = 3;
          roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 8); ctx.stroke();
        }
        const label = plot.pest ? PEST_LABEL : isMature(plot) ? 'READY!' : plot.wilted ? 'WILTED — click to clear' : plot.water < 1 ? '💧 needs water' : null;
        if (label) {
          ctx.font = `bold ${isMature(plot) ? 12 : 11}px ${FONT}`;
          const lw = ctx.measureText(label).width;
          ctx.fillStyle = 'rgba(20,14,8,0.75)';
          roundRect(ctx, c.x - lw / 2 - 7, r.y + 6, lw + 14, 20, 10); ctx.fill();
          text(ctx, label, c.x, r.y + 17, isMature(plot) ? 12 : 11, plot.pest ? '#a8d86a' : isMature(plot) ? '#ffd94d' : plot.wilted ? '#ffb0a0' : '#a8d8f0', 'center');
        }
      } else {
        const c = plotCenter(i);
        ctx.fillStyle = 'rgba(255,248,231,0.35)';
        text(ctx, '+ plant', c.x, c.y + 6, 14, 'rgba(255,248,231,0.6)', 'center');
      }
      if (state.hoverPlot === i) {
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.5;
        roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 9); ctx.stroke();
      }
    }

    // the sprinkler's spray arcs over the beds' edge
    drawSprinklerSpray(ctx, t);

    // gardener
    drawGardener(ctx, state.gardener, t);

    // snowfall in winter
    if (season.id === 'winter') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let fI = 0; fI < 42; fI += 1) {
        const fx = scatter(fI, 53) * 1280;
        const fy = 130 + ((scatter(fI, 59) * 470 + t * (14 + (fI % 5) * 4)) % 470);
        ctx.beginPath(); ctx.arc(fx, fy, 1.6 + (fI % 3) * 0.7, 0, Math.PI * 2); ctx.fill();
      }
    }
    // rain
    if (state.weather === 'rain') {
      ctx.strokeStyle = 'rgba(174,216,242,0.7)'; ctx.lineWidth = 2;
      for (const d of state.rainDrops) {
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 6, d.y + 16); ctx.stroke();
      }
    }
    // particles
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // day / dusk tint
    if (frac >= 0.75 && frac < 0.92) {
      ctx.fillStyle = `rgba(242,140,60,${(frac - 0.75) * 0.9})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    } else if (frac >= 0.92) {
      ctx.fillStyle = `rgba(20,30,80,${(frac - 0.92) * 2.2})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }

    // bottom bar
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, BOTTOM_Y, FIELD.width, FIELD.height - BOTTOM_Y);
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(0, BOTTOM_Y, FIELD.width, 4);
    drawSeedInventory(ctx, state);
    drawHarvestInventory(ctx, state);

    // toast message
    if (state.messageTime > 0 && state.message) {
      ctx.globalAlpha = Math.min(1, state.messageTime);
      const mw = ctx.measureText(state.message).width + 40;
      ctx.fillStyle = 'rgba(46,33,24,0.92)';
      roundRect(ctx, (FIELD.width - mw) / 2 - 120, 70, mw + 240, 34, 17); ctx.fill();
      text(ctx, state.message, FIELD.width / 2, 88, 15, PALETTE.text, 'center');
      ctx.globalAlpha = 1;
    }

    drawTopBar(ctx, state);

    // shop overlay
    let shopGeom = null;
    if (state.shopOpen) shopGeom = drawShop(ctx, state);

    // screens
    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(20,14,8,0.55)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#fff8e7';
      roundRect(ctx, 290, 130, 700, 440, 18); ctx.fill();
      ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 3;
      roundRect(ctx, 290, 130, 700, 440, 18); ctx.stroke();
      text(ctx, '🌱 Verdant Vale', 640, 190, 52, '#3f7d4a', 'center');
      text(ctx, 'A gardening game through four seasons', 640, 232, 18, '#6b4a2f', 'center');
      text(ctx, 'Plant seeds in the beds, water them every day,', 640, 288, 17, '#2e2118', 'center');
      text(ctx, 'and harvest ripe crops for coins. Each season', 640, 314, 17, '#2e2118', 'center');
      text(ctx, 'brings new seeds — and winter brings Frostberries.', 640, 340, 17, '#2e2118', 'center');
      text(ctx, '🖱 Click a plot to plant / water / harvest      1–6 pick seeds', 640, 392, 15, '#4a3423', 'center');
      text(ctx, 'B shop · N end day · P pause · R restart', 640, 418, 15, '#4a3423', 'center');
      const pulse = 0.6 + 0.4 * Math.sin(t * 3);
      ctx.globalAlpha = pulse;
      text(ctx, '▶ Click or press Space to start', 640, 478, 22, '#e5484d', 'center');
      ctx.globalAlpha = 1;
      if (best > 0) text(ctx, `Best score: ${best}`, 640, 520, 15, '#6b4a2f', 'center');
    } else if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(20,14,8,0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      text(ctx, '⏸ Paused', 640, 320, 44, PALETTE.text, 'center');
      text(ctx, 'Press P or click to continue', 640, 370, 18, PALETTE.muted, 'center');
    } else if (screen === SCREEN_REPORT && state.seasonReport) {
      const rep = state.seasonReport;
      ctx.fillStyle = 'rgba(20,14,8,0.55)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#fff8e7';
      roundRect(ctx, 390, 190, 500, 300, 18); ctx.fill();
      ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 3;
      roundRect(ctx, 390, 190, 500, 300, 18); ctx.stroke();
      text(ctx, `${rep.season} is over!`, 640, 240, 36, '#3f7d4a', 'center');
      text(ctx, `You harvested ${rep.harvests} crops this season.`, 640, 300, 18, '#2e2118', 'center');
      text(ctx, `Total earned so far: 🪙${rep.earned}   ·   Score: ${state.score}`, 640, 332, 18, '#2e2118', 'center');
      text(ctx, `Next up: ${seasonOf(state.day).name} — new seeds await!`, 640, 364, 16, '#4a3423', 'center');
      const pulse = 0.6 + 0.4 * Math.sin(t * 3);
      ctx.globalAlpha = pulse;
      text(ctx, '▶ Click or press Space to keep growing', 640, 430, 19, '#e5484d', 'center');
      ctx.globalAlpha = 1;
    }
    return shopGeom;
  }

  return { draw, resize };
}
