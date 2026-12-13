import { crackGlowPulse } from './crack-glow-pulse.js';
import { tileTiltCollapse } from './tile-tilt-collapse.js';
import { shardScatter } from './shard-scatter.js';
import { lanternLightSweep } from './lantern-light-sweep.js';
import { snowfallLayers } from './snowfall-layers.js';
import { skateGlideEase } from './skate-glide-ease.js';
import { wallSnowCap } from './wall-snow-cap.js';
import { fogBreathing } from './fog-breathing.js';
import { flagWave } from './flag-wave.js';
import { scarfTailFlutter } from './scarf-tail-flutter.js';
import { collectibleBob } from './collectible-bob.js';
import { cameraGlideFollow } from './camera-glide-follow.js';
import { deadEndDread } from './dead-end-dread.js';
import { wrongTurnSting } from './wrong-turn-sting.js';
import { gateLanternSway } from './gate-lantern-sway.js';
import { footprintsInSnow } from './footprints-in-snow.js';
import { mountainInkRidges } from './mountain-ink-ridges.js';
import { paperGrainPanels } from './paper-grain-panels.js';
import { dangerPips } from './danger-pips.js';
import { medallionShine } from './medallion-shine.js';
import { iceSparkle } from './ice-sparkle.js';
import { breathCloud } from './breath-cloud.js';
import { shadowBlob } from './shadow-blob.js';
import { winConfettiSnow } from './win-confetti-snow.js';
import { traumaShake } from './trauma-shake.js';
import { cracksSnapAndSing } from './cracks-snap-and-sing.js';
import { numbersThatLand } from './numbers-that-land.js';
import { skaterSnapsIntoPlace } from './skater-snaps-into-place.js';
export const FEEL_EFFECTS = [
  crackGlowPulse, tileTiltCollapse, shardScatter, lanternLightSweep,
  snowfallLayers, skateGlideEase, wallSnowCap, fogBreathing, flagWave,
  scarfTailFlutter, collectibleBob, cameraGlideFollow, deadEndDread,
  wrongTurnSting, gateLanternSway, footprintsInSnow, mountainInkRidges,
  paperGrainPanels, dangerPips, medallionShine, iceSparkle, breathCloud,
  shadowBlob, winConfettiSnow, traumaShake,
  cracksSnapAndSing, numbersThatLand, skaterSnapsIntoPlace,
];
export const feelCount = () => FEEL_EFFECTS.length;
