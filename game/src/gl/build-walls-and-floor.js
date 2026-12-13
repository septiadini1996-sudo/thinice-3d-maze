import { addBox, addQuad } from './box-batch.js';
import { addEllipsoid, addGradientDisc } from './rounded-primitives.js';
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
      else buildFloor(batch, run, x, y, wallAt);
    }
  }
}
function buildWall(batch, x, y, wallAt) {
  const h = hash2(x, y, 1), h2 = hash2(x, y, 2), h3 = hash2(x, y, 3);
  // Stage 1: wall heights vary by hash — most blocks sit at the
  // base height, a quarter rise into low towers — so the wall field
  // reads as built ice, never a flat tiled grid. Every top element
  // follows topY; the skater crown stays below the lowest wall.
  const topY = WALL_HEIGHT + (h3 > 0.72 ? (h3 - 0.72) * 0.45 : h * 0.03);
  addBox(batch, x, topY / 2, y, 1.0, topY, 1.0,
    shadeColor(mixColor(PALETTE.wallDeep, PALETTE.wallTop, 0.35 + h * 0.5), 0.94 + h2 * 0.12));
  // Tower capstone: the tallest blocks carry a smaller raised cap.
  if (h3 > 0.86) {
    addBox(batch, x + (h - 0.5) * 0.16, topY + 0.045, y + (h2 - 0.5) * 0.16,
      0.52, 0.09, 0.52, shadeColor(PALETTE.wallBand, 0.95 + h * 0.2));
    addEllipsoid(batch, x + (h - 0.5) * 0.16, topY + 0.1, y + (h2 - 0.5) * 0.16,
      0.2, 0.035, 0.17, shadeColor(PALETTE.wallSnow, 0.82), 8, 5);
  }
  // Strata ledges: thin shelves that catch light on every side face.
  addBox(batch, x, 0.30, y, 1.03, 0.07, 1.03, shadeColor(PALETTE.wallBand, 0.8 + h * 0.25));
  addBox(batch, x, 0.63, y, 1.02, 0.06, 1.02, shadeColor(PALETTE.wallDeep, 1.15 + h2 * 0.3));
  // Stage 2: top panel sunk inside a frost rim, like a frozen tray.
  addBox(batch, x, topY + 0.012, y, 0.84, 0.035, 0.84,
    shadeColor(mixColor(PALETTE.wallTop, PALETTE.wallBand, h3), 0.9 + h * 0.2));
  // Bevel light: south and east rims catch the moon, north and west
  // fall dim, so every block reads as a raised solid, not a tile.
  const rimLit = shadeColor(PALETTE.frost, 0.78 + h2 * 0.16);
  const rimDim = shadeColor(PALETTE.frost, 0.42 + h2 * 0.12);
  addBox(batch, x, topY + 0.02, y - 0.465, 1.0, 0.05, 0.07, rimDim);
  addBox(batch, x, topY + 0.02, y + 0.465, 1.0, 0.05, 0.07, rimLit);
  addBox(batch, x - 0.465, topY + 0.02, y, 0.07, 0.05, 0.86, rimDim);
  addBox(batch, x + 0.465, topY + 0.02, y, 0.07, 0.05, 0.86, rimLit);
  // Inner panel step: a second sunken field offset by hash, breaking
  // the uniform square rhythm across the wall field.
  addBox(batch, x + (h - 0.5) * 0.18, topY + 0.03, y + (h2 - 0.5) * 0.18,
    0.52 + h3 * 0.2, 0.022, 0.52 + h * 0.2,
    shadeColor(mixColor(PALETTE.wallBand, PALETTE.wallTop, h), 0.92 + h2 * 0.18));
  // Stage 3: snow as a clustered drift — three shrinking, offset
  // mounds — never one flat grey rectangle.
  const dx = (h - 0.5) * 0.44, dz = (h2 - 0.5) * 0.44;
  // Rounded snow mounds, smooth normals grading pixel by pixel —
  // no grey slab survives on a wall top.
  const drift = (ox, oz, rx, rz, lift, shade) => addEllipsoid(
    batch, x + ox, topY + lift, y + oz, rx, 0.028, rz,
    shadeColor(mixColor(PALETTE.frost, PALETTE.wallSnow, 0.4), shade), 8, 5);
  // Sparse and low: a third of walls stay bare glacier, the rest
  // carry one small blue-white drift, never a uniform white blob.
  if (h3 > 0.32) drift(dx, dz, 0.12 + h * 0.08, 0.1 + h2 * 0.07, 0.02, 0.7 + h2 * 0.1);
  if (h3 > 0.62) drift(dx * 0.55 + (h3 - 0.5) * 0.2, dz * 0.55,
    0.08 + h2 * 0.05, 0.07 + h * 0.05, 0.034, 0.78 + h * 0.05);
  if (h3 > 0.8) drift(-dx * 1.25, -dz * 1.15, 0.09, 0.07, 0.018, 0.66);
  // one frost corner softening, hash-chosen, dim and small
  const cx = h > 0.5 ? 0.4 : -0.4, cz = h2 > 0.5 ? 0.4 : -0.4;
  if (h > 0.4) addEllipsoid(batch, x + cx, topY + 0.018, y + cz, 0.09, 0.028, 0.09,
    shadeColor(PALETTE.frost, 0.68 + h3 * 0.12), 7, 4);
  // diagonal frost inlay across the top panel, hash-angled
  const ia = h * Math.PI, ir = 0.3;
  const idx = Math.cos(ia) * ir, idz = Math.sin(ia) * ir;
  addQuad(batch, [
    [x - idx - idz * 0.12, topY + 0.032, y - idz + idx * 0.12],
    [x + idx - idz * 0.12, topY + 0.032, y + idz + idx * 0.12],
    [x + idx + idz * 0.12, topY + 0.032, y + idz - idx * 0.12],
    [x - idx + idz * 0.12, topY + 0.032, y - idz - idx * 0.12],
  ], shadeColor(PALETTE.frost, 0.55 + h2 * 0.2));
  // Stage 4: icicles and frost streaks on corridor-facing sides.
  if (!wallAt(x, y + 1)) { icicles(batch, x, y, 'south', h, topY); facePanel(batch, x, y, 'south', h2); }
  if (!wallAt(x + 1, y)) { icicles(batch, x, y, 'east', h2, topY); facePanel(batch, x, y, 'east', h3); }
  if (!wallAt(x, y - 1)) icicles(batch, x, y, 'north', h3, topY);
  if (!wallAt(x - 1, y)) icicles(batch, x, y, 'west', h, topY);
  // Stage 2: snow banks piled against every corridor-facing wall
  // foot, with a blue contact shadow — walls sit IN the lake, and
  // the corridor edge reads soft instead of a hard tile seam.
  const bank = (bx, bz, rx, rz, seed) => {
    addGradientDisc(batch, bx, 0.014, bz, rx * 1.25, rz * 1.5,
      [0.35, 0.55, 0.72], PALETTE.corridor, 4, 12);
    addEllipsoid(batch, bx, 0.035, bz, rx, 0.075, rz,
      shadeColor(PALETTE.wallSnow, 0.8 + seed * 0.12), 9, 5);
    addEllipsoid(batch, bx + (seed - 0.5) * 0.3, 0.07, bz + (h - 0.5) * 0.08,
      rx * 0.45, 0.05, rz * 0.7, shadeColor(PALETTE.frost, 0.85), 8, 5);
  };
  if (!wallAt(x, y + 1)) bank(x, y + 0.55, 0.44, 0.14, h);
  if (!wallAt(x, y - 1)) bank(x, y - 0.55, 0.44, 0.14, h2);
  if (!wallAt(x + 1, y)) bank(x + 0.55, y, 0.14, 0.44, h3);
  if (!wallAt(x - 1, y)) bank(x - 0.55, y, 0.14, 0.44, h);
}
// Carved face panel on the two camera-facing sides: a sunken dark
// field with a lit lower lip and two vertical melt grooves, so the
// wall face has architecture instead of one flat blue slab.
function facePanel(batch, x, y, side, seed) {
  const dark = shadeColor(PALETTE.wallDeep, 0.72 + seed * 0.2);
  const lip = shadeColor(PALETTE.wallBand, 1.05 + seed * 0.2);
  if (side === 'south') {
    addQuad(batch, [
      [x - 0.34, 0.16, y + 0.506], [x + 0.34, 0.16, y + 0.506],
      [x + 0.34, 0.78, y + 0.506], [x - 0.34, 0.78, y + 0.506],
    ], dark, [0, 0, 1]);
    addBox(batch, x, 0.145, y + 0.51, 0.72, 0.035, 0.025, lip);
    for (const g of [-0.17, 0.17]) {
      addBox(batch, x + g, 0.47, y + 0.512, 0.025, 0.56, 0.018,
        shadeColor(PALETTE.frost, 0.5 + seed * 0.15));
    }
  } else {
    addQuad(batch, [
      [x + 0.506, 0.16, y + 0.34], [x + 0.506, 0.16, y - 0.34],
      [x + 0.506, 0.78, y - 0.34], [x + 0.506, 0.78, y + 0.34],
    ], shadeColor(dark, 0.85), [1, 0, 0]);
    addBox(batch, x + 0.51, 0.145, y, 0.025, 0.035, 0.72, shadeColor(lip, 0.85));
    for (const g of [-0.17, 0.17]) {
      addBox(batch, x + 0.512, 0.47, y + g, 0.018, 0.56, 0.025,
        shadeColor(PALETTE.frost, 0.42 + seed * 0.15));
    }
  }
}
function icicles(batch, x, y, side, seed, topY = WALL_HEIGHT) {
  for (let i = 0; i < 2; i++) {
    const t = -0.24 + i * 0.44 + (hash2(x * 3 + i, y * 5, side.length) - 0.5) * 0.12;
    const len = 0.12 + hash2(x + i * 7, y, side.length + 4) * 0.2;
    const shade = shadeColor(PALETTE.icicle, 0.85 + seed * 0.2);
    const top = topY - 0.03;
    if (side === 'south') addBox(batch, x + t, top - len / 2, y + 0.515, 0.04, len, 0.03, shade);
    if (side === 'north') addBox(batch, x + t, top - len / 2, y - 0.515, 0.04, len, 0.03, shade);
    if (side === 'east') addBox(batch, x + 0.515, top - len / 2, y + t, 0.03, len, 0.04, shade);
    if (side === 'west') addBox(batch, x - 0.515, top - len / 2, y + t, 0.03, len, 0.04, shade);
  }
}
function buildFloor(batch, run, x, y, wallAt) {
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
  if (h3 > 0.3) {
    addEllipsoid(batch, fx, 0.01, fz, 0.15 + h3 * 0.06, 0.012, 0.12 + h * 0.05,
      shadeColor(PALETTE.frost, 0.8), 8, 4);
    addEllipsoid(batch, fx, 0.016, fz, 0.08, 0.01, 0.065,
      shadeColor(PALETTE.bubble, 0.9), 8, 4);
  }
  // Polished centre sheen: a soft bright lens where skates pass,
  // pulling the eye along the corridor instead of across tiles.
  addEllipsoid(batch, x, 0.008, y, 0.3, 0.008, 0.3,
    shadeColor(PALETTE.corridorHeart, 1.02), 10, 4);
  // Stage 3: deep-water heart under the sheen — a darker teal pool
  // at each tile centre so the corridor reads as ice over water,
  // and frost creeping in from every wall-adjacent edge.
  addGradientDisc(batch, x, 0.006, y, 0.34, 0.34,
    shadeColor(PALETTE.iceVeinDeep, 0.92), PALETTE.corridor, 5, 14);
  const edgeFrost = (ex, ez, rx, rz, seed) => {
    if (seed < 0.25) return;
    addEllipsoid(batch, ex, 0.012, ez, rx, 0.014, rz,
      shadeColor(PALETTE.frost, 0.72 + seed * 0.18), 8, 4);
  };
  if (wallAt(x, y + 1)) edgeFrost(x + (h - 0.5) * 0.4, y + 0.42, 0.3, 0.09, h);
  if (wallAt(x, y - 1)) edgeFrost(x + (h2 - 0.5) * 0.4, y - 0.42, 0.3, 0.09, h2);
  if (wallAt(x + 1, y)) edgeFrost(x + 0.42, y + (h3 - 0.5) * 0.4, 0.09, 0.3, h3);
  if (wallAt(x - 1, y)) edgeFrost(x - 0.42, y + (h - 0.5) * 0.4, 0.09, 0.3, h);
}
function vein(batch, cx, cz, angle, reach, color, width, lift) {
  const dx = Math.cos(angle) * reach, dz = Math.sin(angle) * reach;
  const px = -Math.sin(angle) * width, pz = Math.cos(angle) * width;
  addQuad(batch, [
    [cx - dx - px, lift, cz - dz - pz], [cx + dx - px, lift, cz + dz - pz],
    [cx + dx + px, lift, cz + dz + pz], [cx - dx + px, lift, cz - dz + pz],
  ], color);
}
