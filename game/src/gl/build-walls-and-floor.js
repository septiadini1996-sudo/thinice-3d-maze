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
  // Stage 3: tone is hashed over 2x2 patches, not per tile, so
  // colour drifts across the wall field in broad weather fronts
  // instead of checkerboarding block by block.
  const patch = hash2(Math.floor(x / 2), Math.floor(y / 2), 21);
  const patch2 = hash2(Math.floor((x + 1) / 3), Math.floor(y / 2), 22);
  addBox(batch, x, topY / 2, y, 1.0, topY, 1.0,
    shadeColor(mixColor(PALETTE.wallDeep, PALETTE.wallTop,
      0.2 + patch * 0.55 + h * 0.18), 0.9 + patch2 * 0.16 + h2 * 0.05));
  // Tower capstone: the tallest blocks carry a smaller raised cap.
  if (h3 > 0.86) {
    addBox(batch, x + (h - 0.5) * 0.16, topY + 0.045, y + (h2 - 0.5) * 0.16,
      0.52, 0.09, 0.52, shadeColor(PALETTE.wallBand, 0.95 + h * 0.2));
    addEllipsoid(batch, x + (h - 0.5) * 0.16, topY + 0.1, y + (h2 - 0.5) * 0.16,
      0.14, 0.03, 0.12, shadeColor(PALETTE.wallSnow, 0.62), 8, 5);
  }
  // Stage 3: strata ledges only on corridor-facing sides, as thin
  // side shelves — a ledge ring around every block drew the grid.
  const ledgeA = shadeColor(PALETTE.wallBand, 0.8 + h * 0.25);
  const ledgeB = shadeColor(PALETTE.wallDeep, 1.15 + h2 * 0.3);
  if (!wallAt(x, y + 1)) {
    addBox(batch, x, 0.30, y + 0.505, 1.0, 0.07, 0.05, ledgeA);
    addBox(batch, x, 0.63, y + 0.5, 1.0, 0.06, 0.04, ledgeB);
  }
  if (!wallAt(x, y - 1)) {
    addBox(batch, x, 0.30, y - 0.505, 1.0, 0.07, 0.05, shadeColor(ledgeA, 0.8));
    addBox(batch, x, 0.63, y - 0.5, 1.0, 0.06, 0.04, shadeColor(ledgeB, 0.8));
  }
  if (!wallAt(x + 1, y)) {
    addBox(batch, x + 0.505, 0.30, y, 0.05, 0.07, 1.0, shadeColor(ledgeA, 0.92));
    addBox(batch, x + 0.5, 0.63, y, 0.04, 0.06, 1.0, shadeColor(ledgeB, 0.92));
  }
  if (!wallAt(x - 1, y)) {
    addBox(batch, x - 0.505, 0.30, y, 0.05, 0.07, 1.0, shadeColor(ledgeA, 0.72));
    addBox(batch, x - 0.5, 0.63, y, 0.04, 0.06, 1.0, shadeColor(ledgeB, 0.72));
  }
  // Stage 2: the sunken top panel is irregular now — half the
  // walls carry none, the rest vary widely in size and offset, so
  // no two neighbouring tops repeat the same square. Polish round
  // 6 shrinks it further: at contact-sheet size the old panel was
  // the loudest grid stamp left on the wall field.
  if (h2 > 0.52) {
    addBox(batch, x + (h - 0.5) * 0.3, topY + 0.012, y + (h3 - 0.5) * 0.3,
      0.4 + h3 * 0.3, 0.035, 0.36 + h * 0.34,
      shadeColor(mixColor(PALETTE.wallTop, PALETTE.wallBand, h3), 0.88 + h * 0.22));
  }
  // Stage 1: frost rim only where the wall meets a corridor (or a
  // much lower neighbour). Interior seams between wall blocks get
  // no rim at all, so wall runs merge into one ice mass and only
  // the corridor edge is outlined — the grid rhythm is gone.
  const rimLit = shadeColor(PALETTE.frost, 0.78 + h2 * 0.16);
  const rimDim = shadeColor(PALETTE.frost, 0.42 + h2 * 0.12);
  if (!wallAt(x, y - 1)) addBox(batch, x, topY + 0.02, y - 0.465, 1.0, 0.05, 0.07, rimDim);
  if (!wallAt(x, y + 1)) addBox(batch, x, topY + 0.02, y + 0.465, 1.0, 0.05, 0.07, rimLit);
  if (!wallAt(x - 1, y)) addBox(batch, x - 0.465, topY + 0.02, y, 0.07, 0.05, 0.86, rimDim);
  if (!wallAt(x + 1, y)) addBox(batch, x + 0.465, topY + 0.02, y, 0.07, 0.05, 0.86, rimLit);
  // Inner panel step on only some walls, strongly offset, so the
  // eye cannot lock onto a repeating square-in-square pattern.
  if (h > 0.62) {
    addBox(batch, x + (h - 0.5) * 0.38, topY + 0.03, y + (h2 - 0.5) * 0.38,
      0.26 + h3 * 0.26, 0.022, 0.24 + h * 0.3,
      shadeColor(mixColor(PALETTE.wallBand, PALETTE.wallTop, h), 0.9 + h2 * 0.2));
  }
  // Stage 3: snow as a clustered drift — three shrinking, offset
  // mounds — never one flat grey rectangle.
  const dx = (h - 0.5) * 0.44, dz = (h2 - 0.5) * 0.44;
  // Rounded snow mounds, smooth normals grading pixel by pixel —
  // no grey slab survives on a wall top.
  const drift = (ox, oz, rx, rz, lift, shade) => addEllipsoid(
    batch, x + ox, topY + lift, y + oz, rx, 0.022, rz,
    // Stage 2, visual maximum: drifts are blue-shadowed snow, not
    // white ovals — tinted toward the wall so they sit in the
    // glacier instead of stamping a pale egg on every block.
    shadeColor(mixColor(PALETTE.wallBand, PALETTE.wallSnow, 0.45), shade), 8, 5);
  // Sparser, smaller, lower: half the walls stay bare glacier.
  // The main drift is elongated and pushed toward a tile edge so
  // it spills across the seam, stitching wall runs together.
  if (h3 > 0.68) drift(dx * 1.5, dz * 0.7, 0.09 + h * 0.05, 0.04 + h2 * 0.03, 0.016, 0.58 + h2 * 0.08);
  if (h3 > 0.82) drift(dx * 0.55 + (h3 - 0.5) * 0.2, dz * 0.55,
    0.05 + h2 * 0.03, 0.04 + h * 0.03, 0.028, 0.74 + h * 0.05);
  if (h3 > 0.9) drift(-dx * 1.25, -dz * 1.15, 0.055, 0.045, 0.014, 0.64);
  // one frost corner softening, hash-chosen, dim and small
  const cx = h > 0.5 ? 0.4 : -0.4, cz = h2 > 0.5 ? 0.4 : -0.4;
  if (h > 0.75) addEllipsoid(batch, x + cx, topY + 0.014, y + cz, 0.05, 0.02, 0.05,
    shadeColor(PALETTE.frost, 0.52 + h3 * 0.1), 7, 4);
  // Stage 2, polish round 6: a wind-scoured streak combed across
  // the wall top and over its east seam, long and low, so snow
  // reads as weather crossing the whole field — never one pale
  // oval stamped inside each block.
  if (h2 > 0.42) {
    addEllipsoid(batch, x + 0.18 + (h - 0.5) * 0.2, topY + 0.018,
      y + (h3 - 0.5) * 0.5, 0.42 + h * 0.16, 0.014, 0.04 + h2 * 0.02,
      shadeColor(mixColor(PALETTE.wallBand, PALETTE.wallSnow, 0.3),
        0.52 + h2 * 0.08), 9, 4);
  }
  // Stage 3, visual maximum: a deep crevasse slash across some
  // wall tops — a dark blue wound with a lit lip — so the wall
  // field has depth and danger, not just decorated slabs.
  if (h2 > 0.5) {
    const ca = h3 * Math.PI, cr = 0.3 + h * 0.14;
    const cdx = Math.cos(ca) * cr, cdz = Math.sin(ca) * cr;
    const cpx = -Math.sin(ca), cpz = Math.cos(ca);
    const slash = (w, lift, color) => addQuad(batch, [
      [x - cdx - cpx * w, topY + lift, y - cdz - cpz * w],
      [x + cdx - cpx * w, topY + lift, y + cdz - cpz * w],
      [x + cdx + cpx * w, topY + lift, y + cdz + cpz * w],
      [x - cdx + cpx * w, topY + lift, y - cdz + cpz * w],
    ], color);
    slash(0.045, 0.036, shadeColor(PALETTE.frost, 0.62));
    slash(0.026, 0.04, shadeColor(PALETTE.wallDeep, 0.55));
  }
  // diagonal frost inlay on only half the tops, hash-angled
  const ia = h * Math.PI, ir = h2 > 0.5 ? 0.34 : 0;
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
      [0.3, 0.5, 0.68], PALETTE.corridor, 4, 12);
    // Stage 1, polish round 6: banks sit lower, smaller and
    // blue-shadowed — the old bright mounds read as white eggs
    // lined along every corridor edge at contact-sheet size.
    addEllipsoid(batch, bx, 0.025, bz, rx * 0.82, 0.052, rz * 0.85,
      shadeColor(mixColor(PALETTE.wallBand, PALETTE.wallSnow, 0.55),
        0.78 + seed * 0.1), 9, 5);
    addEllipsoid(batch, bx + (seed - 0.5) * 0.3, 0.05, bz + (h - 0.5) * 0.08,
      rx * 0.34, 0.036, rz * 0.55, shadeColor(PALETTE.frost, 0.68), 8, 5);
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
  // Stage 7: no square heart tile — the corridor floor is one
  // sheet of lake ice, tone drifting by patch hash, with only
  // round sheen and gradient pools marking each step of the way.
  const floorPatch = hash2(Math.floor(x / 2), Math.floor(y / 2), 31);
  addBox(batch, x, -0.05, y, 1.0, 0.1, 1.0,
    shadeColor(mixColor(PALETTE.corridorAlt, PALETTE.corridor,
      floorPatch * 0.7 + h * 0.3), 0.95 + h2 * 0.09));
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
  const fx = x + (h > 0.5 ? 0.36 : -0.36), fz = y + (h2 > 0.5 ? 0.36 : -0.36);
  if (h3 > 0.55) {
    addEllipsoid(batch, fx, 0.01, fz, 0.1 + h3 * 0.04, 0.01, 0.08 + h * 0.04,
      shadeColor(PALETTE.frost, 0.62), 8, 4);
    addEllipsoid(batch, fx, 0.016, fz, 0.05, 0.008, 0.042,
      shadeColor(PALETTE.bubble, 0.72), 8, 4);
  }
  // Stage 1, polish round 6: the polished centre sheen is no
  // longer a bright disc on every tile — that stamped a white
  // egg in each corridor cell. Only some tiles catch the light,
  // smaller, flatter and tinted into the ice.
  if (h2 > 0.58) {
    addEllipsoid(batch, x + (h - 0.5) * 0.24, 0.008, y + (h3 - 0.5) * 0.24,
      0.12, 0.006, 0.09, shadeColor(PALETTE.corridorHeart, 0.84), 10, 4);
  }
  // Stage 3: deep-water heart under the sheen — a darker teal pool
  // at each tile centre so the corridor reads as ice over water,
  // and frost creeping in from every wall-adjacent edge.
  addGradientDisc(batch, x, 0.006, y, 0.32, 0.32,
    shadeColor(PALETTE.iceVeinDeep, 0.82), PALETTE.corridor, 5, 14);
  // Stage 3, polish round 6: the travelled route glows warm and
  // is drawn AFTER the deep heart — before, the teal pool painted
  // over the amber and the path vanished. Every tile the keeper
  // has skated carries a fading amber pool, so the eye follows
  // her path to the flag and sees the cracks eating it behind her.
  if (stage >= 0 && stage <= 1) {
    addGradientDisc(batch, x, 0.02, y, 0.46, 0.46,
      stage === 0 ? [1.0, 0.78, 0.4] : [0.94, 0.58, 0.26],
      PALETTE.corridor, 5, 16);
  }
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
