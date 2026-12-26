import { worldToScreen } from '../engine/iso.js';

const BLOOD_PALETTE = ['#a80e16', '#850910', '#61060b', '#420307', '#260104'];
const FLESH_PALETTE = ['#8f1f28', '#b53841', '#59111a', '#751520', '#d8cbb4'];
const GRAVITY = 145;
const MAX_DROPLETS = 700;
const MAX_GIBS = 120;
const MAX_CROWNS = 64;

export function isInsideArena(wx, wy, size = 14) {
  return wx >= 0.05 && wy >= 0.05 && wx <= size - 0.05 && wy <= size - 0.05;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class GoreSystem {
  constructor(originX = 320, originY = 86, arenaSize = 14) {
    this.originX = originX;
    this.originY = originY;
    this.arenaSize = arenaSize;
    this.stainCanvas = null;
    this.stainCtx = null;

    if (typeof document !== 'undefined') {
      this.stainCanvas = document.createElement('canvas');
      this.stainCanvas.width = 1280;
      this.stainCanvas.height = 720;
      this.stainCtx = this.stainCanvas.getContext('2d');
      this.stainCtx.imageSmoothingEnabled = false;
      this.stainCtx.scale(2, 2);
      this.applyArenaClip();
    }

    this.droplets = [];
    this.gibs = [];
    this.splashCrowns = [];
    this.scheduledBursts = [];
  }

  applyArenaClip() {
    if (!this.stainCtx) return;
    const c = this.stainCtx;
    c.save();
    const p0 = worldToScreen(0, 0, this.originX, this.originY);
    const p1 = worldToScreen(this.arenaSize, 0, this.originX, this.originY);
    const p2 = worldToScreen(this.arenaSize, this.arenaSize, this.originX, this.originY);
    const p3 = worldToScreen(0, this.arenaSize, this.originX, this.originY);
    c.beginPath();
    c.moveTo(Math.round(p0.x), Math.round(p0.y));
    c.lineTo(Math.round(p1.x), Math.round(p1.y));
    c.lineTo(Math.round(p2.x), Math.round(p2.y));
    c.lineTo(Math.round(p3.x), Math.round(p3.y));
    c.closePath();
    c.clip();
  }

  reset() {
    this.droplets = [];
    this.gibs = [];
    this.splashCrowns = [];
    this.scheduledBursts = [];
    if (this.stainCtx) {
      this.stainCtx.restore();
      this.stainCtx.setTransform(1, 0, 0, 1, 0, 0);
      this.stainCtx.clearRect(0, 0, 1280, 720);
      this.stainCtx.scale(2, 2);
      this.applyArenaClip();
    }
  }

  stampPool(wx, wy, rx = 6, ry = 3, color = null, alpha = 0.88) {
    if (!this.stainCtx || !isInsideArena(wx, wy, this.arenaSize)) return;
    const p = worldToScreen(wx, wy, this.originX, this.originY);
    const c = this.stainCtx;
    const col = color || pick(BLOOD_PALETTE);
    const cx = Math.round(p.x);
    const cy = Math.round(p.y);

    c.save();
    c.globalAlpha = alpha;
    // Crisp stepped pixel ellipse (dark outer edge + deeper wet inner core)
    for (let dy = -ry; dy <= ry; dy++) {
      const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / ((ry + 0.5) * (ry + 0.5)))));
      const jitter = ((Math.abs(cx + dy * 7) % 3) - 1) * (rx > 5 ? 1 : 0);
      c.fillStyle = col;
      c.fillRect(cx - span + jitter, cy + dy, Math.max(1, span * 2), 1);
    }
    if (rx >= 5) {
      c.fillStyle = '#260104';
      c.fillRect(cx - Math.floor(rx * 0.45), cy - Math.floor(ry * 0.35), Math.max(2, Math.floor(rx * 0.9)), Math.max(1, Math.floor(ry * 0.7)));
      c.fillStyle = '#a80e16';
      c.fillRect(cx - 1, cy - 1, 2, 1);
    }
    // Satellite spatter specks
    const specks = Math.min(8, Math.max(2, Math.floor(rx * 0.65)));
    for (let i = 0; i < specks; i++) {
      const a = Math.random() * Math.PI * 2;
      const distX = rx + 1 + Math.random() * (rx * 0.9);
      const distY = ry + 0.5 + Math.random() * (ry * 0.9);
      c.fillStyle = pick(BLOOD_PALETTE);
      c.fillRect(
        Math.round(cx + Math.cos(a) * distX),
        Math.round(cy + Math.sin(a) * distY),
        Math.random() > 0.6 ? 2 : 1,
        1
      );
    }
    c.restore();
  }

  stampStreak(wx, wy, vx, vy, lenPx = 5) {
    if (!this.stainCtx || !isInsideArena(wx, wy, this.arenaSize)) return;
    const p = worldToScreen(wx, wy, this.originX, this.originY);
    const sx = vx - vy;
    const sy = (vx + vy) * 0.5;
    const mag = Math.max(0.01, Math.hypot(sx, sy));
    const dx = (sx / mag) * lenPx;
    const dy = (sy / mag) * lenPx;
    const c = this.stainCtx;
    c.save();
    c.globalAlpha = 0.85;
    const steps = Math.max(2, Math.round(lenPx));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      c.fillStyle = i < steps * 0.5 ? '#61060b' : '#260104';
      c.fillRect(Math.round(p.x + dx * t), Math.round(p.y + dy * t), i < 2 ? 2 : 1, 1);
    }
    c.restore();
  }

  stampSettledGib(g) {
    if (!this.stainCtx || !isInsideArena(g.wx, g.wy, this.arenaSize)) return;
    const p = worldToScreen(g.wx, g.wy, this.originX, this.originY);
    const cx = Math.round(p.x);
    const cy = Math.round(p.y);
    const c = this.stainCtx;
    this.stampPool(g.wx, g.wy, g.kind === 'gut_ribbon' ? 6 : 4, g.kind === 'gut_ribbon' ? 3 : 2, '#420307', 0.9);
    c.save();
    c.fillStyle = '#260104';
    if (g.kind === 'bone') {
      c.fillStyle = '#d8cbb4';
      c.fillRect(cx - 3, cy - 1, 6, 2);
      c.fillStyle = '#61060b';
      c.fillRect(cx - 2, cy, 2, 1);
    } else if (g.kind === 'gut_ribbon') {
      c.fillStyle = '#8f1f28';
      c.fillRect(cx - 4, cy - 1, 4, 2);
      c.fillRect(cx - 1, cy, 4, 2);
      c.fillStyle = '#b53841';
      c.fillRect(cx - 3, cy - 1, 2, 1);
      c.fillRect(cx, cy, 2, 1);
    } else {
      c.fillStyle = '#59111a';
      c.fillRect(cx - 2, cy - 2, 5, 4);
      c.fillStyle = g.color;
      c.fillRect(cx - 2, cy - 2, 3, 2);
      c.fillStyle = '#b53841';
      c.fillRect(cx, cy - 1, 1, 1);
    }
    c.restore();
  }

  pushDroplet(d) {
    if (this.droplets.length >= MAX_DROPLETS) {
      this.droplets.shift();
    }
    this.droplets.push(d);
  }

  pushGib(g) {
    if (this.gibs.length >= MAX_GIBS) {
      this.gibs.shift();
    }
    this.gibs.push(g);
  }

  pushCrown(wx, wy, size, color) {
    if (this.splashCrowns.length >= MAX_CROWNS) {
      this.splashCrowns.shift();
    }
    this.splashCrowns.push({ wx, wy, size, color, life: 0.24, maxLife: 0.24 });
  }

  spawnHitSpray(wx, wy, dirX = 0, dirY = 1, intensity = 'light') {
    const configs = {
      ally:      { drops: 12, globs: 1, gibs: 1, spd: 2.8, pool: 3 },
      light:     { drops: 24, globs: 3, gibs: 2, spd: 3.8, pool: 5 },
      playerHit: { drops: 22, globs: 3, gibs: 2, spd: 3.6, pool: 5 },
      heavy:     { drops: 44, globs: 6, gibs: 5, spd: 5.0, pool: 7 },
      charge:    { drops: 58, globs: 8, gibs: 7, spd: 5.8, pool: 9 },
      stagger:   { drops: 66, globs: 10, gibs: 9, spd: 5.6, pool: 10 },
      phase2:    { drops: 88, globs: 12, gibs: 11, spd: 6.4, pool: 12 }
    };
    const cfg = configs[intensity] || configs.light;

    // Immediate dark splatter beneath impact
    this.stampPool(wx, wy, cfg.pool, Math.max(2, Math.round(cfg.pool * 0.5)), pick(BLOOD_PALETTE), 0.86);

    const hasDir = Math.hypot(dirX, dirY) > 0.05;
    const baseAngle = hasDir ? Math.atan2(dirY, dirX) : 0;

    // High-velocity blood droplets + arterial jet
    for (let i = 0; i < cfg.drops; i++) {
      const isBack = hasDir && i % 5 === 0;
      const spread = hasDir ? (isBack ? 0.9 : 1.05) : Math.PI;
      const ang = (isBack ? baseAngle + Math.PI : baseAngle) + (Math.random() * 2 - 1) * spread;
      const spd = (0.45 + Math.random() * 0.95) * cfg.spd;
      this.pushDroplet({
        wx,
        wy,
        wz: 10 + Math.random() * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: 28 + Math.random() * 58,
        color: pick(BLOOD_PALETTE),
        size: Math.random() > 0.65 ? 3 : 2,
        heavy: false,
        life: 1.5
      });
    }

    // Heavy dark globs that burst into secondary floor splashes!
    for (let i = 0; i < cfg.globs; i++) {
      const ang = hasDir ? baseAngle + (Math.random() * 2 - 1) * 1.4 : Math.random() * Math.PI * 2;
      const spd = (0.4 + Math.random() * 0.75) * cfg.spd;
      this.pushDroplet({
        wx,
        wy,
        wz: 14 + Math.random() * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: 42 + Math.random() * 48,
        color: Math.random() > 0.4 ? '#61060b' : '#420307',
        size: Math.random() > 0.45 ? 4 : 3,
        heavy: true,
        life: 2.0
      });
    }

    // Flying flesh chunks, gut ribbons & bone splinters
    for (let i = 0; i < cfg.gibs; i++) {
      const ang = hasDir ? baseAngle + (Math.random() * 2 - 1) * 1.8 : Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * (cfg.spd * 0.85);
      const r = Math.random();
      const kind = r < 0.45 ? 'flesh' : (r < 0.82 ? 'gut_ribbon' : 'bone');
      this.pushGib({
        wx,
        wy,
        wz: 12 + Math.random() * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: 38 + Math.random() * 54,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        bounces: 0,
        maxBounces: 1 + (Math.random() > 0.5 ? 1 : 0),
        color: pick(FLESH_PALETTE),
        kind,
        dripCd: 0.05
      });
    }
  }

  spawnDeathCataclysm(wx, wy) {
    // Immediate massive visceral eruption + 2 staggered after-waves
    this.spawnDeathWave(wx, wy, 1.0);
    this.scheduledBursts.push({ wx, wy, delay: 0.28, scale: 0.85 });
    this.scheduledBursts.push({ wx, wy, delay: 0.62, scale: 0.72 });
  }

  spawnDeathWave(wx, wy, scale = 1.0) {
    // Huge overlapping dark crimson pools
    const mainR = Math.round(14 * scale);
    this.stampPool(wx, wy, mainR, Math.round(mainR * 0.55), '#420307', 0.94);
    for (let i = 0; i < 4; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = 0.5 + Math.random() * 1.8;
      this.stampPool(wx + Math.cos(a) * dist, wy + Math.sin(a) * dist, Math.round(8 * scale), Math.round(4 * scale), pick(BLOOD_PALETTE), 0.9);
    }

    const drops = Math.round(68 * scale);
    for (let i = 0; i < drops; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.8 + Math.random() * 6.8;
      this.pushDroplet({
        wx,
        wy,
        wz: 10 + Math.random() * 20,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: 45 + Math.random() * 88,
        color: pick(BLOOD_PALETTE),
        size: Math.random() > 0.5 ? 3 : 2,
        heavy: false,
        life: 2.2
      });
    }

    const globs = Math.round(8 * scale);
    for (let i = 0; i < globs; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 5.2;
      this.pushDroplet({
        wx,
        wy,
        wz: 16 + Math.random() * 18,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: 55 + Math.random() * 72,
        color: Math.random() > 0.45 ? '#61060b' : '#420307',
        size: 5,
        heavy: true,
        life: 2.4
      });
    }

    const gibs = Math.round(11 * scale);
    for (let i = 0; i < gibs; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.8 + Math.random() * 5.4;
      const r = Math.random();
      const kind = r < 0.42 ? 'flesh' : (r < 0.78 ? 'gut_ribbon' : 'bone');
      this.pushGib({
        wx,
        wy,
        wz: 14 + Math.random() * 18,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: 52 + Math.random() * 68,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 16,
        bounces: 0,
        maxBounces: 2,
        color: pick(FLESH_PALETTE),
        kind,
        dripCd: 0.04
      });
    }
  }

  spawnDrip(wx, wy) {
    this.pushDroplet({
      wx: wx + (Math.random() - 0.5) * 0.45,
      wy: wy + (Math.random() - 0.5) * 0.45,
      wz: 8 + Math.random() * 10,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      vz: 6,
      color: pick(BLOOD_PALETTE),
      size: 2,
      heavy: false,
      life: 0.9
    });
  }

  stampTrack(wx, wy) {
    if (!this.stainCtx || !isInsideArena(wx, wy, this.arenaSize)) return;
    const p = worldToScreen(wx, wy, this.originX, this.originY);
    this.stainCtx.fillStyle = 'rgba(66, 3, 7, 0.58)';
    this.stainCtx.fillRect(Math.round(p.x - 1), Math.round(p.y - 1), 3, 2);
  }

  update(dt) {
    // Scheduled multi-wave eruptions
    for (let i = this.scheduledBursts.length - 1; i >= 0; i--) {
      const sb = this.scheduledBursts[i];
      sb.delay -= dt;
      if (sb.delay <= 0) {
        this.spawnDeathWave(sb.wx, sb.wy, sb.scale);
        this.scheduledBursts.splice(i, 1);
      }
    }

    // Airborne blood droplets + heavy splashing globs
    for (let i = this.droplets.length - 1; i >= 0; i--) {
      const d = this.droplets[i];
      d.wx += d.vx * dt;
      d.wy += d.vy * dt;
      d.wz += d.vz * dt;
      d.vz -= GRAVITY * dt;
      d.life -= dt;

      if (d.wz <= 0) {
        if (d.heavy) {
          this.stampPool(d.wx, d.wy, 7 + Math.floor(Math.random() * 5), 4 + Math.floor(Math.random() * 2), d.color, 0.92);
          this.pushCrown(d.wx, d.wy, 7 + Math.floor(Math.random() * 4), '#a80e16');
          // Secondary splash droplets erupting upward and outward!
          const subCount = 5 + Math.floor(Math.random() * 5);
          for (let s = 0; s < subCount; s++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 1.2 + Math.random() * 2.8;
            this.pushDroplet({
              wx: d.wx,
              wy: d.wy,
              wz: 2,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              vz: 18 + Math.random() * 28,
              color: pick(BLOOD_PALETTE),
              size: 2,
              heavy: false,
              life: 0.9
            });
          }
        } else {
          this.stampPool(d.wx, d.wy, d.size >= 3 ? 3 : 2, 1, d.color, 0.85);
          if (Math.hypot(d.vx, d.vy) > 2.6) {
            this.stampStreak(d.wx, d.wy, d.vx, d.vy, 4 + Math.floor(Math.random() * 4));
          }
        }
        this.droplets.splice(i, 1);
      } else if (d.life <= 0) {
        this.droplets.splice(i, 1);
      }
    }

    // Bouncing guts, flesh & bone gibs
    for (let i = this.gibs.length - 1; i >= 0; i--) {
      const g = this.gibs[i];
      g.wx += g.vx * dt;
      g.wy += g.vy * dt;
      g.wz += g.vz * dt;
      g.vz -= GRAVITY * dt;
      g.rot += g.vrot * dt;

      // Trail blood droplets in flight
      g.dripCd -= dt;
      if (g.dripCd <= 0) {
        g.dripCd = 0.08 + Math.random() * 0.06;
        this.pushDroplet({
          wx: g.wx,
          wy: g.wy,
          wz: Math.max(1, g.wz),
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          vz: 2,
          color: '#850910',
          size: 1,
          heavy: false,
          life: 0.6
        });
      }

      if (g.wz <= 0) {
        g.wz = 0;
        if (g.bounces < g.maxBounces) {
          g.bounces += 1;
          g.vz = Math.abs(g.vz) * 0.38;
          g.vx *= 0.56;
          g.vy *= 0.56;
          g.vrot *= 0.6;
          this.stampPool(g.wx, g.wy, 4, 2, '#61060b', 0.88);
          this.stampStreak(g.wx, g.wy, g.vx, g.vy, 5);
          this.pushCrown(g.wx, g.wy, 5, '#850910');
        } else {
          this.stampSettledGib(g);
          this.gibs.splice(i, 1);
        }
      }
    }

    // Floor splash crowns
    for (let i = this.splashCrowns.length - 1; i >= 0; i--) {
      this.splashCrowns[i].life -= dt;
      if (this.splashCrowns[i].life <= 0) this.splashCrowns.splice(i, 1);
    }
  }

  renderFloorStains(ctx) {
    if (this.stainCanvas) {
      ctx.drawImage(this.stainCanvas, 0, 0, 640, 360);
    }
  }

  renderAirborne(ctx) {
    // Pixel splash crowns erupting on impact
    for (const cr of this.splashCrowns) {
      const p = worldToScreen(cr.wx, cr.wy, this.originX, this.originY);
      const t = 1 - cr.life / cr.maxLife;
      const spread = cr.size * (0.4 + t * 0.9);
      const h = Math.round(cr.size * (1 - t) * 1.15);
      ctx.fillStyle = cr.color;
      ctx.fillRect(Math.round(p.x - spread), Math.round(p.y - h), 2, Math.max(1, h));
      ctx.fillRect(Math.round(p.x + spread - 1), Math.round(p.y - h), 2, Math.max(1, h));
      ctx.fillRect(Math.round(p.x - 1), Math.round(p.y - h - 2), 2, 2);
      ctx.fillStyle = '#420307';
      ctx.fillRect(Math.round(p.x - spread * 0.5), Math.round(p.y - Math.max(1, h * 0.6)), 2, 2);
      ctx.fillRect(Math.round(p.x + spread * 0.4), Math.round(p.y - Math.max(1, h * 0.6)), 2, 2);
    }

    // Airborne blood droplets with motion smear
    for (const d of this.droplets) {
      const p = worldToScreen(d.wx, d.wy, this.originX, this.originY, d.wz);
      const px = Math.round(p.x);
      const py = Math.round(p.y);
      ctx.fillStyle = '#260104';
      ctx.fillRect(px - 1, py - 1, d.size + 1, d.size + 1);
      ctx.fillStyle = d.color;
      ctx.fillRect(px, py, d.size, d.size);
      // Motion streak tail
      if (d.heavy || Math.abs(d.vz) > 25) {
        const tailY = d.vz > 0 ? d.size : -2;
        ctx.fillStyle = '#850910';
        ctx.fillRect(px, py + tailY, Math.max(1, d.size - 1), 2);
      }
    }

    // Bouncing chunky flesh, guts & bone gibs
    for (const g of this.gibs) {
      const p = worldToScreen(g.wx, g.wy, this.originX, this.originY, g.wz);
      const px = Math.round(p.x);
      const py = Math.round(p.y);
      if (g.kind === 'bone') {
        ctx.fillStyle = '#260104';
        ctx.fillRect(px - 3, py - 2, 7, 4);
        ctx.fillStyle = '#d8cbb4';
        ctx.fillRect(px - 2, py - 1, 5, 2);
        ctx.fillStyle = '#850910';
        ctx.fillRect(px + 1, py - 1, 2, 1);
      } else if (g.kind === 'gut_ribbon') {
        const flip = Math.sin(g.rot) >= 0 ? 1 : -1;
        ctx.fillStyle = '#260104';
        ctx.fillRect(px - 4, py - 2, 8, 5);
        ctx.fillStyle = '#8f1f28';
        ctx.fillRect(px - 3, py - 1, 4, 2);
        ctx.fillRect(px - 1, py + flip, 4, 2);
        ctx.fillStyle = '#b53841';
        ctx.fillRect(px - 2, py - 1, 2, 1);
      } else {
        ctx.fillStyle = '#260104';
        ctx.fillRect(px - 3, py - 3, 6, 6);
        ctx.fillStyle = g.color;
        ctx.fillRect(px - 2, py - 2, 4, 4);
        ctx.fillStyle = '#b53841';
        ctx.fillRect(px - 2, py - 2, 2, 2);
      }
    }
  }
}
