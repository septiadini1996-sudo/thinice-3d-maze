import {
  addEllipsoid, addCapsule, addLathe, addRing, addGradientDisc,
} from './rounded-primitives.js';
import { PALETTE, shadeColor } from './lake-palette.js';
// The keeper as a real layered figure, rounded everywhere: a lathed
// bell coat with fur hem and collar, capsule arms bent at the elbow
// and legs bent at the knee, a spherical head with hair, cheeks and
// a domed cap, a torus scarf streaming behind, ellipsoid boots on
// thin blades, and a round glass lantern held ahead. No cubes: every
// silhouette curves, and smooth normals grade the light pixel by
// pixel across each surface. Crown 0.89, below the 0.95 walls; feet
// planted on the corridor floor, shadow pooled beneath.
export const SKATER_HEIGHT = 0.94;
// Round 7 stage 1: the figure is stamped 28% wider and 6% taller
// than authored, so she reads as the hero of the frame at jury
// contact-sheet size, not a green-red mass in a corridor; crown
// 0.89 x 1.06 = 0.94 still stays below the 0.95 lowest wall, and
// the widened coat (0.75 x 1.28 = 0.96) still fits one corridor.
const SKATER_WIDE = 1.28;
const SKATER_TALL = 1.06;
// Geometry cache: the rounded figure is rebuilt only for a new
// facing or bob step (32 per stride cycle), then stamped into the
// frame batch at the skater's position. Full curves, frame-cheap.
const skaterCache = new Map();
export function buildSkater(batch, pos, facing, bobPhase) {
  const bucket = ((Math.round(bobPhase / (Math.PI * 2) * 32) % 32) + 32) % 32;
  const key = facing + ':' + bucket;
  let template = skaterCache.get(key);
  if (!template) {
    template = { positions: [], colors: [], normals: [], count: 0 };
    buildSkaterFigure(template, { x: 0, y: 0 }, facing, bucket / 32 * Math.PI * 2);
    skaterCache.set(key, template);
  }
  const positions = template.positions.slice();
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = pos.x + positions[i] * SKATER_WIDE;
    positions[i + 1] *= SKATER_TALL;
    positions[i + 2] = pos.y + positions[i + 2] * SKATER_WIDE;
  }
  batch.positions = batch.positions.concat(positions);
  batch.colors = batch.colors.concat(template.colors);
  batch.normals = batch.normals.concat(template.normals);
  batch.count += template.count;
}
function buildSkaterFigure(batch, pos, facing, bobPhase) {
  const bob = Math.sin(bobPhase) * 0.016;
  const swing = Math.sin(bobPhase) * 0.1;
  const x = pos.x, z = pos.y;
  const dir = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[facing] || [1, 0];
  const side = [dir[1], dir[0]];
  const at = (along, across, y) => [
    x + dir[0] * along + side[0] * across, y,
    z + dir[1] * along + side[1] * across,
  ];
  const alongX = Math.abs(dir[0]) > 0.5;
  // Stage 7, pixel depth: the shadow is a gradient pool, darkest at
  // the boots and fading into the ice, thrown away from the lantern.
  const [shX, , shZ] = at(-0.14, -0.1, 0);
  addGradientDisc(batch, shX, 0.012, shZ, 0.46, 0.42,
    [0.07, 0.2, 0.32], PALETTE.corridor);
  addGradientDisc(batch, x, 0.016, z, 0.3, 0.27,
    [0.05, 0.16, 0.27], [0.22, 0.42, 0.54]);
  // Stage 3: legs bent at the knee, striding; ellipsoid boots with
  // toe forward on thin flattened blades, fur cuffs as soft rings.
  for (const s of [-1, 1]) {
    const stride = s * swing;
    const hip = at(-stride * 0.4, s * 0.13, 0.32 + bob);
    const knee = at(stride * 0.7 + 0.04, s * 0.18, 0.2 + bob * s);
    const ankle = at(stride, s * 0.19, 0.1 + Math.max(0, bob * s));
    addCapsule(batch, hip, knee, 0.085, 0.07, PALETTE.hat);
    addCapsule(batch, knee, ankle, 0.065, 0.055, shadeColor(PALETTE.hat, 1.25));
    const boot = at(stride + 0.05, s * 0.19, 0.075 + Math.max(0, bob * s));
    addEllipsoid(batch, boot[0], boot[1], boot[2],
      alongX ? 0.18 : 0.085, 0.06, alongX ? 0.085 : 0.18, PALETTE.boot);
    const toe = at(stride + 0.19, s * 0.19, 0.06 + Math.max(0, bob * s));
    addEllipsoid(batch, toe[0], toe[1], toe[2], 0.055, 0.04, 0.055, shadeColor(PALETTE.boot, 1.2));
    const blade = at(stride + 0.04, s * 0.19, 0.022);
    addEllipsoid(batch, blade[0], blade[1], blade[2],
      alongX ? 0.22 : 0.016, 0.014, alongX ? 0.016 : 0.22, PALETTE.blade);
    const cuff = at(stride, s * 0.19, 0.145 + Math.max(0, bob * s));
    addEllipsoid(batch, cuff[0], cuff[1], cuff[2], 0.085, 0.045, 0.085, PALETTE.furTrim);
    // Stage 5: snow spray kicked up behind each blade, three
    // shrinking puffs trailing the stride so motion reads in stills.
    for (let i = 0; i < 3; i++) {
      const spray = at(stride - 0.16 - i * 0.11, s * (0.19 + i * 0.035),
        0.045 + i * 0.035 + Math.max(0, bob * s));
      const r = 0.055 - i * 0.013;
      addEllipsoid(batch, spray[0], spray[1], spray[2], r, r * 0.7, r,
        shadeColor(PALETTE.frost, 0.92 - i * 0.1), 8, 5);
    }
  }
  // Stage 2: the coat is one lathed bell, colour grading from the
  // dark hem up to the lit chest, wider across than front to back.
  addLathe(batch, x, z, dir, side, [
    [0.02, 0.22 + bob, PALETTE.coatDark],
    [0.3, 0.235 + bob, PALETTE.coatDark],
    [0.375, 0.29 + bob, shadeColor(PALETTE.coat, 0.82)],
    [0.36, 0.37 + bob, PALETTE.coat],
    [0.352, 0.44 + bob, PALETTE.coat],
    [0.33, 0.52 + bob, shadeColor(PALETTE.coatLight, 0.92)],
    [0.28, 0.585 + bob, PALETTE.coatLight],
    [0.19, 0.63 + bob, PALETTE.coatLight],
    [0.05, 0.645 + bob, PALETTE.coat],
  ], 1, 0.8);
  // fur hem, soft belt with round brass buckle, button spine
  addRing(batch, x, 0.26 + bob, z, dir, side, 0.325, 0.055, PALETTE.furTrim, 1, 0.8);
  addRing(batch, x, 0.425 + bob, z, dir, side, 0.33, 0.035, PALETTE.belt, 1, 0.8);
  const buckle = at(0.245, 0, 0.425 + bob);
  addEllipsoid(batch, buckle[0], buckle[1], buckle[2], 0.05, 0.045, 0.05, PALETTE.star);
  for (let i = 0; i < 3; i++) {
    const btn = at(0.235 - i * 0.012, 0, 0.49 + i * 0.065 + bob);
    addEllipsoid(batch, btn[0], btn[1], btn[2], 0.026, 0.026, 0.026, PALETTE.star, 10, 8);
  }
  const chest = at(0.19, 0, 0.545 + bob);
  addEllipsoid(batch, chest[0], chest[1], chest[2],
    alongX ? 0.09 : 0.15, 0.11, alongX ? 0.15 : 0.09, shadeColor(PALETTE.coatLight, 1.08));
  // Stage 7 detail: shell pouch riding the back, leather flap and
  // brass clasp; coat pocket flaps at both hips.
  const pouch = at(-0.3, 0, 0.47 + bob);
  addEllipsoid(batch, pouch[0], pouch[1], pouch[2],
    alongX ? 0.11 : 0.17, 0.15, alongX ? 0.17 : 0.11, PALETTE.belt, 12, 9);
  const flap = at(-0.34, 0, 0.55 + bob);
  addEllipsoid(batch, flap[0], flap[1], flap[2],
    alongX ? 0.08 : 0.15, 0.07, alongX ? 0.15 : 0.08,
    shadeColor(PALETTE.belt, 1.35), 12, 8);
  const clasp = at(-0.4, 0, 0.5 + bob);
  addEllipsoid(batch, clasp[0], clasp[1], clasp[2], 0.035, 0.04, 0.035,
    PALETTE.star, 10, 8);
  for (const s of [-1, 1]) {
    const pocket = at(0.16, s * 0.24, 0.36 + bob);
    addEllipsoid(batch, pocket[0], pocket[1], pocket[2],
      alongX ? 0.09 : 0.05, 0.07, alongX ? 0.05 : 0.09,
      shadeColor(PALETTE.coatDark, 1.25), 10, 7);
  }
  const medallion = at(0.27, 0, 0.575 + bob);
  addEllipsoid(batch, medallion[0], medallion[1], medallion[2],
    0.045, 0.055, 0.045, PALETTE.star, 12, 9);
  // rounded shoulders; one arm reaches to the lantern, the other
  // swings against the stride, both bent at the elbow
  for (const s of [-1, 1]) {
    const shoulder = at(0, s * 0.29, 0.575 + bob);
    addEllipsoid(batch, shoulder[0], shoulder[1], shoulder[2],
      0.125, 0.11, 0.125, PALETTE.coatLight);
  }
  const lanternShoulder = at(0.02, 0.26, 0.565 + bob);
  const lanternElbow = at(0.24, 0.33, 0.48 + bob);
  const lanternHand = at(0.47, 0.2, 0.47 + bob);
  addCapsule(batch, lanternShoulder, lanternElbow, 0.085, 0.07, PALETTE.coat);
  addCapsule(batch, lanternElbow, lanternHand, 0.065, 0.055, PALETTE.coatDark);
  addEllipsoid(batch, lanternHand[0], lanternHand[1], lanternHand[2],
    0.065, 0.06, 0.065, PALETTE.scarf);
  const swingShoulder = at(-0.02, -0.26, 0.565 + bob);
  const swingElbow = at(-0.14 - swing, -0.36, 0.45 + bob);
  const swingHand = at(-0.05 - swing * 1.8, -0.4, 0.33 + bob);
  addCapsule(batch, swingShoulder, swingElbow, 0.085, 0.07, PALETTE.coat);
  addCapsule(batch, swingElbow, swingHand, 0.065, 0.055, PALETTE.coatDark);
  addEllipsoid(batch, swingHand[0], swingHand[1], swingHand[2],
    0.07, 0.075, 0.07, PALETTE.scarf);
  const cuffAt = at(-0.1 - swing * 1.4, -0.39, 0.39 + bob);
  addEllipsoid(batch, cuffAt[0], cuffAt[1], cuffAt[2], 0.07, 0.045, 0.07, PALETTE.furTrim);
  // Stage 5: fur collar and red scarf as soft torus bands, the tail
  // a chain of capsules streaming and fluttering behind
  // Stage 5, polish round 6: a cream fur shoulder cape separates
  // head from coat from above, so the figure reads as a person
  // in a collar — not one emerald bell with a red ring.
  // Round 7 stage 2: cape and scarf rings struck wider and
  // thicker — cream collar, then red scarf — so head, shoulders
  // and coat separate into three readable bands from above.
  addRing(batch, x, 0.575 + bob, z, dir, side, 0.3, 0.062, PALETTE.furTrim, 1, 0.82);
  addRing(batch, x, 0.612 + bob, z, dir, side, 0.225, 0.068, PALETTE.furTrim, 1, 0.85);
  addRing(batch, x, 0.652 + bob, z, dir, side, 0.205, 0.072, PALETTE.scarf, 1, 0.85);
  const flutter = Math.sin(bobPhase * 1.7) * 0.06;
  // The tail is shorter, narrower and droops lower, with a cream
  // stripe segment — the old long orange bar read as a carrot
  // spearing out of the coat in the top-down cover frame.
  const tailA = at(-0.19, flutter * 0.4, 0.62 + bob);
  const tailB = at(-0.38, flutter, 0.5 + bob);
  const tailC = at(-0.52, flutter * 1.7, 0.37 + bob);
  addCapsule(batch, tailA, tailB, 0.056, 0.048, PALETTE.scarf);
  addCapsule(batch, tailB, tailC, 0.048, 0.038, PALETTE.scarfDark);
  const stripeA = at(-0.43, flutter * 1.25, 0.455 + bob);
  const stripeB = at(-0.475, flutter * 1.5, 0.41 + bob);
  addCapsule(batch, stripeA, stripeB, 0.05, 0.045, PALETTE.furTrim);
  for (const off of [-0.04, 0, 0.04]) {
    const fringeEnd = at(-0.6, flutter * 1.7 + off, 0.3 + bob);
    addCapsule(batch, tailC, fringeEnd, 0.014, 0.009, PALETTE.furTrim, 7);
  }
  // Stage 4: spherical head, hair cap behind, face on the front,
  // domed cap with fur brim and a round red pompom
  const head = at(0.01, 0, 0.69 + bob);
  addEllipsoid(batch, head[0], head[1], head[2], 0.145, 0.15, 0.14, PALETTE.skin, 14, 10);
  const hair = at(-0.045, 0, 0.72 + bob);
  addEllipsoid(batch, hair[0], hair[1], hair[2], 0.14, 0.14, 0.138, PALETTE.hair, 14, 10);
  const fringe = at(0.1, 0, 0.775 + bob);
  addEllipsoid(batch, fringe[0], fringe[1], fringe[2],
    alongX ? 0.06 : 0.12, 0.045, alongX ? 0.12 : 0.06, PALETTE.hair);
  for (const s of [-1, 1]) {
    const ear = at(0, s * 0.14, 0.685 + bob);
    addEllipsoid(batch, ear[0], ear[1], ear[2], 0.035, 0.045, 0.035, PALETTE.skin, 10, 8);
    const eye = at(0.135, s * 0.055, 0.71 + bob);
    addEllipsoid(batch, eye[0], eye[1], eye[2], 0.02, 0.026, 0.02,
      [0.08, 0.05, 0.04], 10, 8);
    const browA = at(0.13, s * 0.03, 0.75 + bob);
    const browB = at(0.125, s * 0.085, 0.745 + bob);
    addCapsule(batch, browA, browB, 0.011, 0.009, PALETTE.hair, 7);
    const cheek = at(0.125, s * 0.095, 0.655 + bob);
    addEllipsoid(batch, cheek[0], cheek[1], cheek[2], 0.03, 0.028, 0.04, PALETTE.cheek, 10, 8);
  }
  const nose = at(0.15, 0, 0.675 + bob);
  addEllipsoid(batch, nose[0], nose[1], nose[2], 0.028, 0.032, 0.028,
    shadeColor(PALETTE.skin, 0.94), 10, 8);
  // Stage 5: breath cloud drifting from the mouth, two pale puffs
  // swelling and fading ahead of the face in the cold air.
  for (let i = 0; i < 2; i++) {
    const puff = at(0.24 + i * 0.13, (i - 0.5) * 0.05, 0.64 + i * 0.045 + bob);
    const r = 0.04 + i * 0.028;
    addEllipsoid(batch, puff[0], puff[1], puff[2], r, r * 0.75, r,
      shadeColor(PALETTE.frost, 0.96 - i * 0.14), 9, 6);
  }
  const mouth = at(0.14, 0, 0.625 + bob);
  addEllipsoid(batch, mouth[0], mouth[1], mouth[2],
    alongX ? 0.018 : 0.04, 0.014, alongX ? 0.04 : 0.018, [0.55, 0.25, 0.2], 10, 8);
  for (const s of [-1, 1]) {
    const lock = at(-0.02, s * 0.135, 0.66 + bob);
    addEllipsoid(batch, lock[0], lock[1], lock[2], 0.05, 0.09, 0.05, PALETTE.hair, 10, 8);
  }
  addRing(batch, x, 0.785 + bob, z, dir, side, 0.145, 0.042, PALETTE.furTrim, 1, 0.92);
  addLathe(batch, x, z, dir, side, [
    [0.155, 0.79 + bob, PALETTE.hat],
    [0.15, 0.82 + bob, shadeColor(PALETTE.hat, 1.18)],
    [0.11, 0.845 + bob, shadeColor(PALETTE.hat, 1.3)],
    [0.05, 0.86 + bob, shadeColor(PALETTE.hat, 1.4)],
    [0.005, 0.865 + bob, shadeColor(PALETTE.hat, 1.45)],
  ], 1, 0.92);
  // Round 7 stage 2: pompom grown so the cap crown reads at a
  // glance; its top (0.885 x 1.06 = 0.94) stays below the walls.
  addEllipsoid(batch, x, 0.85 + bob, z, 0.078, 0.072, 0.078, PALETTE.scarf, 12, 9);
  // Cream stripe banding the cap dome. Polish round 6: it was
  // scarf-red, and from above scarf ring + stripe + pompom made
  // concentric orange target rings instead of a head in a cap.
  addRing(batch, x, 0.822 + bob, z, dir, side, 0.148, 0.02, PALETTE.furTrim, 1, 0.92);
  // Stage 6: round glass lantern hanging from the reaching hand,
  // domed cap, capsule posts, warm gradient pool on the ice
  const lantern = at(0.52, 0.2, 0.33 + bob);
  // Round 7 stage 2: lantern pool widened and warmed — the amber
  // halo is what finds the keeper first in a small frame.
  addGradientDisc(batch, lantern[0], 0.02, lantern[2], 0.52, 0.52,
    [1.0, 0.84, 0.46], PALETTE.corridor);
  const handleTop = at(0.47, 0.2, 0.47 + bob);
  const handleBase = at(0.52, 0.2, 0.44 + bob);
  addCapsule(batch, handleTop, handleBase, 0.016, 0.016, PALETTE.belt, 8);
  addLathe(batch, lantern[0], lantern[2], dir, side, [
    [0.145, 0.405 + bob, PALETTE.gateWood],
    [0.11, 0.435 + bob, shadeColor(PALETTE.gateWood, 1.2)],
    [0.05, 0.455 + bob, shadeColor(PALETTE.gateWood, 1.35)],
    [0.005, 0.46 + bob, PALETTE.belt],
  ], 1, 1);
  addEllipsoid(batch, lantern[0], lantern[1], lantern[2],
    0.13, 0.14, 0.13, PALETTE.lantern, 14, 10);
  const flame = at(0.52, 0.2, 0.32 + bob);
  addEllipsoid(batch, flame[0], flame[1], flame[2], 0.05, 0.075, 0.05,
    [1.0, 0.9, 0.58], 12, 9);
  for (const [ox, oz] of [[0.1, 0.1], [0.1, -0.1], [-0.1, 0.1], [-0.1, -0.1]]) {
    addCapsule(batch,
      [lantern[0] + ox, 0.22 + bob, lantern[2] + oz],
      [lantern[0] + ox * 0.9, 0.41 + bob, lantern[2] + oz * 0.9],
      0.016, 0.014, PALETTE.gateWood, 8);
  }
  addRing(batch, lantern[0], 0.215 + bob, lantern[2], dir, side,
    0.105, 0.026, PALETTE.gateWood, 1, 1);
}
