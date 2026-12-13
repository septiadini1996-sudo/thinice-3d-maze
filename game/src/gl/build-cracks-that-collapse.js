import { addBox, addQuad } from './box-batch.js';
import { addEllipsoid, addCapsule, addGradientDisc } from './rounded-primitives.js';
import { PALETTE, shadeColor } from './lake-palette.js';
// Cracks are double-struck so they read on pale ice: a bright frost
// rim with a near-black core inside it. Fresh cracks rim white;
// glowing cracks rim amber. Then the tile tilts into snow-topped
// shards over black water ringed with foam.
export function buildCracks(batch, run, time) {
  for (const [key, stage] of run.trail.stages) {
    if (stage < 0) continue;
    const [x, y] = key.split(',').map(Number);
    if (stage === 0) crackWeb(batch, x, y, 0.44, PALETTE.crackRim);
    if (stage === 1) crackWeb(batch, x, y, 0.58 + Math.sin(time * 6 + x) * 0.06, PALETTE.crackGlow);
    if (stage === 2) collapsingTile(batch, x, y, time);
    if (stage >= 3) openWaterShards(batch, x, y);
  }
}
const hash2 = (x, y, salt) =>
  Math.abs(((x + salt * 131) * 73856093) ^ ((y - salt * 71) * 19349663)) % 1000 / 1000;
function stroke(batch, x1, z1, x2, z2, width, lift, color) {
  const dx = x2 - x1, dz = z2 - z1;
  const len = Math.hypot(dx, dz) || 1;
  const px = -dz / len * width, pz = dx / len * width;
  addQuad(batch, [
    [x1 - px, lift, z1 - pz], [x2 - px, lift, z2 - pz],
    [x2 + px, lift, z2 + pz], [x1 + px, lift, z1 + pz],
  ], color);
}
function crackWeb(batch, x, y, reach, rimColor) {
  // Stage 4: one main split runs across the tile as a jagged
  // polyline, with shorter branches forking off it — ice tearing
  // along a line of weakness, not a stamped starburst spider.
  const angle = hash2(x, y, 99) * Math.PI;
  const ux = Math.cos(angle), uz = Math.sin(angle);
  const px = -uz, pz = ux;
  const pts = [];
  for (let i = 0; i <= 4; i++) {
    const t = (i / 4 - 0.5) * 2 * reach;
    const wobble = (hash2(x + i, y, 21) - 0.5) * 0.22 * (i > 0 && i < 4 ? 1 : 0.3);
    pts.push([x + ux * t + px * wobble, y + uz * t + pz * wobble]);
  }
  for (let i = 0; i < 4; i++) {
    const taper = 1 - Math.abs(i - 1.5) * 0.22;
    // Stage 4, polish round 6: rim and core struck wider — the
    // chase must read in one still frame at contact-sheet size,
    // not as hairlines the eye has to hunt for.
    stroke(batch, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1],
      0.078 * taper, 0.02, rimColor);
    stroke(batch, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1],
      0.044 * taper, 0.027, PALETTE.crackCore);
  }
  // branches fork off the inner points, alternating sides
  for (let i = 1; i <= 3; i++) {
    const sideSign = i % 2 ? 1 : -1;
    const blen = reach * (0.42 + hash2(x, y + i, 22) * 0.3);
    const ba = angle + sideSign * (0.7 + hash2(x + i, y, 23) * 0.5);
    const mx = pts[i][0] + Math.cos(ba) * blen * 0.55;
    const mz = pts[i][1] + Math.sin(ba) * blen * 0.55;
    const bend = ba + sideSign * 0.45;
    const ex = mx + Math.cos(bend) * blen * 0.5;
    const ez = mz + Math.sin(bend) * blen * 0.5;
    stroke(batch, pts[i][0], pts[i][1], mx, mz, 0.05, 0.02, rimColor);
    stroke(batch, mx, mz, ex, ez, 0.036, 0.02, rimColor);
    stroke(batch, pts[i][0], pts[i][1], mx, mz, 0.026, 0.027, PALETTE.crackCore);
    stroke(batch, mx, mz, ex, ez, 0.018, 0.027, PALETTE.crackCore);
    addEllipsoid(batch, mx, 0.033, mz, 0.032, 0.02, 0.026,
      shadeColor(PALETTE.frost, 0.85), 7, 5);
  }
  // frost chips kicked up along the main split, small and dimmed
  for (let i = 1; i <= 3; i++) {
    addEllipsoid(batch, pts[i][0], 0.035, pts[i][1], 0.034, 0.02, 0.028,
      shadeColor(PALETTE.frost, 0.85), 7, 5);
  }
  // impact crater at the split centre: gradient frost pool, dark
  // heart, and a fainter echo ring where the shockwave stopped.
  // Polish round 6 shrinks the pool — it was another pale egg.
  addGradientDisc(batch, x, 0.018, y, 0.12, 0.12, rimColor, PALETTE.corridor, 5, 16);
  addEllipsoid(batch, x, 0.026, y, 0.06, 0.02, 0.06, PALETTE.crackCore, 9, 5);
  addGradientDisc(batch, x, 0.014, y, 0.26, 0.26,
    shadeColor(rimColor, 0.65), PALETTE.corridor, 4, 18);
}
function collapsingTile(batch, x, y, time) {
  const tilt = 0.16 + Math.sin(time * 9 + x * 3) * 0.03;
  addBox(batch, x, -0.14, y, 0.96, 0.05, 0.96, PALETTE.openWater);
  // three snow-topped shards sinking at different angles
  const shard = (ox, oz, w, drop, slope) => {
    addQuad(batch, [
      [x + ox - w, 0.03 - drop, y + oz - w], [x + ox + w, 0.03 - drop - slope, y + oz - w],
      [x + ox + w, 0.03 - drop - slope * 1.7, y + oz + w], [x + ox - w, 0.03 - drop - slope * 0.5, y + oz + w],
    ], PALETTE.shardSnow);
    addBox(batch, x + ox, -0.04 - drop, y + oz, w * 1.7, 0.06, w * 1.7, PALETTE.shard);
  };
  shard(-0.2, -0.18, 0.3, 0, tilt);
  shard(0.26, 0.1, 0.24, tilt * 0.7, tilt * 1.2);
  shard(-0.05, 0.32, 0.2, tilt * 0.4, tilt * 0.6);
  crackWeb(batch, x, y, 0.55, PALETTE.crackGlow);
  foamRing(batch, x, y, -0.06);
}
function openWaterShards(batch, x, y) {
  const floe = (ox, oz, w, lift) => {
    addBox(batch, x + ox, lift, y + oz, w, 0.055, w * 0.8, PALETTE.shard);
    addBox(batch, x + ox, lift + 0.035, y + oz, w * 0.78, 0.03, w * 0.6, PALETTE.shardSnow);
  };
  floe(-0.28, -0.2, 0.34, -0.1);
  floe(0.3, 0.24, 0.27, -0.12);
  floe(0.05, -0.33, 0.2, -0.13);
  floe(-0.34, 0.3, 0.18, -0.14);
  foamRing(batch, x, y, -0.09);
}
function foamRing(batch, x, y, lift) {
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + hash2(x, y, 31 + i) * 0.5;
    const r = 0.4 + hash2(x + i, y, 41) * 0.07;
    const s = 0.09 + hash2(x, y + i, 51) * 0.09;
    addBox(batch, x + Math.cos(angle) * r, lift, y + Math.sin(angle) * r,
      s, 0.03, s * 0.65, shadeColor(PALETTE.foam, 0.9 + hash2(x + i, y + i, 61) * 0.1));
  }
}
export function buildCollectibles(batch, run, time) {
  for (const item of run.collectibles) {
    if (item.taken) continue;
    const bob = Math.sin(time * 3 + item.x * 2 + item.y) * 0.04;
    const spin = time * 1.6 + item.x + item.y;
    // soft glow pool under every prize so it reads at a glance
    addGradientDisc(batch, item.x, 0.02, item.y, 0.3, 0.3,
      item.kind === 'shell' ? [0.99, 0.88, 0.62] : [1.0, 0.92, 0.55],
      PALETTE.corridor, 5, 16);
    // orbiting sparkle motes so prizes twinkle against the ice
    for (let i = 0; i < 3; i++) {
      const a = spin * 1.4 + i * 2.1;
      addEllipsoid(batch,
        item.x + Math.cos(a) * 0.24, 0.16 + bob + Math.sin(a * 2) * 0.07,
        item.y + Math.sin(a) * 0.24, 0.022, 0.022, 0.022,
        [1.0, 0.96, 0.8], 7, 5);
    }
    if (item.kind === 'shell') {
      // Stage 5 detail: a real spiral shell — shrinking ellipsoid
      // whorls curling into a pearl heart, never a cube.
      for (let i = 0; i < 5; i++) {
        const a = spin + i * 1.15, r = 0.13 - i * 0.022;
        addEllipsoid(batch,
          item.x + Math.cos(a) * r * 0.55, 0.2 + bob + i * 0.028,
          item.y + Math.sin(a) * r * 0.55,
          r, r * 0.82, r, shadeColor(PALETTE.shell, 0.85 + i * 0.07), 10, 7);
      }
      addEllipsoid(batch, item.x, 0.36 + bob, item.y, 0.045, 0.045, 0.045,
        [1.0, 0.97, 0.9], 10, 8);
    } else {
      // a five-point star: glowing core, capsule points, bright heart
      addEllipsoid(batch, item.x, 0.24 + bob, item.y, 0.11, 0.11, 0.11,
        PALETTE.star, 12, 9);
      for (let i = 0; i < 5; i++) {
        const a = spin + (i / 5) * Math.PI * 2;
        addCapsule(batch,
          [item.x + Math.cos(a) * 0.06, 0.24 + bob, item.y + Math.sin(a) * 0.06],
          [item.x + Math.cos(a) * 0.21, 0.24 + bob + Math.sin(a * 2) * 0.02,
            item.y + Math.sin(a) * 0.21],
          0.05, 0.012, shadeColor(PALETTE.star, 1.05), 8);
      }
      addEllipsoid(batch, item.x, 0.24 + bob, item.y, 0.055, 0.055, 0.055,
        [1.0, 0.96, 0.78], 10, 8);
    }
  }
}
