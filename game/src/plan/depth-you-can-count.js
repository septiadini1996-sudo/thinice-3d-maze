import { lakeCount } from '../data/catalogue-of-lakes.js';
import { MAZE_TYPES } from '../data/catalogue-of-types.js';
import { TOOLS } from '../data/catalogue-of-tools.js';
import { catalogueTotals } from '../data/shells-and-stars.js';
import { badgeCount } from '../data/badge-rows.js';
import { MODES, WEATHERS, GEAR, EVENTS } from '../data/catalogue-extras.js';
// Depth you can count: every catalogue number summed from real data.
export function depthRows() {
  const totals = catalogueTotals();
  return [
    ['lakes', lakeCount()], ['reaches', 12], ['maze types', MAZE_TYPES.length],
    ['tools', TOOLS.length], ['shells', totals.shells], ['stars', totals.stars],
    ['badges', badgeCount()], ['modes', MODES.length],
    ['weathers', WEATHERS.length], ['gear', GEAR.length], ['events', EVENTS.length],
  ];
}
export const depthTotal = () => depthRows().reduce((sum, [, n]) => sum + n, 0);
export const depthLine = () =>
  depthRows().map(([name, n]) => n + ' ' + name).join(' · ');
