export const manhattan = (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by);
export const euclid = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
export const sameTile = (a, b) => a.x === b.x && a.y === b.y;
