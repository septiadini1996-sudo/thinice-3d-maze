// Accumulates coloured boxes and quads into one draw call.
// World: x east, z south, y up. Tile (tx,ty) centre is (tx, 0, ty).
export function makeBatch() {
  return { positions: [], colors: [], normals: [], count: 0 };
}
const FACES = [
  { n: [0, 1, 0], corners: [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], shade: 1.0 },
  { n: [0, 0, 1], corners: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], shade: 0.78 },
  { n: [1, 0, 0], corners: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], shade: 0.62 },
  { n: [0, 0, -1], corners: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], shade: 0.7 },
  { n: [-1, 0, 0], corners: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], shade: 0.55 },
];
export function addBox(batch, cx, cy, cz, sx, sy, sz, color) {
  for (const face of FACES) {
    const c = [color[0] * face.shade, color[1] * face.shade, color[2] * face.shade];
    const idx = [0, 1, 2, 0, 2, 3];
    for (const i of idx) {
      const corner = face.corners[i];
      batch.positions.push(cx + corner[0] * sx / 2, cy + corner[1] * sy / 2, cz + corner[2] * sz / 2);
      batch.colors.push(c[0], c[1], c[2]);
      batch.normals.push(face.n[0], face.n[1], face.n[2]);
      batch.count++;
    }
  }
}
export function addQuad(batch, corners, color, normal = [0, 1, 0]) {
  const idx = [0, 1, 2, 0, 2, 3];
  for (const i of idx) {
    batch.positions.push(corners[i][0], corners[i][1], corners[i][2]);
    batch.colors.push(color[0], color[1], color[2]);
    batch.normals.push(normal[0], normal[1], normal[2]);
    batch.count++;
  }
}
export function addPyramid(batch, cx, cy, cz, radius, height, color) {
  const apex = [cx, cy + height, cz];
  const base = [[cx - radius, cy, cz - radius], [cx + radius, cy, cz - radius],
    [cx + radius, cy, cz + radius], [cx - radius, cy, cz + radius]];
  for (let i = 0; i < 4; i++) {
    const a = base[i], b = base[(i + 1) % 4];
    const shade = 0.65 + i * 0.1;
    for (const p of [a, b, apex]) {
      batch.positions.push(p[0], p[1], p[2]);
      batch.colors.push(color[0] * shade, color[1] * shade, color[2] * shade);
      batch.normals.push(0, 0.7, 0.7);
      batch.count++;
    }
  }
}
export function uploadBatch(gl, batch) {
  const make = (data) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
    return buffer;
  };
  return { pos: make(batch.positions), col: make(batch.colors), nor: make(batch.normals), count: batch.count };
}
