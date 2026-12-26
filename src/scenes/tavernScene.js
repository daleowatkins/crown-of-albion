import {
  worldToScreen,
  screenToWorld,
  screenDirToWorld,
  clamp,
  dist
} from '../engine/iso.js';
import { getTownQuestOffer } from '../engine/state.js';

const ROOM_W = 11;
const ROOM_H = 10;
const ORIGIN_X = 320;
const ORIGIN_Y = 98;

export class TavernScene {
  constructor(atlas, callbacks = {}) {
    this.atlas = atlas;
    this.callbacks = callbacks;
    this.time = 0;
    this.keys = new Set();
    this.virtualMove = { x: 0, y: 0 };
    this.moveTarget = null;
    this.hoveredId = null;
    this.nearestId = null;
    this.player = { wx: 5.5, wy: 7.4, walkAnim: 0 };
    this.modalOpen = false;
    this.smoke = [];
    this.interactables = [
      { id: 'blacksmith', role: 'blacksmith', name: 'Blacksmith', sub: 'Weapons & Armour', wx: 1.8, wy: 2.8 },
      { id: 'keeper', role: 'keeper', name: 'Innkeeper', sub: 'Party & Warm Ale', wx: 5.2, wy: 2.6 },
      { id: 'ostler', role: 'ostler', name: 'Ostler', sub: 'Horse & Tack', wx: 9.0, wy: 2.9 },
      { id: 'stranger', role: 'stranger', name: 'Stranger', sub: 'Quests & Rumours', wx: 1.9, wy: 6.4 },
      { id: 'peddler', role: 'peddler', name: 'Peddler', sub: 'Relics & Curios', wx: 8.9, wy: 6.5 },
      { id: 'exit', role: 'exit', name: 'Exit Tavern', sub: 'Step Outside', wx: 5.5, wy: 9.2 }
    ];
    this.obstacles = [
      { wx: 4.5, wy: 5.1, r: 0.72 },
      { wx: 6.8, wy: 5.4, r: 0.72 }
    ];
  }

  enter(run, town) {
    this.run = run;
    this.town = town;
    this.time = 0;
    this.keys.clear();
    this.virtualMove = { x: 0, y: 0 };
    this.moveTarget = null;
    this.hoveredId = null;
    this.nearestId = null;
    this.player = { wx: 5.5, wy: 7.6, walkAnim: 0 };
    this.smoke = [];
    this.modalOpen = false;
    this.interactables[1].name = town.tavern?.keeper || 'Innkeeper';
  }

  setModalOpen(open) {
    this.modalOpen = Boolean(open);
    if (this.modalOpen) {
      this.keys.clear();
      this.virtualMove = { x: 0, y: 0 };
      this.moveTarget = null;
    }
  }

  setVirtualMove(x, y) {
    this.virtualMove.x = Number(x) || 0;
    this.virtualMove.y = Number(y) || 0;
  }

  getNearestInteractable() {
    if (!this.nearestId) return null;
    return this.interactables.find((x) => x.id === this.nearestId) || null;
  }

  triggerNearestInteract() {
    if (this.modalOpen) return;
    if (this.nearestId) this.callbacks.onInteract?.(this.nearestId);
  }

  onKeyDown(code) {
    if (this.modalOpen) return;
    this.keys.add(code);
    if (code === 'KeyE' || code === 'Enter' || code === 'Space') {
      if (this.nearestId) this.callbacks.onInteract?.(this.nearestId);
    }
  }

  onKeyUp(code) {
    this.keys.delete(code);
  }

  findInteractableAt(sx, sy) {
    let best = null;
    let bestD = 34;
    for (const npc of this.interactables) {
      const p = worldToScreen(npc.wx, npc.wy, ORIGIN_X, ORIGIN_Y);
      const d = Math.hypot(sx - p.x, sy - (npc.id === 'exit' ? p.y - 10 : p.y - 18));
      if (d < bestD) { bestD = d; best = npc; }
    }
    return best;
  }

  onMouseMove(sx, sy) {
    if (this.modalOpen) return;
    const hit = this.findInteractableAt(sx, sy);
    this.hoveredId = hit ? hit.id : null;
  }

  onMouseDown(sx, sy, button) {
    if (this.modalOpen || button !== 0) return;
    const hit = this.findInteractableAt(sx, sy);
    if (hit) {
      if (dist(this.player.wx, this.player.wy, hit.wx, hit.wy) <= 2.2) {
        this.callbacks.onInteract?.(hit.id);
      } else {
        this.moveTarget = { wx: hit.wx, wy: hit.wy + (hit.id === 'exit' ? -0.4 : 0.7), interactId: hit.id };
      }
      return;
    }
    const { wx, wy } = screenToWorld(sx, sy, ORIGIN_X, ORIGIN_Y);
    this.moveTarget = { wx: clamp(wx, 0.9, ROOM_W - 0.9), wy: clamp(wy, 1.8, ROOM_H - 0.5), interactId: null };
  }

  resolveCollisions(nx, ny) {
    let wx = clamp(nx, 0.9, ROOM_W - 0.9);
    let wy = clamp(ny, 2.0, ROOM_H - 0.45);
    for (const ob of this.obstacles) {
      const dx = wx - ob.wx;
      const dy = wy - ob.wy;
      const d = Math.hypot(dx, dy);
      if (d < ob.r + 0.3 && d > 1e-4) {
        wx += (dx / d) * (ob.r + 0.3 - d);
        wy += (dy / d) * (ob.r + 0.3 - d);
      }
    }
    return { wx, wy };
  }

  update(dt) {
    this.time += dt;
    if (Math.random() < dt * 7) {
      this.smoke.push({ x: 320 + (Math.random() - 0.5) * 28, y: 120 + Math.random() * 14, vx: (Math.random() - 0.5) * 8, vy: -14 - Math.random() * 10, life: 1.1 });
    }
    for (let i = this.smoke.length - 1; i >= 0; i--) {
      const s = this.smoke[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) this.smoke.splice(i, 1);
    }

    if (this.modalOpen) return;

    let dx = 0;
    let dy = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) dx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) dx += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) dy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) dy += 1;
    if (dx === 0 && dy === 0 && (this.virtualMove.x !== 0 || this.virtualMove.y !== 0)) {
      dx = this.virtualMove.x;
      dy = this.virtualMove.y;
    }

    const speed = 3.45;
    if (dx !== 0 || dy !== 0) {
      this.moveTarget = null;
      const dir = screenDirToWorld(dx, dy);
      const next = this.resolveCollisions(this.player.wx + dir.x * speed * dt, this.player.wy + dir.y * speed * dt);
      this.player.wx = next.wx;
      this.player.wy = next.wy;
      this.player.walkAnim += dt * 7;
    } else if (this.moveTarget) {
      const d = dist(this.player.wx, this.player.wy, this.moveTarget.wx, this.moveTarget.wy);
      if (d < 0.25 || (this.moveTarget.interactId && d < 1.35)) {
        const hitId = this.moveTarget.interactId;
        this.moveTarget = null;
        this.player.walkAnim = 0;
        if (hitId) this.callbacks.onInteract?.(hitId);
      } else {
        const next = this.resolveCollisions(
          this.player.wx + ((this.moveTarget.wx - this.player.wx) / d) * speed * dt,
          this.player.wy + ((this.moveTarget.wy - this.player.wy) / d) * speed * dt
        );
        this.player.wx = next.wx;
        this.player.wy = next.wy;
        this.player.walkAnim += dt * 7;
      }
    } else {
      this.player.walkAnim = 0;
    }

    let nearest = null;
    let nearestD = 2.1;
    for (const npc of this.interactables) {
      const d = dist(this.player.wx, this.player.wy, npc.wx, npc.wy);
      if (d < nearestD) { nearestD = d; nearest = npc.id; }
    }
    this.nearestId = nearest;
  }

  renderBackWalls(ctx) {
    // Deep moody void outside tavern walls
    ctx.fillStyle = '#09070b';
    ctx.fillRect(0, 0, 640, 360);

    const wallH = 62;
    const thick = 8;

    // NW back wall (wy = 0): stone wainscot + soot plaster + Tudor oak beams + leaded windows
    for (let wx = 0; wx < ROOM_W; wx++) {
      const p0 = worldToScreen(wx, 0, ORIGIN_X, ORIGIN_Y);
      const p1 = worldToScreen(wx + 1, 0, ORIGIN_X, ORIGIN_Y);

      // Upper soot-stained plaster wall
      ctx.fillStyle = wx % 2 === 0 ? '#4d3d33' : '#45362d';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p1.x, p1.y - wallH);
      ctx.lineTo(p0.x, p0.y - wallH);
      ctx.closePath();
      ctx.fill();

      // Lower stone wainscoting
      ctx.fillStyle = wx % 2 === 0 ? '#363338' : '#2f2d32';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p1.x, p1.y - 18);
      ctx.lineTo(p0.x, p0.y - 18);
      ctx.closePath();
      ctx.fill();

      // Oak vertical & diagonal Tudor beams + top cap
      ctx.strokeStyle = '#1f140d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p0.x, p0.y - wallH);
      ctx.moveTo(p0.x, p0.y - 18);
      ctx.lineTo(p1.x, p1.y - 18);
      ctx.moveTo(p0.x, p0.y - 42);
      ctx.lineTo(p1.x, p1.y - 42);
      ctx.stroke();

      // Top beam cap thickness
      ctx.fillStyle = '#241811';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y - wallH);
      ctx.lineTo(p1.x, p1.y - wallH);
      ctx.lineTo(p1.x - 4, p1.y - wallH - thick * 0.5);
      ctx.lineTo(p0.x - 4, p0.y - wallH - thick * 0.5);
      ctx.closePath();
      ctx.fill();

      // Deeply recessed glowing leaded Gothic windows
      if (wx === 2 || wx === 7) {
        const mx = (p0.x + p1.x) / 2;
        const my = (p0.y + p1.y) / 2 - 36;
        ctx.fillStyle = '#1a120e';
        ctx.fillRect(Math.round(mx - 6), Math.round(my - 9), 12, 16);
        ctx.fillStyle = '#1f2b3d';
        ctx.fillRect(Math.round(mx - 4), Math.round(my - 7), 8, 12);
        ctx.fillStyle = 'rgba(255, 198, 92, 0.5)';
        ctx.fillRect(Math.round(mx - 4), Math.round(my - 2), 8, 7);
        ctx.fillStyle = '#1a120e';
        ctx.fillRect(Math.round(mx), Math.round(my - 7), 1, 12);
      }

      // Iron wall sconce torches
      if (wx === 1 || wx === 6 || wx === 9) {
        const mx = (p0.x + p1.x) / 2;
        const my = (p0.y + p1.y) / 2 - 28;
        ctx.fillStyle = 'rgba(255, 168, 60, 0.25)';
        ctx.beginPath();
        ctx.arc(mx, my, 16 + Math.sin(this.time * 8 + wx) * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffbf4a';
        ctx.fillRect(Math.round(mx - 1), Math.round(my - 2), 3, 4);
      }
    }

    // NE back wall (wx = 0): darker shaded Tudor timber wall
    for (let wy = 0; wy < ROOM_H; wy++) {
      const p0 = worldToScreen(0, wy, ORIGIN_X, ORIGIN_Y);
      const p1 = worldToScreen(0, wy + 1, ORIGIN_X, ORIGIN_Y);

      ctx.fillStyle = wy % 2 === 0 ? '#3d2f27' : '#362922';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p1.x, p1.y - wallH);
      ctx.lineTo(p0.x, p0.y - wallH);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = wy % 2 === 0 ? '#2b282d' : '#262328';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p1.x, p1.y - 18);
      ctx.lineTo(p0.x, p0.y - 18);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#18100a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p0.x, p0.y - wallH);
      ctx.moveTo(p0.x, p0.y - 18);
      ctx.lineTo(p1.x, p1.y - 18);
      ctx.moveTo(p0.x, p0.y - 42);
      ctx.lineTo(p1.x, p1.y - 42);
      ctx.stroke();

      // Top beam cap
      ctx.fillStyle = '#1c120d';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y - wallH);
      ctx.lineTo(p1.x, p1.y - wallH);
      ctx.lineTo(p1.x + 4, p1.y - wallH - thick * 0.5);
      ctx.lineTo(p0.x + 4, p0.y - wallH - thick * 0.5);
      ctx.closePath();
      ctx.fill();

      // Mounted weathered shields & windows
      if (wy === 3 || wy === 7) {
        const mx = (p0.x + p1.x) / 2;
        const my = (p0.y + p1.y) / 2 - 36;
        ctx.fillStyle = '#1a120e';
        ctx.fillRect(Math.round(mx - 6), Math.round(my - 9), 12, 16);
        ctx.fillStyle = '#ffab42';
        ctx.globalAlpha = 0.55;
        ctx.fillRect(Math.round(mx - 4), Math.round(my - 7), 8, 12);
        ctx.globalAlpha = 1;
      } else if (wy === 5) {
        const mx = (p0.x + p1.x) / 2;
        const my = (p0.y + p1.y) / 2 - 34;
        ctx.fillStyle = '#6e1d20';
        ctx.beginPath();
        ctx.arc(mx, my, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c99c49';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
  }

  renderFrontCutawayWalls(ctx) {
    // Low cutaway stone/oak walls along SW (wx = ROOM_W) and SE (wy = ROOM_H) so the room feels 4-walled!
    const lowH = 11;
    // SE front-left edge (wy = ROOM_H)
    for (let wx = 0; wx < ROOM_W; wx++) {
      if (wx === 5) continue; // doorway opening!
      const p0 = worldToScreen(wx, ROOM_H, ORIGIN_X, ORIGIN_Y);
      const p1 = worldToScreen(wx + 1, ROOM_H, ORIGIN_X, ORIGIN_Y);
      ctx.fillStyle = '#29211d';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p1.x, p1.y - lowH);
      ctx.lineTo(p0.x, p0.y - lowH);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#47362b';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y - lowH);
      ctx.lineTo(p1.x, p1.y - lowH);
      ctx.lineTo(p1.x - 3, p1.y - lowH - 3);
      ctx.lineTo(p0.x - 3, p0.y - lowH - 3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#120c09';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // SW front-right edge (wx = ROOM_W)
    for (let wy = 0; wy < ROOM_H; wy++) {
      const p0 = worldToScreen(ROOM_W, wy, ORIGIN_X, ORIGIN_Y);
      const p1 = worldToScreen(ROOM_W, wy + 1, ORIGIN_X, ORIGIN_Y);
      ctx.fillStyle = '#211a17';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p1.x, p1.y - lowH);
      ctx.lineTo(p0.x, p0.y - lowH);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3b2d24';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y - lowH);
      ctx.lineTo(p1.x, p1.y - lowH);
      ctx.lineTo(p1.x + 3, p1.y - lowH - 3);
      ctx.lineTo(p0.x + 3, p0.y - lowH - 3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#120c09';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  render(ctx) {
    this.renderBackWalls(ctx);

    const rugTile = this.town?.layout?.tavernStyle?.rug || 'rug_crimson';
    for (let wy = 0; wy < ROOM_H; wy++) {
      for (let wx = 0; wx < ROOM_W; wx++) {
        let tile = 'plank_floor';
        if (wy <= 1 && wx >= 3 && wx <= 6) tile = 'hearth_tile';
        else if (wx >= 3 && wx <= 7 && wy >= 4 && wy <= 6) tile = rugTile;
        else if (wx >= 8 && wy <= 3) tile = 'mud';
        else if (wx <= 2 && wy <= 3) tile = 'hearth_tile';
        const p = worldToScreen(wx, wy, ORIGIN_X, ORIGIN_Y);
        ctx.drawImage(this.atlas.tiles[tile], Math.round(p.x - 16), Math.round(p.y));
      }
    }

    // Warm flickering hearth firelight pool
    const fp = worldToScreen(5.0, 1.3, ORIGIN_X, ORIGIN_Y);
    const flicker = 0.28 + Math.sin(this.time * 9) * 0.05;
    const rad = ctx.createRadialGradient(fp.x, fp.y, 4, fp.x, fp.y, 110);
    rad.addColorStop(0, `rgba(255, 178, 72, ${flicker})`);
    rad.addColorStop(1, 'rgba(255, 110, 30, 0)');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(fp.x, fp.y, 110, 0, Math.PI * 2);
    ctx.fill();

    if (this.moveTarget && !this.modalOpen) {
      const mp = worldToScreen(this.moveTarget.wx, this.moveTarget.wy, ORIGIN_X, ORIGIN_Y);
      ctx.strokeStyle = 'rgba(212, 166, 76, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(mp.x, mp.y, 9 + Math.sin(this.time * 8) * 2, 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const animFrame = Math.floor(this.time * 2.5) % 2;
    const fireFrame = Math.floor(this.time * 6) % 2;
    const drawList = [];

    const addProp = (wx, wy, id, offY = 6) => {
      const spr = this.atlas.buildings[id];
      if (!spr) return;
      drawList.push({
        sort: wx + wy,
        draw: () => {
          const p = worldToScreen(wx, wy, ORIGIN_X, ORIGIN_Y);
          ctx.drawImage(spr, Math.round(p.x - spr.width / 2), Math.round(p.y - spr.height + offY));
        }
      });
    };

    addProp(4.8, 0.9, `tavern_fireplace${fireFrame}`, 8);
    addProp(5.2, 2.0, 'tavern_bar', 8);
    addProp(1.2, 1.8, 'anvil_bench', 8);
    addProp(0.9, 5.2, 'barrel_stack', 6);
    addProp(9.8, 5.6, 'barrel_stack', 6);
    addProp(4.5, 5.1, 'tavern_table', 8);
    addProp(6.8, 5.4, 'tavern_table', 8);
    addProp(1.0, 6.2, 'lantern', 4);
    addProp(9.8, 6.2, 'lantern', 4);
    addProp(5.5, 9.4, 'oak_exit_door', 6);

    // HD Horse inside attached stables bay
    drawList.push({
      sort: 9.5 + 1.8,
      draw: () => {
        const hp = worldToScreen(9.5, 1.9, ORIGIN_X, ORIGIN_Y);
        this.atlas.drawHdSprite(ctx, this.atlas.horses[this.run.horseTier]?.[animFrame] || this.atlas.horses[0][0], hp.x, hp.y, false, 6);
      }
    });

    // HD Fighting Party around hearth
    const partySpots = [[3.5, 4.9], [7.8, 5.2], [5.5, 6.2]];
    this.run.party.forEach((comp, idx) => {
      const sp = partySpots[idx];
      if (!sp) return;
      drawList.push({
        sort: sp[0] + sp[1],
        draw: () => {
          const cp = worldToScreen(sp[0], sp[1], ORIGIN_X, ORIGIN_Y);
          this.atlas.drawHdSprite(ctx, this.atlas.companions[comp.classId]?.[animFrame], cp.x, cp.y, false, 5);
        }
      });
    });

    // HD NPCs
    const questOffer = getTownQuestOffer(this.run, this.town.id);
    for (const npc of this.interactables) {
      if (npc.id === 'exit') continue;
      drawList.push({
        sort: npc.wx + npc.wy,
        draw: () => {
          const np = worldToScreen(npc.wx, npc.wy, ORIGIN_X, ORIGIN_Y);
          const isHot = npc.id === this.hoveredId || npc.id === this.nearestId;
          if (isHot) {
            ctx.strokeStyle = '#d4a64c';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(np.x, np.y + 1, 14, 7, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          this.atlas.drawHdSprite(ctx, this.atlas.npcs[npc.role]?.[animFrame], np.x, np.y, false, 5);

          if (npc.id === 'stranger' && (questOffer.kind === 'offer' || questOffer.kind === 'turn_in')) {
            const bob = Math.sin(this.time * 6) * 2;
            const sym = questOffer.kind === 'turn_in' ? '?' : '!';
            ctx.fillStyle = '#0f0c11';
            ctx.fillRect(Math.round(np.x - 5), Math.round(np.y - 54 + bob), 10, 12);
            ctx.fillStyle = questOffer.kind === 'turn_in' ? '#6ab565' : '#f8d46c';
            ctx.font = 'bold 11px Courier New, monospace';
            ctx.textAlign = 'center';
            ctx.fillText(sym, Math.round(np.x), Math.round(np.y - 44 + bob));
            ctx.textAlign = 'left';
          }
        }
      });
    }

    // HD Player Knight
    drawList.push({
      sort: this.player.wx + this.player.wy,
      draw: () => {
        const kp = worldToScreen(this.player.wx, this.player.wy, ORIGIN_X, ORIGIN_Y);
        const f = this.player.walkAnim > 0 ? Math.floor(this.player.walkAnim) % 2 : 0;
        this.atlas.drawHdSprite(ctx, this.atlas.getKnight(this.run.armourTier, this.run.weaponTier, f), kp.x, kp.y, false, 5);
      }
    });

    drawList.sort((a, b) => a.sort - b.sort);
    for (const item of drawList) item.draw();

    // Front cutaway walls framing the enclosed 4-walled room!
    this.renderFrontCutawayWalls(ctx);

    // Floating labels
    ctx.font = 'bold 8px Courier New, monospace';
    ctx.textAlign = 'center';
    for (const npc of this.interactables) {
      const np = worldToScreen(npc.wx, npc.wy, ORIGIN_X, ORIGIN_Y);
      const isActive = npc.id === this.nearestId || npc.id === this.hoveredId;
      const ly = npc.id === 'exit' ? np.y - 28 : np.y - 40;
      const text = isActive ? `[E] ${npc.name}` : npc.name;
      const tw = ctx.measureText(text).width;
      ctx.fillStyle = isActive ? 'rgba(42, 26, 14, 0.96)' : 'rgba(12, 9, 10, 0.78)';
      ctx.fillRect(Math.round(np.x - tw / 2 - 3), Math.round(ly - 8), tw + 6, 11);
      ctx.strokeStyle = isActive ? '#d4a64c' : '#5c4637';
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(np.x - tw / 2 - 3) + 0.5, Math.round(ly - 8) + 0.5, tw + 5, 10);
      ctx.fillStyle = isActive ? '#ffe899' : '#dfd0b2';
      ctx.fillText(text, Math.round(np.x), Math.round(ly));
    }
    ctx.textAlign = 'left';

    for (const s of this.smoke) {
      ctx.fillStyle = `rgba(255, 198, 98, ${Math.max(0, s.life * 0.55)})`;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 2, 2);
    }

    // Grim atmospheric vignette
    const vg = ctx.createRadialGradient(320, 180, 140, 320, 180, 385);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(4,3,6,0.52)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 640, 360);
  }
}
