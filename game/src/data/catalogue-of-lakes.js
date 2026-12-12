import { reach01 } from './reach-01-pale-shallows.js';
import { reach02 } from './reach-02-reed-channels.js';
import { reach03 } from './reach-03-black-ice.js';
import { reach04 } from './reach-04-mirrored-channels.js';
import { reach05 } from './reach-05-pressure-ridges.js';
import { reach06 } from './reach-06-bubble-fields.js';
import { reach07 } from './reach-07-current-cuts.js';
import { reach08 } from './reach-08-snow-blind.js';
import { reach09 } from './reach-09-thaw-pockets.js';
import { reach10 } from './reach-10-glass-cathedral.js';
import { reach11 } from './reach-11-wolf-ice.js';
import { reach12 } from './reach-12-the-keepers-deep.js';
export const REACHES = [reach01,reach02,reach03,reach04,reach05,reach06,reach07,reach08,reach09,reach10,reach11,reach12];
export function lakeInfo(lakeNumber) {
  const reachIndex = Math.floor((lakeNumber - 1) / 12);
  const reach = REACHES[reachIndex];
  return { number: lakeNumber, reach, reachIndex, name: reach.lakes[(lakeNumber - 1) % 12] };
}
export const lakeCount = () => REACHES.reduce((sum, r) => sum + r.lakes.length, 0);
