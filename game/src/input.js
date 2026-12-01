// Keyboard and mouse input: WASD/arrows move the gardener, 1–6 pick a seed,
// Space waters the plot under the gardener, N ends the day, B opens the shop,
// P pauses, R restarts, M mutes. Clicks are reported as field coordinates.
import { BEDS } from './config.js';

export const ACTION_CONFIRM = 1 << 0;
export const ACTION_PAUSE = 1 << 1;
export const ACTION_NEXT_DAY = 1 << 2;
export const ACTION_SHOP = 1 << 3;
export const ACTION_RESTART = 1 << 4;
export const ACTION_MUTE = 1 << 5;
export const ACTION_WATER = 1 << 6;

export function createInput(canvas, onClick) {
  const keys = new Set();
  let actions = 0;
  let click = null;
  let seedPick = -1; // Digit1..6 taps are events, not held keys: remember the tap.

  function fieldPos(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
  }

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const pos = fieldPos(event);
    click = pos;
    if (onClick) onClick(pos);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'Space' || event.code === 'Enter') { actions |= ACTION_CONFIRM; event.preventDefault(); }
    if (event.code === 'KeyP' || event.code === 'Escape') actions |= ACTION_PAUSE;
    if (event.code === 'KeyN') actions |= ACTION_NEXT_DAY;
    if (event.code === 'KeyB') actions |= ACTION_SHOP;
    if (event.code === 'KeyR') actions |= ACTION_RESTART;
    if (event.code === 'KeyM') actions |= ACTION_MUTE;
    if (event.code === 'KeyW') actions |= ACTION_WATER;
    if (/^Digit[1-6]$/.test(event.code)) seedPick = Number(event.code.slice(5)) - 1;
    if (/^Numpad[1-6]$/.test(event.code)) seedPick = Number(event.code.slice(6)) - 1;
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointermove', (event) => {
    const pos = fieldPos(event);
    const col = Math.floor((pos.x - BEDS.x) / (BEDS.plotW + BEDS.gapX));
    const row = Math.floor((pos.y - BEDS.y) / (BEDS.plotH + BEDS.gapY));
    const lx = pos.x - BEDS.x - col * (BEDS.plotW + BEDS.gapX);
    const ly = pos.y - BEDS.y - row * (BEDS.plotH + BEDS.gapY);
    window.__hoverPlot = (col >= 0 && col < BEDS.cols && row >= 0 && row < BEDS.rows && lx >= 0 && lx <= BEDS.plotW && ly >= 0 && ly <= BEDS.plotH)
      ? row * BEDS.cols + col : -1;
  });

  return {
    direction() {
      let x = 0;
      let y = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) x -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) x += 1;
      if (keys.has('ArrowUp')) y -= 1;
      if (keys.has('ArrowDown') || keys.has('KeyS')) y += 1;
      return { x, y };
    },
    takeActions() {
      const a = actions;
      actions = 0;
      return a;
    },
    takeClick() {
      const c = click;
      click = null;
      return c;
    },
    takeSeedPick() {
      const s = seedPick;
      seedPick = -1;
      return s;
    },
  };
}
