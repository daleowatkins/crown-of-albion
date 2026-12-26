import { ARMOURS } from '../data/upgrades.js';

export class AleMiniGame {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.reset();
  }

  reset() {
    this.time = 0;
    this.angle = 0;       // -1 (left spill) .. +1 (right spill)
    this.angVel = 0;
    this.aleLeft = 100;   // 100 -> 0
    this.integrity = 100; // 100 -> 0
    this.drinking = false;
    this.finished = false;
    this.keys = new Set();
    this.mouseBias = 0;
    this.touchSteer = 0;
    this.touchDrinking = false;
    this.spills = [];
    this.nudgeTimer = 1.1;
    this.callout = '';
    this.calloutTimer = 0;
  }

  enter(run, town) {
    this.run = run;
    this.town = town;
    this.reset();
  }

  onKeyDown(code) {
    this.keys.add(code);
    if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
      this.drinking = true;
    }
  }

  onKeyUp(code) {
    this.keys.delete(code);
    if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
      this.drinking = this.keys.has('Space') || this.keys.has('KeyW') || this.keys.has('ArrowUp');
    }
  }

  onMouseMove(mx) {
    this.mouseBias = Math.max(-1, Math.min(1, (mx - 320) / 180));
  }

  onMouseDown(button) {
    if (button === 0) this.drinking = true;
  }

  onMouseUp() {
    this.drinking = this.keys.has('Space') || this.keys.has('KeyW') || this.keys.has('ArrowUp');
  }

  setTouchSteer(val) {
    this.touchSteer = Math.max(-1, Math.min(1, Number(val) || 0));
  }

  setTouchDrinking(flag) {
    this.touchDrinking = Boolean(flag);
  }

  update(dt) {
    this.time += dt;
    if (this.calloutTimer > 0) {
      this.calloutTimer -= dt;
      if (this.calloutTimer <= 0) this.callout = '';
    }

    // Update falling ale splash droplets
    for (let i = this.spills.length - 1; i >= 0; i--) {
      const s = this.spills[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 220 * dt;
      s.life -= dt;
      if (s.life <= 0) this.spills.splice(i, 1);
    }

    if (this.finished) return;

    // Player steering input (A/D, Arrows, touch steer, or subtle mouse tilt)
    let steer = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) steer -= 1.65;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) steer += 1.65;
    if (steer === 0) {
      steer = this.touchSteer !== 0 ? this.touchSteer * 1.65 : this.mouseBias * 0.95;
    }

    const isDrinking = this.drinking || this.touchDrinking;

    // Tavern sway & drunken nudges (stronger while tipping to drink!)
    this.nudgeTimer -= dt;
    if (this.nudgeTimer <= 0) {
      this.nudgeTimer = 0.7 + Math.random() * 0.9;
      this.angVel += (Math.random() - 0.5) * (isDrinking ? 2.0 : 1.3);
    }

    const sway = Math.sin(this.time * 2.2) * (isDrinking ? 0.55 : 0.25);
    this.angVel += (steer * 2.6 + sway + this.angle * 0.95) * dt;
    this.angVel *= Math.pow(0.28, dt);
    this.angle += this.angVel * dt;
    if (this.angle < -1.1) { this.angle = -1.1; this.angVel = 0; }
    if (this.angle > 1.1) { this.angle = 1.1; this.angVel = 0; }

    if (isDrinking) {
      this.aleLeft = Math.max(0, this.aleLeft - 18.5 * dt);
    }

    // Spill check when tilted too far!
    if (Math.abs(this.angle) > 0.62) {
      const rate = (Math.abs(this.angle) - 0.56) * 52;
      this.integrity = Math.max(0, this.integrity - rate * dt);
      if (Math.random() < dt * 24) {
        const side = Math.sign(this.angle);
        this.spills.push({
          x: 320 + side * 48,
          y: 205,
          vx: side * (35 + Math.random() * 65),
          vy: -15 - Math.random() * 35,
          col: Math.random() > 0.35 ? '#d9a441' : '#f5ead3',
          size: 3 + Math.random() * 3,
          life: 0.9
        });
      }
      if (this.callout !== 'SPILLING!') {
        this.callout = 'SPILLING!';
        this.calloutTimer = 0.4;
      }
    }

    if (this.aleLeft <= 0 || this.integrity <= 0) {
      this.finished = true;
      const result = this.integrity >= 70 ? 'perfect' : (this.integrity > 0 ? 'good' : 'spilled');
      this.callbacks.onComplete?.(result, Math.round(this.integrity));
    }
  }

  render(ctx) {
    // Moody candlelit close-up tavern background
    const bg = ctx.createRadialGradient(320, 140, 20, 320, 180, 380);
    bg.addColorStop(0, '#473022');
    bg.addColorStop(0.55, '#211512');
    bg.addColorStop(1, '#090608');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 640, 360);

    // Timber wall beams & glowing tavern candle behind knight
    ctx.fillStyle = '#170f0c';
    ctx.fillRect(110, 0, 14, 280);
    ctx.fillRect(516, 0, 14, 280);
    for (const cx of [172, 468]) {
      const fl = Math.sin(this.time * 10 + cx) * 4;
      ctx.fillStyle = 'rgba(255, 180, 64, 0.25)';
      ctx.beginPath(); ctx.arc(cx, 130, 40 + fl, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#dfd0b2'; ctx.fillRect(cx - 5, 138, 10, 38);
      ctx.fillStyle = '#ffbf4a'; ctx.beginPath(); ctx.arc(cx, 132, 6, 0, Math.PI * 2); ctx.fill();
    }

    // Front-facing HD Knight portrait!
    const a = ARMOURS[this.run?.armourTier || 0] || ARMOURS[0];
    const headBob = Math.sin(this.time * 3) * 2 + (this.drinking ? -8 : 0);

    // Broad shoulders / cloak
    const sg = ctx.createLinearGradient(200, 150, 440, 310);
    sg.addColorStop(0, a.primary);
    sg.addColorStop(1, '#1d161b');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(190, 300);
    ctx.quadraticCurveTo(215, 175, 320, 165);
    ctx.quadraticCurveTo(425, 175, 450, 300);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0e090c'; ctx.lineWidth = 4; ctx.stroke();

    // Pauldrons
    for (const s of [-1, 1]) {
      ctx.fillStyle = a.helm;
      ctx.beginPath();
      ctx.ellipse(320 + s * 92, 206, 36, 26, s * 0.2, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Knight's face / raised visor Gothic helm
    ctx.fillStyle = '#d4aa86';
    ctx.beginPath();
    ctx.ellipse(320, 128 + headBob, 42, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#120c10'; ctx.lineWidth = 3; ctx.stroke();

    // Determined eyes & slight brow furrow
    ctx.fillStyle = '#1c1310';
    ctx.beginPath();
    ctx.arc(304, 122 + headBob, 4, 0, Math.PI * 2);
    ctx.arc(336, 122 + headBob, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4f3526'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(294, 112 + headBob); ctx.lineTo(312, 115 + headBob);
    ctx.moveTo(346, 112 + headBob); ctx.lineTo(328, 115 + headBob); ctx.stroke();

    // Helm crown + raised visor plate
    ctx.fillStyle = a.helm;
    ctx.beginPath();
    ctx.moveTo(272, 128 + headBob);
    ctx.quadraticCurveTo(320, 56 + headBob, 368, 128 + headBob);
    ctx.lineTo(354, 108 + headBob);
    ctx.quadraticCurveTo(320, 92 + headBob, 286, 108 + headBob);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Raised visor
    ctx.fillStyle = '#b8c0c9';
    ctx.beginPath(); ctx.roundRect(280, 74 + headBob, 80, 26, 8); ctx.fill(); ctx.stroke();

    // Dark oak tavern tabletop foreground
    const tg = ctx.createLinearGradient(0, 268, 0, 360);
    tg.addColorStop(0, '#593b24');
    tg.addColorStop(1, '#26170e');
    ctx.fillStyle = tg;
    ctx.fillRect(0, 268, 640, 92);
    ctx.strokeStyle = '#140c08'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 268); ctx.lineTo(640, 268); ctx.stroke();

    // Huge foaming pewter TANKARD centered in front of the knight!
    ctx.save();
    ctx.translate(320, this.drinking ? 200 : 228);
    ctx.rotate(this.angle * 0.72);

    // Handle
    ctx.strokeStyle = '#6c737d'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(46, 0, 24, -1.2, 1.2); ctx.stroke();

    // Tankard body
    const pg = ctx.createLinearGradient(-44, 0, 44, 0);
    pg.addColorStop(0, '#4f555e'); pg.addColorStop(0.4, '#9aa2ad'); pg.addColorStop(1, '#3d424a');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.roundRect(-42, -52, 84, 96, 8); ctx.fill();
    ctx.strokeStyle = '#121014'; ctx.lineWidth = 3.5; ctx.stroke();

    // Iron bands
    ctx.fillStyle = '#2d3138';
    ctx.fillRect(-43, -34, 86, 8);
    ctx.fillRect(-43, 24, 86, 8);

    // Open rim showing sloshing amber ale + foam!
    const fillH = Math.max(0.1, this.aleLeft / 100);
    ctx.fillStyle = '#26160d';
    ctx.beginPath(); ctx.ellipse(0, -52, 40, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c98829';
    ctx.beginPath(); ctx.ellipse(this.angle * 8, -50 + (1 - fillH) * 8, 36 * Math.max(0.4, fillH), 11, 0, 0, Math.PI * 2); ctx.fill();
    // Foam bubbles
    ctx.fillStyle = '#f5ead3';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(i * 11 + this.angle * 10, -52 + Math.sin(this.time * 8 + i) * 2, 7, 0, Math.PI * 2); ctx.fill();
    }

    // Knight gauntlets gripping tankard
    ctx.fillStyle = a.helm;
    ctx.beginPath(); ctx.roundRect(-54, -14, 24, 34, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(30, -14, 24, 34, 8); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Falling golden ale spill droplets
    for (const s of this.spills) {
      ctx.fillStyle = s.col;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), Math.round(s.size), Math.round(s.size));
    }

    // Balance sweet-spot gauge bar
    const gx = 200;
    const gy = 304;
    ctx.fillStyle = 'rgba(14, 10, 12, 0.9)';
    ctx.fillRect(gx, gy, 240, 14);
    ctx.fillStyle = 'rgba(106, 181, 101, 0.45)';
    ctx.fillRect(gx + 60, gy + 2, 120, 10);
    ctx.strokeStyle = '#d4a64c'; ctx.lineWidth = 1.5; ctx.strokeRect(gx, gy, 240, 14);
    const markerX = gx + 120 + Math.max(-114, Math.min(114, this.angle * 114));
    ctx.fillStyle = Math.abs(this.angle) > 0.62 ? '#ff4d4d' : '#ffe899';
    ctx.fillRect(Math.round(markerX - 4), gy - 3, 8, 20);

    // Ale Remaining & Tankard Integrity meters
    ctx.font = 'bold 11px Courier New, monospace';
    ctx.fillStyle = '#dfd0b2';
    ctx.fillText(`ALE LEFT: ${Math.round(this.aleLeft)}%`, 200, 294);
    ctx.fillStyle = this.integrity < 40 ? '#e04f4f' : '#d4a64c';
    ctx.fillText(`KEPT: ${Math.round(this.integrity)}%`, 365, 294);

    if (this.callout) {
      ctx.font = 'bold 16px Georgia, serif';
      ctx.fillStyle = '#ff5e57';
      ctx.textAlign = 'center';
      ctx.fillText(this.callout, 320, 62);
      ctx.textAlign = 'left';
    }
  }
}
