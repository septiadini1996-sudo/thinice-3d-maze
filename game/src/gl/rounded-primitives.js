// Rounded solids with smooth normals, so figures read as layered
// bodies instead of stacked cubes. Every primitive writes into the
// same batch as the boxes: positions, colours, normals, one draw.
// Pixel depth comes from the smooth normal field: the shader's moon
// diffuse, hemisphere fill and rim light grade across each curve,
// and concentric discs fade shadows and glow pools edge to edge.
const norm = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
function tri(batch, a, b, c, color) {
  for (const p of [a, b, c]) {
    batch.positions.push(p.pos[0], p.pos[1], p.pos[2]);
    const col = p.color || color;
    batch.colors.push(col[0], col[1], col[2]);
    batch.normals.push(p.normal[0], p.normal[1], p.normal[2]);
    batch.count++;
  }
}
function quad(batch, a, b, c, d, color) {
  tri(batch, a, b, c, color);
  tri(batch, a, c, d, color);
}
// Ellipsoid: a sphere scaled per axis. Head, mittens, boots, pompom,
// cheeks and buttons all come from here, never from a cube.
export function addEllipsoid(batch, cx, cy, cz, rx, ry, rz, color, seg = 10, rings = 7) {
  const point = (i, j) => {
    const phi = (j / rings) * Math.PI;
    const theta = (i / seg) * Math.PI * 2;
    const sp = Math.sin(phi);
    const local = [sp * Math.cos(theta), Math.cos(phi), sp * Math.sin(theta)];
    return {
      pos: [cx + local[0] * rx, cy + local[1] * ry, cz + local[2] * rz],
      normal: norm([local[0] / rx, local[1] / ry, local[2] / rz]),
    };
  };
  for (let j = 0; j < rings; j++) {
    for (let i = 0; i < seg; i++) {
      quad(batch, point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1), color);
    }
  }
}
// Tapered capsule between two joints: arms, legs, scarf tail and
// lantern posts bend at real elbows and knees instead of stepping.
export function addCapsule(batch, a, b, r0, r1, color, seg = 8) {
  const axis = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
  const helper = Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = norm([
    axis[1] * helper[2] - axis[2] * helper[1],
    axis[2] * helper[0] - axis[0] * helper[2],
    axis[0] * helper[1] - axis[1] * helper[0],
  ]);
  const v = [
    axis[1] * u[2] - axis[2] * u[1],
    axis[2] * u[0] - axis[0] * u[2],
    axis[0] * u[1] - axis[1] * u[0],
  ];
  const ring = (centre, radius, bulge) => {
    const pts = [];
    for (let i = 0; i <= seg; i++) {
      const t = (i / seg) * Math.PI * 2;
      const radial = [
        u[0] * Math.cos(t) + v[0] * Math.sin(t),
        u[1] * Math.cos(t) + v[1] * Math.sin(t),
        u[2] * Math.cos(t) + v[2] * Math.sin(t),
      ];
      pts.push({
        pos: [
          centre[0] + radial[0] * radius + axis[0] * bulge,
          centre[1] + radial[1] * radius + axis[1] * bulge,
          centre[2] + radial[2] * radius + axis[2] * bulge,
        ],
        normal: norm([
          radial[0] + axis[0] * (bulge / (radius || 1)),
          radial[1] + axis[1] * (bulge / (radius || 1)),
          radial[2] + axis[2] * (bulge / (radius || 1)),
        ]),
      });
    }
    return pts;
  };
  // hemisphere cap, tapered shaft, hemisphere cap: one smooth limb
  const steps = [
    { c: a, r: 0.001, bulge: -r0 },
    { c: a, r: r0 * 0.72, bulge: -r0 * 0.7 },
    { c: a, r: r0, bulge: 0 },
    { c: b, r: r1, bulge: 0 },
    { c: b, r: r1 * 0.72, bulge: r1 * 0.7 },
    { c: b, r: 0.001, bulge: r1 },
  ];
  const rings = steps.map((s) => ring(s.c, s.r, s.bulge));
  for (let j = 0; j < rings.length - 1; j++) {
    for (let i = 0; i < seg; i++) {
      quad(batch, rings[j][i], rings[j][i + 1], rings[j + 1][i + 1], rings[j + 1][i], color);
    }
  }
}
// Lathe: a profile of [radius, height, colour] revolved around the
// body, wider across the shoulders than front to back. The coat bell
// and the hat dome are lathes, so their silhouettes curve.
export function addLathe(batch, cx, cz, dir, side, profile, widthScale = 1, depthScale = 0.82, seg = 14) {
  const point = (i, j) => {
    const [radius, y, color] = profile[j];
    const t = (i / seg) * Math.PI * 2;
    const across = Math.cos(t) * radius * widthScale;
    const along = Math.sin(t) * radius * depthScale;
    const below = profile[Math.max(0, j - 1)];
    const above = profile[Math.min(profile.length - 1, j + 1)];
    const slope = (above[0] - below[0]) / Math.max(0.001, above[1] - below[1]);
    return {
      pos: [cx + dir[0] * along + side[0] * across, y, cz + dir[1] * along + side[1] * across],
      normal: norm([
        dir[0] * Math.sin(t) / depthScale + side[0] * Math.cos(t) / widthScale,
        -slope,
        dir[1] * Math.sin(t) / depthScale + side[1] * Math.cos(t) / widthScale,
      ]),
      color,
    };
  };
  for (let j = 0; j < profile.length - 1; j++) {
    for (let i = 0; i < seg; i++) {
      quad(batch, point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1), profile[j][2]);
    }
  }
}
// Flattened torus: scarf ring, fur collar, coat hem, belt and cuffs
// wrap the body as soft bands instead of square frames.
export function addRing(batch, cx, cy, cz, dir, side, radius, tube, color, widthScale = 1, depthScale = 0.85, seg = 14, tubeSeg = 6) {
  const point = (i, j) => {
    const t = (i / seg) * Math.PI * 2;
    const s = (j / tubeSeg) * Math.PI * 2;
    const ringR = radius + Math.cos(s) * tube;
    const across = Math.cos(t) * ringR * widthScale;
    const along = Math.sin(t) * ringR * depthScale;
    return {
      pos: [cx + dir[0] * along + side[0] * across, cy + Math.sin(s) * tube,
        cz + dir[1] * along + side[1] * across],
      normal: norm([
        dir[0] * Math.sin(t) * Math.cos(s) + side[0] * Math.cos(t) * Math.cos(s),
        Math.sin(s),
        dir[1] * Math.sin(t) * Math.cos(s) + side[1] * Math.cos(t) * Math.cos(s),
      ]),
    };
  };
  for (let i = 0; i < seg; i++) {
    for (let j = 0; j < tubeSeg; j++) {
      quad(batch, point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1), color);
    }
  }
}
// Concentric ellipse discs with a colour ramp: shadow pools and the
// lantern glow fade pixel by pixel instead of ending at a hard edge.
export function addGradientDisc(batch, cx, cy, cz, rx, rz, inner, outer, rings = 5, seg = 18) {
  const mix = (t) => [
    inner[0] + (outer[0] - inner[0]) * t,
    inner[1] + (outer[1] - inner[1]) * t,
    inner[2] + (outer[2] - inner[2]) * t,
  ];
  const point = (i, j) => {
    const t = (i / seg) * Math.PI * 2;
    const f = j / rings;
    return {
      pos: [cx + Math.cos(t) * rx * f, cy, cz + Math.sin(t) * rz * f],
      normal: [0, 1, 0],
      color: mix(f * f),
    };
  };
  for (let j = 0; j < rings; j++) {
    for (let i = 0; i < seg; i++) {
      quad(batch, point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1), inner);
    }
  }
}
