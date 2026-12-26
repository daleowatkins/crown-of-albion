export function createPixelCanvas(w, h, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  if (drawFn) drawFn(ctx, w, h);
  return canvas;
}

export function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function dot(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
}

export function drawPoly(ctx, pts, fill, stroke = null) {
  ctx.beginPath();
  ctx.moveTo(Math.round(pts[0][0]), Math.round(pts[0][1]));
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(Math.round(pts[i][0]), Math.round(pts[i][1]));
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/**
 * Draws a crisp 32x16 isometric diamond tile with TheoTown-style dithering.
 */
export function drawIsoTile(ctx, ox, oy, palette, seed = 1, depth = 3, edgeColor = '#1b1620', borderColor = null) {
  const rand = seededRand(seed);
  const hw = 16;
  const hh = 8;

  // Rasterize scanlines inside diamond for crisp pixel look
  for (let dy = 0; dy < 16; dy++) {
    const span = dy < 8 ? (dy + 1) * 2 : (16 - dy) * 2;
    const xStart = ox + hw - span;
    for (let dx = 0; dx < span * 2; dx++) {
      const r = rand();
      let col = palette[0];
      if (r > 0.72 && palette[1]) col = palette[1];
      if (r > 0.9 && palette[2]) col = palette[2];
      if (r < 0.14 && palette[3]) col = palette[3];
      // Crisp top highlight / bottom subtle edge
      if (borderColor && (dx === 0 || dx === span * 2 - 1 || dy === 0 || dy === 15)) {
        col = borderColor;
      }
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(xStart + dx), Math.round(oy + dy), 1, 1);
    }
  }

  // Optional vertical lip/skirt for isometric slab thickness
  if (depth > 0) {
    const leftSide = palette[3] || palette[0];
    const rightSide = edgeColor;
    for (let y = 0; y < depth; y++) {
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = leftSide;
        ctx.fillRect(Math.round(ox + i), Math.round(oy + hh + Math.floor(i / 2) + y), 1, 1);
        ctx.fillStyle = rightSide;
        ctx.fillRect(Math.round(ox + hw + i), Math.round(oy + 15 - Math.floor(i / 2) + y), 1, 1);
      }
    }
  }
}

/**
 * Draws an isometric box (TheoTown building block) anchored at bottom-center (cx, by).
 */
export function drawIsoBox(ctx, cx, by, rx, ry, h, topCol, leftCol, rightCol, outline = '#1b1620') {
  const b = [cx, by];
  const l = [cx - rx, by - ry];
  const r = [cx + rx, by - ry];
  const t = [cx, by - ry * 2];

  const bT = [cx, by - h];
  const lT = [cx - rx, by - ry - h];
  const rT = [cx + rx, by - ry - h];
  const tT = [cx, by - ry * 2 - h];

  drawPoly(ctx, [l, b, bT, lT], leftCol, outline);
  drawPoly(ctx, [b, r, rT, bT], rightCol, outline);
  drawPoly(ctx, [tT, rT, bT, lT], topCol, outline);

  return { b, l, r, t, bT, lT, rT, tT };
}

/**
 * Draws a pitched roof on top of an iso box footprint.
 */
export function drawIsoRoof(ctx, cx, baseTopY, rx, ry, peakH, leftRoof, rightRoof, gableCol, outline = '#1b1620') {
  const l = [cx - rx - 1, baseTopY - ry];
  const b = [cx, baseTopY + 1];
  const r = [cx + rx + 1, baseTopY - ry];
  const t = [cx, baseTopY - ry * 2 - 1];

  const ridgeFront = [cx - Math.floor(rx * 0.5), baseTopY - ry / 2 - peakH];
  const ridgeBack = [cx + Math.floor(rx * 0.5), baseTopY - ry * 1.5 - peakH];

  // Back slope / main sunlit left slope
  drawPoly(ctx, [t, r, ridgeBack], rightRoof, outline);
  // Front-left gable
  drawPoly(ctx, [l, b, ridgeFront], gableCol, outline);
  // Sunlit front-right main roof slope
  drawPoly(ctx, [b, r, ridgeBack, ridgeFront], leftRoof, outline);
  // Shaded upper ridge triangle
  drawPoly(ctx, [l, t, ridgeBack, ridgeFront], rightRoof, outline);
  // Ridge beam highlight
  ctx.fillStyle = outline;
  const steps = Math.max(1, Math.round(Math.hypot(ridgeBack[0] - ridgeFront[0], ridgeBack[1] - ridgeFront[1])));
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x = Math.round(ridgeFront[0] + (ridgeBack[0] - ridgeFront[0]) * u);
    const y = Math.round(ridgeFront[1] + (ridgeBack[1] - ridgeFront[1]) * u);
    ctx.fillRect(x, y, 1, 1);
  }
}

export function drawWindow(ctx, x, y, glow = '#f7c85c', frame = '#211717') {
  px(ctx, x - 1, y - 1, 4, 4, frame);
  px(ctx, x, y, 2, 2, glow);
}

export function tintCanvas(source, color) {
  return createPixelCanvas(source.width, source.height, (ctx, w, h) => {
    ctx.drawImage(source, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  });
}
