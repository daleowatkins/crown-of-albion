export const TILE_W = 32;
export const TILE_H = 16;
export const ARENA_SIZE = 14;

/**
 * Projects isometric world coordinates (wx, wy, wz) to 2D canvas pixels.
 * Origin is the top corner of tile (0, 0).
 */
export function worldToScreen(wx, wy, originX, originY, wz = 0) {
  return {
    x: originX + (wx - wy) * (TILE_W / 2),
    y: originY + (wx + wy) * (TILE_H / 2) - wz
  };
}

/**
 * Exact inverse of worldToScreen (assuming wz = 0 ground plane).
 */
export function screenToWorld(sx, sy, originX, originY) {
  const dx = sx - originX;
  const dy = sy - originY;
  const a = dx / (TILE_W / 2);
  const b = dy / (TILE_H / 2);
  return {
    wx: (a + b) / 2,
    wy: (b - a) / 2
  };
}

/**
 * Converts screen-space directional input (dx right, dy down)
 * into a normalized isometric world direction vector.
 */
export function screenDirToWorld(dx, dy) {
  if (dx === 0 && dy === 0) return { x: 0, y: 0 };
  // Screen X increases with (wx - wy), Screen Y increases with (wx + wy)
  // Scale by inverse tile aspect so moving strictly horizontally or vertically
  // feels crisp and even in screen pixels.
  const vx = dx / TILE_W + dy / TILE_H;
  const vy = -dx / TILE_W + dy / TILE_H;
  const len = Math.hypot(vx, vy);
  if (len < 1e-6) return { x: 0, y: 0 };
  return { x: vx / len, y: vy / len };
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function clampToArena(wx, wy, minTile = 0.75, maxTile = ARENA_SIZE - 0.75) {
  return {
    wx: clamp(wx, minTile, maxTile),
    wy: clamp(wy, minTile, maxTile)
  };
}

export function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

export function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function pointInCone(px, py, ox, oy, dirAngle, range, halfArc) {
  const dx = px - ox;
  const dy = py - oy;
  const d = Math.hypot(dx, dy);
  if (d > range) return false;
  if (d < 1e-4) return true;
  const ang = Math.atan2(dy, dx);
  return Math.abs(normalizeAngle(ang - dirAngle)) <= halfArc;
}

export function pointToSegmentDist(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const abLenSq = abx * abx + aby * aby;
  if (abLenSq < 1e-8) return Math.hypot(px - ax, py - ay);
  const t = clamp(((px - ax) * abx + (py - ay) * aby) / abLenSq, 0, 1);
  const cx = ax + abx * t;
  const cy = ay + aby * t;
  return Math.hypot(px - cx, py - cy);
}

export function pointInSegment(px, py, ax, ay, bx, by, halfWidth) {
  return pointToSegmentDist(px, py, ax, ay, bx, by) <= halfWidth;
}
