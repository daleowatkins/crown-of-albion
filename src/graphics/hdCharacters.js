import { ARMOURS, WEAPONS, HORSES } from '../data/upgrades.js';

function makeCanvas(w, h, fn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  fn(ctx, w, h);
  return { canvas: c, dw: w / 2, dh: h / 2 };
}

function makeTint(entry, color, composite = 'source-atop') {
  const src = entry.canvas;
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = composite;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, src.width, src.height);
  ctx.globalCompositeOperation = 'source-over';
  return { canvas: c, dw: entry.dw, dh: entry.dh };
}

function drawShadow(ctx, cx, cy, rx, ry, alpha = 0.5) {
  const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, rx);
  g.addColorStop(0, `rgba(8,5,10,${alpha})`);
  g.addColorStop(1, 'rgba(8,5,10,0)');
  ctx.save();
  ctx.scale(1, ry / rx);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy * (rx / ry), rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHdSprite(ctx, entry, cx, bottomY, flipX = false, anchorOffY = 4) {
  if (!entry) return;
  const img = entry.canvas || entry;
  const dw = entry.dw || img.width;
  const dh = entry.dh || img.height;
  ctx.save();
  ctx.translate(cx, bottomY);
  if (flipX) ctx.scale(-1, 1);
  ctx.drawImage(img, -dw / 2, -dh + anchorOffY, dw, dh);
  ctx.restore();
}

export function bakeHdKnight(armourTier = 0, weaponTier = 0, frame = 0) {
  const a = ARMOURS[armourTier] || ARMOURS[0];
  const w = WEAPONS[weaponTier] || WEAPONS[0];
  const bob = frame === 1 ? -2.5 : 0;
  const legSwing = frame === 1 ? 5 : 0;

  return makeCanvas(96, 120, (ctx) => {
    drawShadow(ctx, 48, 108, 28, 10, 0.62);

    // Tattered dark crimson cloak billowing behind
    const cloakGrad = ctx.createLinearGradient(28, 44, 16, 100);
    cloakGrad.addColorStop(0, '#5e1418');
    cloakGrad.addColorStop(1, '#26080b');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(32, 42 + bob);
    ctx.quadraticCurveTo(14, 68 + bob, 18 - (frame * 3), 98);
    ctx.lineTo(31, 92);
    ctx.lineTo(36, 99);
    ctx.lineTo(44, 88);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#120709';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Boots & greaves
    const drawLeg = (x, dy) => {
      const g = ctx.createLinearGradient(x, 82, x + 12, 108);
      g.addColorStop(0, armourTier >= 2 ? a.helm : '#3b2b22');
      g.addColorStop(1, '#1a1518');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x, 80 + dy, 12, 26, 4);
      ctx.fill();
      ctx.strokeStyle = '#110d12';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Knee cop highlight
      if (armourTier >= 3) {
        ctx.fillStyle = 'rgba(255,245,220,0.28)';
        ctx.fillRect(x + 2, 85 + dy, 8, 3);
      }
    };
    drawLeg(35, -legSwing * 0.4);
    drawLeg(50, legSwing * 0.4);

    // Surcoat / Breastplate torso
    const bodyGrad = ctx.createLinearGradient(32, 42, 66, 86);
    bodyGrad.addColorStop(0, a.primary);
    bodyGrad.addColorStop(0.6, '#2b242a');
    bodyGrad.addColorStop(1, '#151217');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(32, 44 + bob);
    ctx.lineTo(64, 44 + bob);
    ctx.lineTo(60, 84 + bob);
    ctx.lineTo(48, 90 + bob);
    ctx.lineTo(36, 84 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f0c11';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Central weathered sash / trim
    ctx.fillStyle = a.trim;
    ctx.globalAlpha = 0.72;
    ctx.fillRect(45, 46 + bob, 6, 38);
    ctx.globalAlpha = 1;
    // Leather belt + buckle
    ctx.fillStyle = '#291c15';
    ctx.fillRect(34, 70 + bob, 28, 7);
    ctx.fillStyle = '#c99c49';
    ctx.fillRect(44, 69 + bob, 8, 9);

    // Pauldrons (layered Gothic shoulder plates)
    for (const side of [-1, 1]) {
      const px = side < 0 ? 29 : 67;
      const pg = ctx.createRadialGradient(px, 46 + bob, 2, px, 48 + bob, 14);
      pg.addColorStop(0, a.helm);
      pg.addColorStop(1, '#26232a');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(px, 49 + bob, 11, 9, side * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#110d12';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Gothic Helmet & plume
    const helmGrad = ctx.createLinearGradient(34, 16, 62, 46);
    helmGrad.addColorStop(0, '#eef2f5');
    helmGrad.addColorStop(0.28, a.helm);
    helmGrad.addColorStop(1, '#222129');
    ctx.fillStyle = helmGrad;
    ctx.beginPath();
    ctx.moveTo(35, 44 + bob);
    ctx.lineTo(35, 25 + bob);
    ctx.quadraticCurveTo(48, 12 + bob, 61, 25 + bob);
    ctx.lineTo(61, 44 + bob);
    ctx.quadraticCurveTo(48, 49 + bob, 35, 44 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0e0b10';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Tattered plume
    ctx.fillStyle = '#8a1c22';
    ctx.beginPath();
    ctx.moveTo(46, 17 + bob);
    ctx.quadraticCurveTo(32, 6 + bob, 24, 22 + bob);
    ctx.quadraticCurveTo(38, 17 + bob, 48, 18 + bob);
    ctx.fill();
    ctx.strokeStyle = '#1a0709';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Visor slit with faint amber rim glint
    ctx.fillStyle = '#0b080d';
    ctx.fillRect(39, 30 + bob, 18, 4);
    ctx.fillStyle = 'rgba(245, 200, 110, 0.55)';
    ctx.fillRect(42, 31 + bob, 4, 2);
    ctx.fillRect(50, 31 + bob, 4, 2);
    // Breath vents
    ctx.fillStyle = '#16121a';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(41 + i * 5, 37 + bob, 2, 4);
    }

    // Weathered Kite Shield (left)
    const sg = ctx.createLinearGradient(16, 48, 36, 86);
    sg.addColorStop(0, '#364d6b');
    sg.addColorStop(1, '#192230');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(16, 50 + bob);
    ctx.lineTo(36, 50 + bob);
    ctx.lineTo(35, 72 + bob);
    ctx.lineTo(26, 86 + bob);
    ctx.lineTo(17, 72 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a8863d';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // Shield cross emblem
    ctx.fillStyle = '#b39042';
    ctx.fillRect(24, 54 + bob, 4, 24);
    ctx.fillRect(19, 62 + bob, 14, 4);

    // Sculpted Sword (right)
    const bladeLen = 36 + weaponTier * 5;
    const bx = 71;
    const by = 68 + bob;
    // Blade glow for Blessed Flamberge / Relic Blade
    if (weaponTier >= 3) {
      ctx.strokeStyle = weaponTier === 4 ? 'rgba(255,216,100,0.45)' : 'rgba(130,220,255,0.4)';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + 10, by - bladeLen);
      ctx.stroke();
    }
    const bg = ctx.createLinearGradient(bx - 4, by, bx + 12, by - bladeLen);
    bg.addColorStop(0, '#7c858e');
    bg.addColorStop(0.5, w.bladeColor);
    bg.addColorStop(1, '#ffffff');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(bx - 4, by);
    ctx.lineTo(bx + 6, by - bladeLen + 8);
    ctx.lineTo(bx + 11, by - bladeLen);
    ctx.lineTo(bx + 12, by - bladeLen + 10);
    ctx.lineTo(bx + 4, by);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#141218';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    // Crossguard & pommel
    ctx.fillStyle = w.hiltColor;
    ctx.fillRect(bx - 9, by - 2, 19, 5);
    ctx.fillStyle = '#2b1e16';
    ctx.fillRect(bx - 2, by + 3, 5, 11);
    ctx.fillStyle = '#c99c49';
    ctx.beginPath();
    ctx.arc(bx + 0.5, by + 15, 4, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function bakeHdHorse(horseTier = 0, frame = 0) {
  const h = HORSES[horseTier] || HORSES[0];
  const stride = frame === 1 ? 8 : -5;
  return makeCanvas(136, 104, (ctx) => {
    drawShadow(ctx, 68, 92, 48, 12, 0.58);

    // Flowing tail
    ctx.strokeStyle = h.mane;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(28, 48);
    ctx.quadraticCurveTo(10, 58, 14 - frame * 4, 78);
    ctx.stroke();

    // Muscular legs
    const drawLeg = (x, sx) => {
      ctx.strokeStyle = '#151013';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(x, 60);
      ctx.lineTo(x + sx * 0.5, 76);
      ctx.lineTo(x + sx, 90);
      ctx.stroke();
      ctx.strokeStyle = h.coat;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(x, 60);
      ctx.lineTo(x + sx * 0.5, 76);
      ctx.lineTo(x + sx, 90);
      ctx.stroke();
      // Hoof
      ctx.fillStyle = '#1b1718';
      ctx.fillRect(x + sx - 4, 88, 8, 5);
    };
    drawLeg(38, -stride * 0.7);
    drawLeg(50, stride * 0.7);
    drawLeg(78, stride * 0.8);
    drawLeg(90, -stride * 0.8);

    // Barrel body
    const bodyG = ctx.createLinearGradient(28, 36, 102, 70);
    bodyG.addColorStop(0, h.coat);
    bodyG.addColorStop(1, '#1e191b');
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.ellipse(64, 54, 38, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#120e11';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Caparison barding cloth
    if (h.barding) {
      ctx.fillStyle = h.barding;
      ctx.beginPath();
      ctx.moveTo(32, 40);
      ctx.lineTo(94, 42);
      ctx.lineTo(90, 72);
      ctx.lineTo(62, 67);
      ctx.lineTo(36, 73);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c99c49';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Neck & head
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.moveTo(86, 48);
    ctx.quadraticCurveTo(96, 22, 106, 16);
    ctx.lineTo(126, 26);
    ctx.quadraticCurveTo(128, 38, 114, 38);
    ctx.lineTo(100, 58);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#120e11';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Flowing mane
    ctx.fillStyle = h.mane;
    ctx.beginPath();
    ctx.moveTo(88, 38);
    ctx.quadraticCurveTo(96, 18, 105, 16);
    ctx.lineTo(98, 34);
    ctx.closePath();
    ctx.fill();

    // Steel chamfron helm on higher tier warhorses
    if (horseTier >= 3) {
      ctx.fillStyle = '#c8d2dc';
      ctx.beginPath();
      ctx.moveTo(104, 17);
      ctx.lineTo(124, 26);
      ctx.lineTo(118, 32);
      ctx.lineTo(102, 23);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c99c49';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Eye
    ctx.fillStyle = '#ffd978';
    ctx.beginPath();
    ctx.arc(110, 26, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Saddle
    ctx.fillStyle = '#472c1c';
    ctx.beginPath();
    ctx.roundRect(50, 32, 24, 12, 4);
    ctx.fill();
    ctx.strokeStyle = '#170f0b';
    ctx.lineWidth = 2;
    ctx.stroke();
  });
}

export function bakeHdCompanion(classId, frame = 0) {
  const bob = frame === 1 ? -2 : 0;
  return makeCanvas(84, 104, (ctx) => {
    drawShadow(ctx, 42, 92, 22, 8, 0.55);

    // Legs
    ctx.fillStyle = '#241b17';
    ctx.fillRect(32, 72, 8, 20);
    ctx.fillRect(44, 72, 8, 20);

    const colors = {
      longbowman: ['#2e4d30', '#182b1a', '#4d3522'],
      shieldbearer: ['#4c5766', '#252b36', '#7d8a99'],
      friar: ['#5c3d28', '#2e1d12', '#c99c49'],
      billman: ['#732629', '#381214', '#8f99a6']
    }[classId] || ['#4c5766', '#252b36', '#7d8a99'];

    const bg = ctx.createLinearGradient(26, 36, 58, 78);
    bg.addColorStop(0, colors[0]);
    bg.addColorStop(1, colors[1]);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(28, 38 + bob);
    ctx.lineTo(56, 38 + bob);
    ctx.lineTo(54, 78 + bob);
    ctx.lineTo(30, 78 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#110c10';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Head / hood
    ctx.fillStyle = '#d4aa86';
    ctx.beginPath();
    ctx.arc(42, 26 + bob, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#140e12';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = colors[0];
    ctx.beginPath();
    ctx.arc(42, 23 + bob, 12.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Class weapon/gear
    if (classId === 'longbowman') {
      ctx.strokeStyle = '#754c29';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(54, 48 + bob, 24, -1.2, 1.2);
      ctx.stroke();
      ctx.strokeStyle = '#dfd2b8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(62, 26 + bob);
      ctx.lineTo(62, 70 + bob);
      ctx.stroke();
    } else if (classId === 'shieldbearer') {
      ctx.fillStyle = '#2d4466';
      ctx.beginPath();
      ctx.roundRect(50, 34 + bob, 22, 42, 5);
      ctx.fill();
      ctx.strokeStyle = '#c99c49';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = '#c99c49';
      ctx.fillRect(59, 40 + bob, 4, 30);
    } else if (classId === 'friar') {
      ctx.strokeStyle = '#6e4928';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(62, 86);
      ctx.lineTo(62, 20 + bob);
      ctx.stroke();
      ctx.fillStyle = 'rgba(130,240,170,0.45)';
      ctx.beginPath();
      ctx.arc(62, 20 + bob, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9ffb8';
      ctx.beginPath();
      ctx.arc(62, 20 + bob, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#5c3c22';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(60, 88);
      ctx.lineTo(62, 10 + bob);
      ctx.stroke();
      ctx.fillStyle = '#bcc6d1';
      ctx.beginPath();
      ctx.moveTo(60, 8 + bob);
      ctx.lineTo(75, 16 + bob);
      ctx.lineTo(66, 30 + bob);
      ctx.lineTo(59, 26 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#121015';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  });
}

export function bakeHdNpc(role, frame = 0) {
  const bob = frame === 1 ? -1.8 : 0;
  const palettes = {
    blacksmith: ['#3d2f29', '#1f1816', '#7d8894'],
    ostler: ['#634329', '#2e1f14', '#c9a643'],
    keeper: ['#732d2d', '#2f1414', '#dfd2b8'],
    peddler: ['#4d2f63', '#231430', '#c99c49'],
    stranger: ['#1f2430', '#0e1118', '#ffd46e'],
    watchman: ['#404d59', '#1d242c', '#b39042']
  };
  const [c0, c1, acc] = palettes[role] || palettes.keeper;

  return makeCanvas(88, 108, (ctx) => {
    drawShadow(ctx, 44, 96, 22, 8, 0.58);
    ctx.fillStyle = '#1f1816';
    ctx.fillRect(34, 76, 8, 19);
    ctx.fillRect(46, 76, 8, 19);

    const g = ctx.createLinearGradient(28, 36, 60, 82);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(28, 40 + bob);
    ctx.lineTo(60, 40 + bob);
    ctx.lineTo(58, 84 + bob);
    ctx.lineTo(30, 84 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0e0b10';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Accent apron / cloak stripe
    ctx.fillStyle = acc;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(38, 48 + bob, 12, 34);
    ctx.globalAlpha = 1;

    // Head
    ctx.fillStyle = role === 'stranger' ? '#141720' : '#d6aa86';
    ctx.beginPath();
    ctx.arc(44, 27 + bob, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0e0b10';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    if (role === 'stranger') {
      // Deep hooded shroud + eerie glowing eyes + lantern
      ctx.fillStyle = '#1e222e';
      ctx.beginPath();
      ctx.moveTo(28, 36 + bob);
      ctx.quadraticCurveTo(44, 6 + bob, 60, 36 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe078';
      ctx.beginPath();
      ctx.arc(40, 29 + bob, 2.2, 0, Math.PI * 2);
      ctx.arc(48, 29 + bob, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // Glowing lantern held aloft
      ctx.fillStyle = 'rgba(255, 200, 90, 0.36)';
      ctx.beginPath();
      ctx.arc(68, 52 + bob, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd45e';
      ctx.fillRect(64, 48 + bob, 8, 9);
    } else if (role === 'blacksmith') {
      // Heavy iron smithing hammer
      ctx.fillStyle = '#593b24';
      ctx.fillRect(64, 34 + bob, 4, 34);
      ctx.fillStyle = '#7c8691';
      ctx.fillRect(57, 26 + bob, 18, 10);
      ctx.strokeStyle = '#110e12';
      ctx.lineWidth = 2;
      ctx.strokeRect(57, 26 + bob, 18, 10);
    } else if (role === 'peddler') {
      // Overflowing relic pack behind
      ctx.fillStyle = '#6b472a';
      ctx.beginPath();
      ctx.roundRect(14, 36 + bob, 18, 32, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd45e';
      ctx.beginPath();
      ctx.arc(54, 16 + bob, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (role === 'watchman') {
      // Halberd
      ctx.strokeStyle = '#593b24';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(64, 92);
      ctx.lineTo(66, 14 + bob);
      ctx.stroke();
      ctx.fillStyle = '#9aa4b0';
      ctx.beginPath();
      ctx.moveTo(64, 12 + bob);
      ctx.lineTo(74, 22 + bob);
      ctx.lineTo(64, 32 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  });
}

export function bakeHdBoss(bossId) {
  switch (bossId) {
    case 'black_shuck':
      return makeCanvas(200, 176, (ctx) => {
        drawShadow(ctx, 100, 152, 68, 18, 0.72);
        // Dark hellfire aura behind spine
        const fg = ctx.createRadialGradient(96, 62, 10, 96, 62, 74);
        fg.addColorStop(0, 'rgba(220, 48, 32, 0.42)');
        fg.addColorStop(1, 'rgba(180, 20, 20, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(96, 62, 74, 0, Math.PI * 2);
        ctx.fill();
        // Gaunt long hellhound legs
        for (const [lx, ly] of [[48, 96], [76, 100], [116, 98], [136, 92]]) {
          ctx.strokeStyle = '#0d0912';
          ctx.lineWidth = 14;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx - 6, 126);
          ctx.lineTo(lx + 4, 150);
          ctx.stroke();
          ctx.strokeStyle = '#241b2c';
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx - 6, 126);
          ctx.lineTo(lx + 4, 150);
          ctx.stroke();
        }
        // Jagged black shaggy hound body
        const bg = ctx.createLinearGradient(34, 48, 150, 118);
        bg.addColorStop(0, '#2a2233');
        bg.addColorStop(0.6, '#140f1a');
        bg.addColorStop(1, '#09060d');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(28, 72);
        ctx.quadraticCurveTo(70, 40, 128, 52);
        ctx.quadraticCurveTo(156, 66, 146, 104);
        ctx.lineTo(106, 108);
        ctx.quadraticCurveTo(74, 116, 36, 98);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#08050a';
        ctx.lineWidth = 3.2;
        ctx.stroke();
        // Exposed pale charred ribcage streaks
        ctx.strokeStyle = 'rgba(195, 168, 155, 0.35)';
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(64 + i * 11, 70);
          ctx.quadraticCurveTo(60 + i * 11, 86, 66 + i * 11, 98);
          ctx.stroke();
        }
        // Hellfire ridge flames
        ctx.fillStyle = '#d93829';
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.moveTo(52 + i * 16, 56);
          ctx.quadraticCurveTo(58 + i * 16, 26 + (i % 2) * 10, 66 + i * 16, 56);
          ctx.fill();
        }
        ctx.fillStyle = '#ffaa3b';
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(58 + i * 18, 56);
          ctx.quadraticCurveTo(64 + i * 18, 36, 70 + i * 18, 56);
          ctx.fill();
        }
        // Snarling wolf skull head
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(124, 54);
        ctx.lineTo(132, 26);
        ctx.lineTo(146, 46);
        ctx.lineTo(156, 28);
        ctx.lineTo(162, 54);
        ctx.lineTo(186, 72);
        ctx.lineTo(176, 86);
        ctx.lineTo(140, 88);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Fangs
        ctx.fillStyle = '#efe6d5';
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(152 + i * 6, 76);
          ctx.lineTo(155 + i * 6, 86);
          ctx.lineTo(158 + i * 6, 76);
          ctx.fill();
        }
        // Blazing furnace red eye
        ctx.fillStyle = '#ff2222';
        ctx.beginPath();
        ctx.arc(154, 58, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff59c';
        ctx.beginPath();
        ctx.arc(155, 58, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });

    case 'gwyn_ap_nudd':
      return makeCanvas(196, 208, (ctx) => {
        drawShadow(ctx, 98, 184, 52, 14, 0.65);
        // Misty aura
        const aura = ctx.createRadialGradient(98, 92, 14, 98, 92, 86);
        aura.addColorStop(0, 'rgba(104, 232, 200, 0.3)');
        aura.addColorStop(1, 'rgba(40, 120, 110, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(98, 92, 86, 0, Math.PI * 2);
        ctx.fill();
        // Intricate branching stag antlers
        ctx.strokeStyle = '#d4c9b2';
        ctx.lineWidth = 5;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(98 + s * 14, 48);
          ctx.quadraticCurveTo(98 + s * 44, 34, 98 + s * 56, 8);
          ctx.moveTo(98 + s * 32, 34);
          ctx.lineTo(98 + s * 28, 12);
          ctx.moveTo(98 + s * 44, 26);
          ctx.lineTo(98 + s * 66, 24);
          ctx.stroke();
        }
        // Flowing tattered spectral mantle
        const mg = ctx.createLinearGradient(60, 56, 136, 186);
        mg.addColorStop(0, '#c8eae2');
        mg.addColorStop(0.5, '#2d4d52');
        mg.addColorStop(1, '#101d21');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.moveTo(72, 62);
        ctx.lineTo(124, 62);
        ctx.lineTo(150, 184);
        ctx.lineTo(120, 174);
        ctx.lineTo(98, 188);
        ctx.lineTo(74, 174);
        ctx.lineTo(46, 184);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0e191c';
        ctx.lineWidth = 3;
        ctx.stroke();
        // Shadowed crown hood + cyan eye-fire
        ctx.fillStyle = '#0d171a';
        ctx.beginPath();
        ctx.ellipse(98, 52, 18, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7affdf';
        ctx.beginPath();
        ctx.arc(91, 52, 3.5, 0, Math.PI * 2);
        ctx.arc(105, 52, 3.5, 0, Math.PI * 2);
        ctx.fill();
        // Ornate crescent glaive
        ctx.strokeStyle = '#5c7873';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(148, 176);
        ctx.lineTo(152, 24);
        ctx.stroke();
        ctx.fillStyle = '#9cf5e1';
        ctx.beginPath();
        ctx.moveTo(150, 12);
        ctx.quadraticCurveTo(182, 34, 152, 68);
        ctx.quadraticCurveTo(158, 40, 150, 12);
        ctx.fill();
        ctx.strokeStyle = '#142624';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      });

    case 'herne_hunter':
      return makeCanvas(200, 208, (ctx) => {
        drawShadow(ctx, 100, 184, 54, 14, 0.68);
        // Great wild stag antlers
        ctx.strokeStyle = '#bdb093';
        ctx.lineWidth = 6;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(100 + s * 16, 46);
          ctx.quadraticCurveTo(100 + s * 54, 28, 100 + s * 66, 8);
          ctx.moveTo(100 + s * 36, 32);
          ctx.lineTo(100 + s * 34, 10);
          ctx.moveTo(100 + s * 50, 22);
          ctx.lineTo(100 + s * 74, 22);
          ctx.stroke();
        }
        // Tattered forest-bark cloak
        const cg = ctx.createLinearGradient(56, 54, 144, 176);
        cg.addColorStop(0, '#365436');
        cg.addColorStop(0.55, '#1d2d1f');
        cg.addColorStop(1, '#0e1410');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(64, 60);
        ctx.lineTo(136, 60);
        ctx.lineTo(152, 168);
        ctx.lineTo(120, 160);
        ctx.lineTo(100, 180);
        ctx.lineTo(78, 160);
        ctx.lineTo(48, 168);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0c120d';
        ctx.lineWidth = 3;
        ctx.stroke();
        // Rusted iron chains across chest
        ctx.strokeStyle = '#87837a';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(70, 76);
        ctx.quadraticCurveTo(100, 104, 132, 78);
        ctx.moveTo(74, 104);
        ctx.quadraticCurveTo(100, 126, 126, 104);
        ctx.stroke();
        // Carved bone stag skull mask
        ctx.fillStyle = '#d6cab4';
        ctx.beginPath();
        ctx.ellipse(100, 50, 16, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1b1614';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.fillStyle = '#9cf56e';
        ctx.beginPath();
        ctx.arc(93, 49, 3.8, 0, Math.PI * 2);
        ctx.arc(107, 49, 3.8, 0, Math.PI * 2);
        ctx.fill();
        // Spectral greatbow + glowing arrow
        ctx.strokeStyle = '#5c4228';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(138, 106, 42, -1.25, 1.25);
        ctx.stroke();
        ctx.strokeStyle = '#b8ff85';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(126, 106);
        ctx.lineTo(188, 106);
        ctx.stroke();
      });

    case 'mordiford_wyvern':
      return makeCanvas(216, 190, (ctx) => {
        drawShadow(ctx, 108, 168, 72, 18, 0.7);
        // Veined tattered bat wings
        for (const s of [-1, 1]) {
          ctx.fillStyle = s < 0 ? '#2b592c' : '#214722';
          ctx.beginPath();
          ctx.moveTo(108, 80);
          ctx.lineTo(108 + s * 96, 18);
          ctx.lineTo(108 + s * 78, 98);
          ctx.quadraticCurveTo(108 + s * 46, 86, 108, 110);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#0f2110';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        // Scaled serpent body
        const wg = ctx.createLinearGradient(72, 74, 144, 152);
        wg.addColorStop(0, '#44853b');
        wg.addColorStop(1, '#183316');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.ellipse(108, 106, 36, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Barbed tail
        ctx.strokeStyle = '#265425';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(76, 120);
        ctx.quadraticCurveTo(32, 150, 26, 110);
        ctx.stroke();
        ctx.fillStyle = '#c43b31';
        ctx.beginPath();
        ctx.moveTo(26, 94);
        ctx.lineTo(16, 118);
        ctx.lineTo(36, 114);
        ctx.closePath();
        ctx.fill();
        // Horned dragon head & dripping venom-fire jaw
        ctx.fillStyle = '#2f6b2e';
        ctx.beginPath();
        ctx.moveTo(106, 78);
        ctx.lineTo(126, 38);
        ctx.lineTo(176, 56);
        ctx.lineTo(168, 76);
        ctx.lineTo(132, 82);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffe054';
        ctx.beginPath();
        ctx.arc(144, 56, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff8c2e';
        ctx.beginPath();
        ctx.arc(170, 72, 6, 0, Math.PI * 2);
        ctx.fill();
      });

    case 'lincoln_imp':
      return makeCanvas(190, 190, (ctx) => {
        drawShadow(ctx, 95, 168, 52, 14, 0.68);
        // Stone gargoyle wings
        for (const s of [-1, 1]) {
          ctx.fillStyle = '#5f5e5c';
          ctx.beginPath();
          ctx.moveTo(95, 76);
          ctx.lineTo(95 + s * 78, 30);
          ctx.lineTo(95 + s * 62, 120);
          ctx.lineTo(95 + s * 28, 108);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#171514';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        // Cracked stone body
        const sg = ctx.createLinearGradient(62, 54, 128, 152);
        sg.addColorStop(0, '#9e9a93');
        sg.addColorStop(1, '#474542');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.ellipse(95, 104, 34, 40, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Glowing amber fissures
        ctx.strokeStyle = '#ffbf40';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(78, 86);
        ctx.lineTo(94, 108);
        ctx.lineTo(114, 96);
        ctx.stroke();
        // Horned grinning gargoyle head
        ctx.fillStyle = '#8a8680';
        ctx.beginPath();
        ctx.arc(95, 62, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (const s of [-1, 1]) {
          ctx.fillStyle = '#474542';
          ctx.beginPath();
          ctx.moveTo(95 + s * 14, 44);
          ctx.lineTo(95 + s * 32, 14);
          ctx.lineTo(95 + s * 24, 48);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#ffd242';
        ctx.beginPath();
        ctx.arc(86, 60, 4.5, 0, Math.PI * 2);
        ctx.arc(104, 60, 4.5, 0, Math.PI * 2);
        ctx.fill();
        // Wicked toothy grin
        ctx.fillStyle = '#1b1614';
        ctx.fillRect(80, 72, 30, 7);
        ctx.fillStyle = '#f0e8d5';
        for (let x = 83; x < 108; x += 6) ctx.fillRect(x, 72, 3, 4);
      });

    case 'ninth_centurion':
      return makeCanvas(200, 208, (ctx) => {
        drawShadow(ctx, 100, 184, 56, 15, 0.7);
        // Sweeping blood-red transverse crest
        ctx.fillStyle = '#a82323';
        ctx.beginPath();
        ctx.ellipse(100, 28, 42, 16, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1b090a';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        // Spectral teal segmented plate
        const ag = ctx.createLinearGradient(64, 52, 136, 174);
        ag.addColorStop(0, '#78cfcc');
        ag.addColorStop(0.5, '#337070');
        ag.addColorStop(1, '#12292b');
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.roundRect(66, 64, 68, 72, 10);
        ctx.fill();
        ctx.strokeStyle = '#0e2021';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#99fff8';
        ctx.fillRect(70, 82, 60, 5);
        ctx.fillRect(70, 104, 60, 5);
        // Greaves
        ctx.fillStyle = '#285c5c';
        ctx.fillRect(72, 134, 20, 44);
        ctx.fillRect(108, 134, 20, 44);
        // Roman Galea helm
        ctx.fillStyle = '#75b5b5';
        ctx.beginPath();
        ctx.arc(100, 48, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#112626';
        ctx.fillRect(84, 46, 32, 14);
        ctx.fillStyle = '#8ffff8';
        ctx.beginPath();
        ctx.arc(92, 52, 3.5, 0, Math.PI * 2);
        ctx.arc(108, 52, 3.5, 0, Math.PI * 2);
        ctx.fill();
        // Embossed Roman Scutum
        ctx.fillStyle = '#8f2424';
        ctx.beginPath();
        ctx.roundRect(22, 68, 46, 86, 8);
        ctx.fill();
        ctx.strokeStyle = '#d4a644';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.fillStyle = '#f0be4a';
        ctx.beginPath();
        ctx.arc(45, 110, 9, 0, Math.PI * 2);
        ctx.fill();
        // Spectral Gladius
        ctx.fillStyle = '#a6fff8';
        ctx.beginPath();
        ctx.moveTo(146, 128);
        ctx.lineTo(164, 46);
        ctx.lineTo(174, 52);
        ctx.lineTo(156, 132);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#0e2021';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      });

    case 'lambton_worm':
      return makeCanvas(216, 196, (ctx) => {
        drawShadow(ctx, 108, 174, 78, 20, 0.75);
        // Massive dark armoured river-wyrm coils
        const coils = [
          [56, 132, 36, '#1a4236'],
          [116, 142, 42, '#225948'],
          [160, 126, 34, '#183b30'],
          [78, 98, 34, '#245c4b']
        ];
        for (const [cx, cy, r, col] of coils) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0b1a15';
          ctx.lineWidth = 3.5;
          ctx.stroke();
          // Crimson dorsal ridge spike
          ctx.fillStyle = '#b33434';
          ctx.beginPath();
          ctx.moveTo(cx - 10, cy - r + 4);
          ctx.lineTo(cx, cy - r - 14);
          ctx.lineTo(cx + 10, cy - r + 4);
          ctx.closePath();
          ctx.fill();
        }
        // Rising neck & fanged lamprey maw
        ctx.fillStyle = '#1f4f40';
        ctx.beginPath();
        ctx.moveTo(106, 118);
        ctx.quadraticCurveTo(124, 34, 152, 26);
        ctx.lineTo(186, 56);
        ctx.quadraticCurveTo(154, 78, 146, 128);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Oozing crimson maw + fangs
        ctx.fillStyle = '#6e141c';
        ctx.beginPath();
        ctx.ellipse(172, 56, 18, 14, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f2e8d5';
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 * i) / 6;
          ctx.beginPath();
          ctx.arc(172 + Math.cos(a) * 12, 56 + Math.sin(a) * 9, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ff4444';
        ctx.beginPath();
        ctx.arc(146, 38, 5, 0, Math.PI * 2);
        ctx.fill();
      });

    case 'delapre_crusader':
      return makeCanvas(204, 212, (ctx) => {
        drawShadow(ctx, 102, 188, 56, 15, 0.74);
        // Dark rain-soaked crimson/white Crusader mantle
        const mg = ctx.createLinearGradient(58, 54, 146, 184);
        mg.addColorStop(0, '#cfc4ae');
        mg.addColorStop(0.5, '#594f47');
        mg.addColorStop(1, '#1d171a');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.moveTo(64, 58); ctx.lineTo(140, 58); ctx.lineTo(154, 184);
        ctx.lineTo(118, 174); ctx.lineTo(102, 188); ctx.lineTo(80, 172); ctx.lineTo(50, 184);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#110c0f'; ctx.lineWidth = 3; ctx.stroke();
        // Blood-stained Crusader cross on surcoat
        ctx.fillStyle = '#8f1d24';
        ctx.fillRect(94, 72, 16, 76);
        ctx.fillRect(72, 92, 60, 16);
        // Heavy pauldrons
        for (const s of [-1, 1]) {
          ctx.fillStyle = '#5c636e';
          ctx.beginPath();
          ctx.ellipse(102 + s * 36, 68, 18, 14, s * 0.25, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }
        // Cracked weeping Greathelm
        const hg = ctx.createLinearGradient(78, 20, 126, 64);
        hg.addColorStop(0, '#b5bdc7'); hg.addColorStop(1, '#2c3038');
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.roundRect(78, 18, 48, 46, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0d0910';
        ctx.fillRect(84, 34, 36, 7);
        // Weeping crimson tear-streaks down visor
        ctx.fillStyle = '#d43838';
        ctx.fillRect(91, 41, 4, 20);
        ctx.fillRect(109, 41, 4, 20);
        ctx.fillStyle = '#ff664d';
        ctx.beginPath(); ctx.arc(93, 37, 3, 0, Math.PI * 2); ctx.arc(111, 37, 3, 0, Math.PI * 2); ctx.fill();
        // Battered Lancastrian rose shield
        ctx.fillStyle = '#2d2930';
        ctx.beginPath(); ctx.moveTo(26, 74); ctx.lineTo(70, 74); ctx.lineTo(66, 134); ctx.lineTo(48, 162); ctx.lineTo(30, 134); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#c99c49'; ctx.lineWidth = 3.5; ctx.stroke();
        ctx.fillStyle = '#b3282e';
        ctx.beginPath(); ctx.arc(48, 110, 13, 0, Math.PI * 2); ctx.fill();
        // Spiked iron War-Flail + chain
        ctx.strokeStyle = '#473121'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(148, 152); ctx.lineTo(158, 72); ctx.stroke();
        ctx.strokeStyle = '#808791'; ctx.lineWidth = 4;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(158, 72); ctx.lineTo(182, 118); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#363b42';
        ctx.beginPath(); ctx.arc(182, 122, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dce4ec';
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 * i) / 6;
          ctx.beginPath();
          ctx.moveTo(182 + Math.cos(a) * 12, 122 + Math.sin(a) * 12);
          ctx.lineTo(182 + Math.cos(a) * 24, 122 + Math.sin(a) * 24);
          ctx.lineTo(182 + Math.cos(a + 0.35) * 12, 122 + Math.sin(a + 0.35) * 12);
          ctx.fill();
        }
      });

    case 'gogmagog':
    default:
      return makeCanvas(240, 240, (ctx) => {
        drawShadow(ctx, 120, 214, 76, 20, 0.78);
        // Heavy boots & scarred legs
        ctx.fillStyle = '#332820';
        ctx.fillRect(68, 152, 36, 62);
        ctx.fillRect(134, 152, 36, 62);
        // Towering armoured giant torso
        const tg = ctx.createLinearGradient(44, 62, 194, 168);
        tg.addColorStop(0, '#6e402c');
        tg.addColorStop(0.55, '#3d251b');
        tg.addColorStop(1, '#1a110e');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.roundRect(44, 66, 150, 98, 22);
        ctx.fill();
        ctx.strokeStyle = '#100a08';
        ctx.lineWidth = 4;
        ctx.stroke();
        // Battered iron breastplate + royal Guildhall crest
        ctx.fillStyle = '#6f7882';
        ctx.beginPath();
        ctx.roundRect(68, 72, 102, 58, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#c99c49';
        ctx.fillRect(104, 82, 30, 34);
        // Shattered wrist manacles
        ctx.fillStyle = '#3b4047';
        ctx.fillRect(36, 122, 22, 14);
        ctx.fillRect(180, 122, 22, 14);
        // Head, tangled grey beard & glowing eyes
        ctx.fillStyle = '#d4ad86';
        ctx.beginPath();
        ctx.arc(118, 46, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#4f4842';
        ctx.beginPath();
        ctx.moveTo(86, 52);
        ctx.quadraticCurveTo(118, 104, 150, 52);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ff4433';
        ctx.beginPath();
        ctx.arc(106, 40, 4.5, 0, Math.PI * 2);
        ctx.arc(130, 40, 4.5, 0, Math.PI * 2);
        ctx.fill();
        // Jagged ancient iron-gold Crown of Albion
        ctx.fillStyle = '#e0b23f';
        ctx.beginPath();
        ctx.moveTo(86, 26);
        ctx.lineTo(94, 4);
        ctx.lineTo(106, 20);
        ctx.lineTo(118, 2);
        ctx.lineTo(130, 20);
        ctx.lineTo(142, 4);
        ctx.lineTo(150, 26);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Colossal spiked Guildhall morningstar
        ctx.strokeStyle = '#3d2819';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(192, 178);
        ctx.lineTo(206, 42);
        ctx.stroke();
        ctx.fillStyle = '#4b525c';
        ctx.beginPath();
        ctx.arc(206, 42, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#dce4ec';
        for (let i = 0; i < 8; i++) {
          const a = (Math.PI * 2 * i) / 8;
          ctx.beginPath();
          ctx.moveTo(206 + Math.cos(a) * 18, 42 + Math.sin(a) * 18);
          ctx.lineTo(206 + Math.cos(a) * 34, 42 + Math.sin(a) * 34);
          ctx.lineTo(206 + Math.cos(a + 0.28) * 18, 42 + Math.sin(a + 0.28) * 18);
          ctx.fill();
        }
      });
  }
}

export function createHdBossTints(base) {
  return {
    normal: base,
    flash: makeTint(base, 'rgba(255, 248, 224, 0.85)'),
    charge: makeTint(base, 'rgba(245, 168, 42, 0.56)')
  };
}
