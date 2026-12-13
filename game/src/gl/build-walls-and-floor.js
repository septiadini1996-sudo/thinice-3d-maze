import { addBox, addQuad } from './box-batch.js';
import { addEllipsoid } from './rounded-primitives.js';
import { PALETTE, shadeColor, mixColor } from './lake-palette.js';
import { tileAt, WALL } from '../core/tile-grid.js';
import { stageAt } from '../state/crack-trail.js';
// Textured ice architecture. Walls are layered glacier blocks: deep
// body, two strata ledges, a frost rim around a darker top panel,
// clustered snow drifts, and icicles on faces that meet a corridor.
// Floors are veined lake ice: grouted tile, lighter heart, pale and
// deep veins, frozen bubbles. Skater crown 0.88 stays below 0.95.
export const WALL_HEIGHT = 0.95;
const hash2 = (x, y, salt) =>
  Math.abs(((x + salt * 101) * 73856093) ^ ((y - salt * 57) * 19349663)) % 1000 / 1000;
export function buildWallsAndFloor(batch, run, view) {
  const { grid } = run;
  const wallAt = (x, y) =>
    x < 0 || y < 0 || x >= grid.width || y >= grid.height || tileAt(grid, x, y) === WALL;
  for (let y = view.y0; y <= view.y1; y++) {
    for (let x = view.x0; x <= view.x1; x++) {
      if (x < -1 || y < -1 || x > grid.width || y > grid.height) continue;
      if (wallAt(x, y)) buildWall(batch, x, y, wallAt);
      else buildFloor(batch, run, x, y);
    }
  }
}
function buildWall(batch, x, y, wallAt) {
  const h = hash2(x, y, 1), h2 = hash2(x, y, 2), h3 = hash2(x, y, 3);
  // Stage 1: glacier body with per-block tonal variation.
  addBox(batch, x, WALL_HEIGHT / 2, y, 1.0, WALL_HEIGHT, 1.0,
    shadeColor(mixColor(PALETTE.wallDeep, PALETTE.wallTop, 0.35 + h * 0.5), 0.94 + h2 * 0.12));
  // Strata ledges: thin shelves that catch light on every side face.
  addBox(batch, x, 0.30, y, 1.03, 0.07, 1.03, shadeColor(PALETTE.wallBand, 0.8 + h * 0.25));
  addBox(batch, x, 0.63, y, 1.02, 0.06, 1.02, shadeColor(PALETTE.wallDeep, 1.15 + h2 * 0.3));
  // Stage 2: top panel sunk inside a frost rim, like a frozen tray.
  addBox(batch, x, WALL_HEIGHT + 0.012, y, 0.84, 0.035, 0.84,
    shadeColor(mixColor(PALETTE.wallTop, PALETTE.wallBand, h3), 0.9 + h * 0.2));
  const rim = shadeColor(PALETTE.frost, 0.62 + h2 * 0.18);
  addBox(batch, x, WALL_HEIGHT + 0.02, y - 0.465, 1.0, 0.05, 0.07, rim);
  addBox(batch, x, WALL_HEIGHT + 0.02, y + 0.465, 1.0, 0.05, 0.07, rim);
  addBox(batch, x - 0.465, WALL_HEIGHT + 0.02, y, 0.07, 0.05, 0.86, rim);
  addBox(batch, x + 0.465, WALL_HEIGHT + 0.02, y, 0.07, 0.05, 0.86, rim);
  // Stage 3: snow as a clustered drift — three shrinking, offset
  // mounds — never one flat grey rectangle.
  const dx = (h - 0.5) * 0.44, dz = (h2 - 0.5) * 0.44;
  // Rounded snow mounds, smooth normals grading pixel by pixel —
  // no grey slab survives on a wall top.
  const drift = (ox, oz, rx, rz, lift, shade) => addEllipsoid(
    batch, x + ox, WALL_HEIGHT + lift, y + oz, rx, 0.04, rz,
    shadeColor(mixColor(PALETTE.frost, PALETTE.wallSnow, 0.55), shade), 8, 5);
  drift(dx, dz, 0.19 + h * 0.11, 0.15 + h2 * 0.11, 0.028, 0.82 + h2 * 0.1);
  drift(dx * 0.55 + (h3 - 0.5) * 0.2, dz * 0.55, 0.12 + h2 * 0.07, 0.1 + h * 0.07, 0.05, 0.9 + h * 0.05);
  if (h3 > 0.45) drift(-dx * 1.25, -dz * 1.15, 0.13, 0.1, 0.024, 0.78);
  // frost blobs softening two top corners, hash-chosen
  const cx = h > 0.5 ? 0.4 : -0.4, cz = h2 > 0.5 ? 0.4 : -0.4;
  addEllipsoid(batch, x + cx, WALL_HEIGHT + 0.025, y + cz, 0.13, 0.04, 0.13,
    shadeColor(PALETTE.frost, 0.8 + h3 * 0.15), 7, 4);
  addEllipsoid(batch, x - cx, WALL_HEIGHT + 0.02, y - cz, 0.1, 0.032, 0.1,
    shadeColor(PALETTE.frost, 0.72 + h * 0.15), 7, 4);
  // diagonal frost inlay across the top panel, hash-angled
  const ia = h * Math.PI, ir = 0.3;
  const idx = Math.cos(ia) * ir, idz = Math.sin(ia) * ir;
  addQuad(batch, [
    [x - idx - idz * 0.12, WALL_HEIGHT + 0.032, y - idz + idx * 0.12],
    [x + idx - idz * 0.12, WALL_HEIGHT + 0.032, y + idz + idx * 0.12],
    [x + idx + idz * 0.12, WALL_HEIGHT + 0.032, y + idz - idx * 0.12],
    [x - idx + idz * 0.12, WALL_HEIGHT + 0.032, y - idz - idx * 0.12],
  ], shadeColor(PALETTE.frost, 0.55 + h2 * 0.2));
  // Stage 4: icicles and frost streaks on corridor-facing sides.
  if (!wallAt(x, y + 1)) icicles(batch, x, y, 'south', h);
  if (!wallAt(x + 1, y)) icicles(batch, x, y, 'east', h2);
  if (!wallAt(x, y - 1)) icicles(batch, x, y, 'north', h3);
  if (!wallAt(x - 1, y)) icicles(batch, x, y, 'west', h);
}
function icicles(batch, x, y, side, seed) {
  for (let i = 0; i < 2; i++) {
    const t = -0.24 + i * 0.44 + (hash2(x * 3 + i, y * 5, side.length) - 0.5) * 0.12;
    const len = 0.12 + hash2(x + i * 7, y, side.length + 4) * 0.2;
    const shade = shadeColor(PALETTE.icicle, 0.85 + seed * 0.2);
    const top = WALL_HEIGHT - 0.03;
    if (side === 'south') addBox(batch, x + t, top - len / 2, y + 0.515, 0.04, len, 0.03, shade);
    if (side === 'north') addBox(batch, x + t, top - len / 2, y - 0.515, 0.04, len, 0.03, shade);
    if (side === 'east') addBox(batch, x + 0.515, top - len / 2, y + t, 0.03, len, 0.04, shade);
    if (side === 'west') addBox(batch, x - 0.515, top - len / 2, y + t, 0.03, len, 0.04, shade);
  }
}
function buildFloor(batch, run, x, y) {
  const stage = stageAt(run.trail, x, y);
  if (stage >= 3) {
    addBox(batch, x, -0.16, y, 0.98, 0.06, 0.98, PALETTE.openWater);
    return;
  }
  const h = hash2(x, y, 5), h2 = hash2(x, y, 6), h3 = hash2(x, y, 7);
  // Stage 5: grouted tile with a lighter heart, tonal hash not checker.
  addBox(batch, x, -0.05, y, 1.0, 0.1, 1.0,
    shadeColor(mixColor(PALETTE.corridorAlt, PALETTE.corridor, h), 0.96 + h2 * 0.08));
  addBox(batch, x, 0.004, y, 0.9, 0.012, 0.9,
    shadeColor(mixColor(PALETTE.corridor, PALETTE.corridorHeart, h2), 0.97 + h3 * 0.06));
  // Veins frozen through the tile: one pale, one deep, hash-angled.
  vein(batch, x, y, h * Math.PI, 0.42, PALETTE.iceVein, 0.028, 0.012);
  vein(batch, x + (h2 - 0.5) * 0.4, y + (h3 - 0.5) * 0.4, h2 * Math.PI + 0.7, 0.3,
    PALETTE.iceVeinDeep, 0.02, 0.013);
  // skate grooves: two pale parallel scores across the tile
  vein(batch, x, y - 0.14, h3 * Math.PI, 0.4, PALETTE.bubble, 0.012, 0.014);
  vein(batch, x, y + 0.14, h3 * Math.PI, 0.4, PALETTE.iceVeinDeep, 0.01, 0.014);
  // Frozen air bubbles rising through the ice, round not square.
  for (let i = 0; i < 3; i++) {
    const bx = x + (hash2(x, y + i, 11) - 0.5) * 0.7;
    const bz = y + (hash2(x + i, y, 12) - 0.5) * 0.7;
    const s = 0.02 + hash2(x + i, y + i, 13) * 0.025;
    addEllipsoid(batch, bx, 0.012, bz, s, 0.01, s, PALETTE.bubble, 7, 4);
  }
  // Stage 3 detail: frost bloom creeping from one tile corner,
  // a flat rounded patch with a smaller bright heart.
  const fx = x + (h > 0.5 ? 0.34 : -0.34), fz = y + (h2 > 0.5 ? 0.34 : -0.34);
  addEllipsoid(batch, fx, 0.01, fz, 0.2 + h3 * 0.08, 0.014, 0.16 + h * 0.07,
    shadeColor(PALETTE.frost, 0.88), 8, 4);
  addEllipsoid(batch, fx, 0.018, fz, 0.11, 0.012, 0.09,
    shadeColor(PALETTE.bubble, 0.96), 8, 4);
}
function vein(batch, cx, cz, angle, reach, color, width, lift) {
  const dx = Math.cos(angle) * reach, dz = Math.sin(angle) * reach;
  const px = -Math.sin(angle) * width, pz = Math.cos(angle) * width;
  addQuad(batch, [
    [cx - dx - px, lift, cz - dz - pz], [cx + dx - px, lift, cz + dz - pz],
    [cx + dx + px, lift, cz + dz + pz], [cx - dx + px, lift, cz - dz + pz],
  ], color);
}
