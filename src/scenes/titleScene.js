import { worldToScreen } from '../engine/iso.js';

export class TitleScene {
  constructor(atlas) {
    this.atlas = atlas;
    this.time = 0;
    this.ash = [];
    for (let i = 0; i < 42; i++) {
      this.ash.push({ x: Math.random() * 640, y: Math.random() * 360, s: 0.6 + Math.random() * 1.1, p: Math.random() * Math.PI * 2 });
    }
  }

  enter() {
    this.time = 0;
  }

  update(dt) {
    this.time += dt;
    for (const a of this.ash) {
      a.x += Math.sin(this.time * 1.4 + a.p) * 14 * dt;
      a.y += 18 * a.s * dt;
      if (a.y > 365) { a.y = -6; a.x = Math.random() * 640; }
    }
  }

  render(ctx) {
    // Dark brooding ruined dusk/eclipse sky
    const grad = ctx.createLinearGradient(0, 0, 0, 240);
    grad.addColorStop(0, '#0c0a12');
    grad.addColorStop(0.55, '#261a24');
    grad.addColorStop(1, '#5c312c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 360);

    // Pale ash-shrouded eclipse moon
    ctx.fillStyle = 'rgba(220, 200, 185, 0.2)';
    ctx.beginPath(); ctx.arc(510, 62, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dfd0b8';
    ctx.beginPath(); ctx.arc(510, 62, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#18111b';
    ctx.beginPath(); ctx.arc(504, 59, 15, 0, Math.PI * 2); ctx.fill();

    // Jagged ruined distant spires
    ctx.fillStyle = '#17131a';
    ctx.beginPath();
    ctx.moveTo(0, 178);
    for (let x = 0; x <= 640; x += 22) {
      ctx.lineTo(x, 150 + Math.sin(x * 0.015) * 14 - ((x * 7) % 24));
    }
    ctx.lineTo(640, 360); ctx.lineTo(0, 360); ctx.closePath(); ctx.fill();

    // Dark ruined village diorama
    const ox = 320;
    const oy = 128;
    const size = 12;
    const waterFrame = Math.floor(this.time * 2) % 2 === 0 ? 'water0' : 'water1';
    for (let wy = 0; wy < size; wy++) {
      for (let wx = 0; wx < size; wx++) {
        let tile = (wx + wy) % 3 === 0 ? 'moor' : 'grass_rich';
        if (wy === 6 || wy === 7) tile = 'cobble_road';
        if (wx === 9 || wx === 10) tile = (wy === 6 || wy === 7) ? 'bridge' : waterFrame;
        const p = worldToScreen(wx, wy, ox, oy);
        ctx.drawImage(this.atlas.tiles[tile], Math.round(p.x - 16), Math.round(p.y));
      }
    }

    const af = Math.floor(this.time * 5) % 2;
    const props = [
      { wx: 2, wy: 2, id: 'cathedral_twin' },
      { wx: 5, wy: 1, id: 'dead_tree' },
      { wx: 6, wy: 3, id: 'ruined_tower' },
      { wx: 4, wy: 4, id: 'tavern_inn' },
      { wx: 1, wy: 5, id: 'gravestone' },
      { wx: 7, wy: 4, id: 'house_tudor_b' },
      { wx: 5.5, wy: 6.4, id: `bonfire${af}` },
      { wx: 2, wy: 8, id: 'dead_tree' },
      { wx: 3, wy: 9, id: `brazier${af}` },
      { wx: 7, wy: 9, id: 'rubble_pile' },
      { wx: 11, wy: 3, id: 'dead_tree' }
    ];
    props.sort((a, b) => (a.wx + a.wy) - (b.wx + b.wy));
    for (const pr of props) {
      const spr = this.atlas.buildings[pr.id];
      if (!spr) continue;
      const p = worldToScreen(pr.wx + 0.5, pr.wy + 0.5, ox, oy);
      if (pr.id.startsWith('bonfire')) {
        ctx.fillStyle = 'rgba(255, 160, 56, 0.28)';
        ctx.beginPath(); ctx.arc(p.x, p.y - 10, 32 + af * 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.drawImage(spr, Math.round(p.x - spr.width / 2), Math.round(p.y - spr.height + 6));
    }

    // HD Knight & Dark Destrier riding slowly past the bonfire
    const rideX = ((this.time * 0.9) % 10) + 1;
    const rp = worldToScreen(rideX, 6.75, ox, oy);
    const frame = Math.floor(this.time * 5) % 2;
    this.atlas.drawHdSprite(ctx, this.atlas.horses[2][frame], rp.x, rp.y, false, 6);
    this.atlas.drawHdSprite(ctx, this.atlas.getKnight(2, 2, frame), rp.x, rp.y - 16, false, 5);

    // Falling ash embers
    for (const a of this.ash) {
      ctx.fillStyle = a.s > 1.2 ? 'rgba(255, 180, 96, 0.65)' : 'rgba(210, 200, 190, 0.45)';
      ctx.fillRect(Math.round(a.x), Math.round(a.y), 2, 2);
    }

    // Heavy gothic vignette
    const vg = ctx.createRadialGradient(320, 180, 130, 320, 180, 390);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(5,3,8,0.68)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 640, 360);
  }
}
