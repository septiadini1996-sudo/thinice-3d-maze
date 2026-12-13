import { addBox, addQuad } from './box-batch.js';
import { addEllipsoid, addCapsule, addGradientDisc } from './rounded-primitives.js';
import { PALETTE, shadeColor } from './lake-palette.js';
// Stage 5: one connected fissure, not a web per tile. The split
// runs through the centres of the tiles she actually skated, in
// the order she skated them, jagged at every joint. Fresh ice
// near her blades is a thin white hairline; older ice behind her
// widens, glows amber, then gives way to tilting shards and open
// water. The eye follows one torn line chasing her, which is
// the whole mechanic in a single still frame.
export function buildCracks(batch, run, time) {
  const pts = [];
  for (const p of run.trail.trail) {
    const last = pts[pts.length - 1];
    if (!last || last.x !== p.x || last.y !== p.y) pts.push(p);
  }
  const stageOf = (p) => run.trail.stages.get(p.x + ',' + p.y) ?? -1;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1];
    const stage = Math.max(stageOf(a), stageOf(b));
    if (stage < 0 || stage >= 3) continue;
    const behind = pts.length - 1 - i;
    fissureSegment(batch, a, b, stage, behind, time);
    if (i % 2 === 0 && stage <= 1) fissureBranch(batch, a, b, stage);
  }
  for (const [key, stage] of run.trail.stages) {
    if (stage < 2) continue;
    const [x, y] = key.split(',').map(Number);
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
// One jagged segment of the fissure between two skated tiles.
// The joint is knocked off the straight line by a hashed offset
// so the split tears instead of ruling; rim first, dark core
// over it, and the width grows with the age of the ice.
function fissureSegment(batch, a, b, stage, behind, time) {
  const dx = b.x - a.x, dz = b.y - a.y;
  const len = Math.hypot(dx, dz) || 1;
  const px = -dz / len, pz = dx / len;
  const jag = (hash2(a.x + b.x, a.y + b.y, 77) - 0.5) * 0.34;
  const mx = (a.x + b.x) / 2 + px * jag;
  const mz = (a.y + b.y) / 2 + pz * jag;
  const pulse = stage === 1 ? 1 + Math.sin(time * 6 + a.x * 2 + a.y) * 0.12 : 1;
  const age = Math.min(1, behind / 11);
  const rimW = (0.052 + age * 0.062) * pulse;
  const coreW = (0.03 + age * 0.042) * pulse;
  const rim = stage >= 1 || behind >= 3 ? PALETTE.crackGlow : PALETTE.crackRim;
  stroke(batch, a.x, a.y, mx, mz, rimW, 0.02, rim);
  stroke(batch, mx, mz, b.x, b.y, rimW, 0.02, rim);
  stroke(batch, a.x, a.y, mx, mz, coreW, 0.028, PALETTE.crackCore);
  stroke(batch, mx, mz, b.x, b.y, coreW, 0.028, PALETTE.crackCore);
  // Stage 6: ice chips kicked up along the tear, small white
  // shards offset to alternating sides of the split.
  for (let i = 0; i < 3; i++) {
    const t = 0.22 + i * 0.28;
    const sideSign = (i + a.x + a.y) % 2 ? 1 : -1;
    const cx = a.x + dx * t + px * sideSign * (0.1 + hash2(a.x, a.y + i, 55) * 0.08);
    const cz = a.y + dz * t + pz * sideSign * (0.1 + hash2(a.x + i, a.y, 56) * 0.08);
    const s = 0.035 + hash2(a.x + i, a.y + i, 57) * 0.03;
    addQuad(batch, [
      [cx - s, 0.03, cz], [cx, 0.045, cz - s],
      [cx + s, 0.03, cz], [cx, 0.03, cz + s],
    ], PALETTE.foam);
  }
}
// Stage 7: a single short branch forking off the fissure at an
// acute angle, thinner than the main tear and ending in a
// hairline. One per two tiles keeps the line clean; a thicket
// of branches is what used to read as birds on the ice.
function fissureBranch(batch, a, b, stage) {
  const dx = b.x - a.x, dz = b.y - a.y;
  const len = Math.hypot(dx, dz) || 1;
  const ux = dx / len, uz = dz / len;
  const sideSign = hash2(a.x, a.y, 91) > 0.5 ? 1 : -1;
  const px = -uz * sideSign, pz = ux * sideSign;
  const blen = 0.24 + hash2(a.x, a.y, 92) * 0.16;
  const mx = a.x + ux * blen * 0.5 + px * blen * 0.42;
  const mz = a.y + uz * blen * 0.5 + pz * blen * 0.42;
  const ex = a.x + ux * blen * 0.72 + px * blen * 0.95;
  const ez = a.y + uz * blen * 0.72 + pz * blen * 0.95;
  const rim = stage >= 1 ? PALETTE.crackGlow : PALETTE.crackRim;
  stroke(batch, a.x, a.y, mx, mz, 0.034, 0.02, rim);
  stroke(batch, mx, mz, ex, ez, 0.02, 0.02, rim);
  stroke(batch, a.x, a.y, mx, mz, 0.019, 0.028, PALETTE.crackCore);
  stroke(batch, mx, mz, ex, ez, 0.01, 0.028, PALETTE.crackCore);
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
  stroke(batch, x - 0.42, y + 0.18, x + 0.05, y - 0.06, 0.07, 0.035, PALETTE.crackGlow);
  stroke(batch, x + 0.05, y - 0.06, x + 0.44, y - 0.3, 0.06, 0.035, PALETTE.crackGlow);
  stroke(batch, x - 0.42, y + 0.18, x + 0.05, y - 0.06, 0.042, 0.042, PALETTE.crackCore);
  stroke(batch, x + 0.05, y - 0.06, x + 0.44, y - 0.3, 0.036, 0.042, PALETTE.crackCore);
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
