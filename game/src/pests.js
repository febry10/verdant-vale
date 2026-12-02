// Verdant Vale — pests: aphid swarms that settle on a growing crop overnight.
// A pested crop does not grow until the gardener clears the swarm (one click);
// the swarm is drawn by render.js from the plot's `pest` flag alone, so this
// module owns only the rules: the odds, the pick, and the clearing.

/** Chance per eligible crop per night that a swarm settles on it. */
export const PEST_CHANCE_PER_NIGHT = 0.16;

/** A swarm only settles on a crop that is growing: planted, not ripe, not wilted. */
export function pestEligible(plot, stageOf) {
  return plot.crop !== null && !plot.pest && !plot.wilted && stageOf(plot) >= 1 && stageOf(plot) < 3;
}

/**
 * Roll the night's infestation over `plots`; returns the index of the newly
 * infested plot, or -1 when the night stays clean. At most one new swarm a
 * night keeps the garden fair, and `random` is the world's seeded source, so
 * a fixed seed replays the same nights.
 */
export function rollInfestation(plots, stageOf, random) {
  const roll = random.next();
  if (roll >= PEST_CHANCE_PER_NIGHT) return -1;
  const eligible = [];
  plots.forEach((plot, i) => { if (pestEligible(plot, stageOf)) eligible.push(i); });
  if (eligible.length === 0) return -1;
  const pick = eligible[Math.floor(random.next() * eligible.length)];
  plots[pick].pest = true;
  return pick;
}

/** Clear the swarm off a plot; returns true when there was one to clear. */
export function clearInfestation(plot) {
  if (!plot.pest) return false;
  plot.pest = false;
  return true;
}

/** The label the renderer hangs over an infested plot. */
export const PEST_LABEL = '🐛 PESTS!';
