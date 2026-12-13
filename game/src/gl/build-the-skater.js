// The keeper, caught mid-glide. She leans into her direction of
// travel, one leg driving under her and the other trailing long
// behind, scarf streaming, lantern arm reached out ahead of her
// body. Nothing on her is a centred ring: head, hat, pompom,
// buttons and lantern all sit off-axis, so from the tilted camera
// she reads as a skating figure, never as a target. Crown stays
// below the 0.95 wall height; feet and blades stay on the ice.
import {
  addEllipsoid, addCapsule, addLathe, addRing, addGradientDisc,
} from './rounded-primitives.js';
import { addBox } from './box-batch.js';
import { PALETTE, shadeColor } from './lake-palette.js';

export const SKATER_HEIGHT = 0.94;

const FACING = {
  north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0],
};

export function buildSkater(batch, pos, facing, bobPhase) {
  const dir = FACING[facing] || FACING.east;
  const side = [-dir[1], dir[0]];
  const sway = Math.sin(bobPhase) * 0.02;
  const bob = Math.abs(Math.sin(bobPhase)) * 0.025;
  // Local frame: along = toward facing, across = her left hand,
  // up = height over the ice. Every part is placed in this frame.
  // Stamped long in her direction of travel and a little wide
  // across it, so the stride, scarf and lantern arm span the
  // corridor tile and she holds her own against the walls.
  const P = (along, across, up) => [
    pos.x + dir[0] * along * 1.5 + side[0] * across * 1.32,
    up + bob,
    pos.y + dir[1] * along * 1.5 + side[1] * across * 1.32,
  ];
  const limb = (a, b, r0, r1, color) =>
    addCapsule(batch, P(...a), P(...b), r0, r1, color, 8);
  const ball = (at, rx, ry, rz, color, seg = 10, rings = 7) => {
    const c = P(...at);
    addEllipsoid(batch, c[0], c[1], c[2], rx, ry, rz, color, seg, rings);
  };

  // Stage 1: grounding. A soft shadow pool trailed behind her
  // blades and the lantern's warm pool thrown ahead of her hand,
  // both off-centre so the ice itself shows her direction.
  const shadowAt = P(-0.08, 0.02, 0.012);
  addGradientDisc(batch, shadowAt[0], 0.012, shadowAt[2], 0.42, 0.34,
    [0.05, 0.22, 0.42], PALETTE.corridor, 5, 18);
  const glowAt = P(0.42, 0.3, 0.016);
  addGradientDisc(batch, glowAt[0], 0.016, glowAt[2], 0.3, 0.26,
    [1.0, 0.8, 0.42], PALETTE.corridor, 5, 18);

  // Stage 2: the stride. Front leg bent and driving, back leg
  // stretched long behind with the toe down; silver blades lie
  // flat on the ice pointing where she travels, snow spraying
  // off the trailing edge.
  const trouser = [0.08, 0.2, 0.34];
  limb([0.02, 0.1, 0.34], [0.2, 0.13, 0.18], 0.075, 0.06, trouser);
  limb([0.2, 0.13, 0.18], [0.16, 0.14, 0.05], 0.06, 0.045, trouser);
  limb([-0.02, -0.1, 0.34], [-0.3, -0.16, 0.2], 0.075, 0.058, trouser);
  limb([-0.3, -0.16, 0.2], [-0.52, -0.2, 0.06], 0.058, 0.042, trouser);
  limb([0.1, 0.14, 0.055], [0.26, 0.14, 0.045], 0.05, 0.04, PALETTE.boot);
  limb([-0.44, -0.2, 0.07], [-0.58, -0.21, 0.045], 0.048, 0.036, PALETTE.boot);
  limb([0.04, 0.14, 0.018], [0.34, 0.14, 0.018], 0.014, 0.014, PALETTE.blade);
  limb([-0.62, -0.21, 0.018], [-0.38, -0.2, 0.018], 0.014, 0.014, PALETTE.blade);
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    ball([-0.6 - t * 0.22, -0.2 + (t - 0.5) * 0.12, 0.05 + t * 0.13],
      0.03 - t * 0.014, 0.026 - t * 0.01, 0.03 - t * 0.014,
      [0.95, 0.98, 1.0], 7, 5);
  }

  // Stage 3: the coat bell, leaned forward over her hips, dark
  // at the hem and lit at the shoulders. A cream fur opening
  // runs down her front in a V with a column of gold buttons
  // beside it, so the front of the coat can be told from the
  // back in one glance; the belt buckle sits on that same line.
  const hip = P(0.02, sway, 0);
  addLathe(batch, hip[0], hip[2], dir, side, [
    [0.001, 0.3 + bob, PALETTE.coatDark],
    [0.34, 0.3 + bob, PALETTE.coatDark],
    [0.31, 0.42 + bob, PALETTE.coat],
    [0.24, 0.56 + bob, PALETTE.coat],
    [0.2, 0.68 + bob, PALETTE.coatLight],
    [0.1, 0.76 + bob, PALETTE.coatLight],
    [0.001, 0.78 + bob, PALETTE.coatLight],
  ], 1.48, 1.18, 16);
  limb([0.2, 0.09, 0.34], [0.15, 0.03, 0.66], 0.032, 0.026, PALETTE.furTrim);
  limb([0.2, -0.09, 0.34], [0.15, -0.03, 0.66], 0.032, 0.026, PALETTE.furTrim);
  for (let i = 0; i < 3; i++) {
    ball([0.205 - i * 0.022, 0, 0.42 + i * 0.11], 0.026, 0.026, 0.026,
      [0.98, 0.78, 0.3], 8, 6);
  }
  const waist = P(0.02, sway, 0.5);
  addRing(batch, waist[0], waist[1], waist[2], dir, side, 0.225, 0.028,
    PALETTE.belt, 1.12, 0.88, 16, 6);
  ball([0.24, 0, 0.5], 0.045, 0.04, 0.045, [0.98, 0.78, 0.3], 8, 6);
  // Shell pouch swinging at her back hip, medallion at her chest.
  ball([-0.16, -0.2, 0.44], 0.085, 0.1, 0.085, PALETTE.shell, 9, 7);
  ball([0.17, 0.02, 0.7], 0.04, 0.045, 0.04, [1.0, 0.85, 0.3], 9, 7);

  // Stage 4: arms that disagree. Her left arm reaches forward
  // and out, holding the lantern clear of her body where its
  // light leads her; her right arm sweeps back for balance.
  // Cream cuffs, red mittens, and the lantern itself: dark
  // frame, amber heart, handle over the top.
  limb([0.06, 0.17, 0.68], [0.3, 0.3, 0.56], 0.062, 0.05, PALETTE.coat);
  limb([0.3, 0.3, 0.56], [0.46, 0.34, 0.5], 0.05, 0.042, PALETTE.coatLight);
  ball([0.42, 0.335, 0.515], 0.055, 0.055, 0.055, PALETTE.furTrim, 8, 6);
  ball([0.5, 0.35, 0.49], 0.052, 0.052, 0.052, PALETTE.scarf, 9, 7);
  limb([0.02, -0.17, 0.68], [-0.24, -0.3, 0.6], 0.062, 0.05, PALETTE.coat);
  limb([-0.24, -0.3, 0.6], [-0.42, -0.34, 0.68], 0.05, 0.042, PALETTE.coatDark);
  ball([-0.38, -0.335, 0.665], 0.055, 0.055, 0.055, PALETTE.furTrim, 8, 6);
  ball([-0.47, -0.35, 0.7], 0.052, 0.052, 0.052, PALETTE.scarf, 9, 7);
  const lamp = P(0.56, 0.36, 0.42);
  addBox(batch, lamp[0], lamp[1] + 0.09, lamp[2], 0.11, 0.03, 0.11,
    [0.16, 0.12, 0.08]);
  addBox(batch, lamp[0], lamp[1] - 0.09, lamp[2], 0.12, 0.03, 0.12,
    [0.16, 0.12, 0.08]);
  ball([0.56, 0.36, 0.42], 0.062, 0.085, 0.062, PALETTE.lantern, 10, 8);
  ball([0.56, 0.36, 0.42], 0.034, 0.05, 0.034, [1.0, 0.92, 0.62], 9, 7);
  limb([0.5, 0.35, 0.5], [0.56, 0.36, 0.56], 0.016, 0.016, [0.16, 0.12, 0.08]);
  for (const sx of [-0.05, 0.05]) {
    for (const sz of [-0.05, 0.05]) {
      addBox(batch, lamp[0] + sx, lamp[1], lamp[2] + sz, 0.018, 0.17, 0.018,
        [0.16, 0.12, 0.08]);
    }
  }

  // Stage 5: head and hat, pushed forward of her shoulders.
  // Skin face with cheek and eye on the camera side, hair
  // swept back into a bun, navy dome tilted, cream brim, and
  // the red pompom knocked off-centre toward her back.
  ball([0.1, 0.01, 0.82], 0.135, 0.14, 0.13, PALETTE.skin, 12, 9);
  ball([-0.01, -0.01, 0.8], 0.105, 0.1, 0.105, PALETTE.hair, 12, 9);
  ball([-0.13, -0.03, 0.84], 0.058, 0.058, 0.058, PALETTE.hair, 9, 7);
  ball([0.17, 0.07, 0.79], 0.045, 0.04, 0.045, PALETTE.cheek, 8, 6);
  ball([0.185, 0.075, 0.845], 0.018, 0.022, 0.018, [0.08, 0.06, 0.05], 7, 5);
  ball([0.215, 0.01, 0.805], 0.028, 0.026, 0.028, PALETTE.skin, 8, 6);
  const crown = P(0.05, 0, 0);
  addLathe(batch, crown[0], crown[2], dir, side, [
    [0.15, 0.84 + bob, PALETTE.hat],
    [0.14, 0.878 + bob, shadeColor(PALETTE.hat, 1.25)],
    [0.095, 0.905 + bob, shadeColor(PALETTE.hat, 1.45)],
    [0.001, 0.915 + bob, shadeColor(PALETTE.hat, 1.6)],
  ], 1.05, 0.95, 14);
  const brim = P(0.06, 0, 0.845);
  addRing(batch, brim[0], brim[1], brim[2], dir, side, 0.142, 0.034,
    PALETTE.furTrim, 1.05, 0.95, 14, 6);
  ball([-0.03, -0.05, 0.9], 0.046, 0.046, 0.046, PALETTE.scarf, 9, 7);

  // Stage 6: the scarf. A thin wrap at her throat, then the
  // tail streaming long behind her in the wind of her own
  // speed, striped cream near the end and fringed, waving
  // with her stride so the still frame still moves.
  const throat = P(0.08, 0, 0.735);
  addRing(batch, throat[0], throat[1], throat[2], dir, side, 0.105, 0.04,
    PALETTE.scarf, 1.05, 0.9, 14, 6);
  const wave = Math.sin(bobPhase * 1.4) * 0.05;
  limb([-0.02, -0.05, 0.72], [-0.34, -0.12, 0.78 + wave], 0.068, 0.058,
    PALETTE.scarf);
  limb([-0.34, -0.12, 0.78 + wave], [-0.62, -0.1, 0.72 - wave], 0.058, 0.048,
    PALETTE.scarfDark);
  limb([-0.04, -0.1, 0.68], [-0.36, -0.2, 0.7 + wave], 0.05, 0.042,
    PALETTE.scarfDark);
  limb([-0.36, -0.2, 0.7 + wave], [-0.6, -0.24, 0.64 - wave], 0.042, 0.034,
    PALETTE.scarf);
  limb([-0.55, -0.105, 0.735 - wave * 0.6], [-0.66, -0.1, 0.715 - wave],
    0.043, 0.04, PALETTE.furTrim);
  for (let i = -1; i <= 1; i++) {
    limb([-0.66, -0.1 + i * 0.035, 0.715 - wave],
      [-0.76, -0.1 + i * 0.05, 0.68 - wave], 0.013, 0.009, PALETTE.scarf);
  }
}
