import {
  worldToScreen,
  screenToWorld,
  screenDirToWorld,
  clamp,
  dist
} from '../engine/iso.js';
import { getTownQuestOffer } from '../engine/state.js';

const ROOM_W = 10;
const ROOM_H = 8;
const ORIGIN_X = 320;
const ORIGIN_Y = 106;

export class InteriorScene {
  constructor(atlas, callbacks = {}) {
    this.atlas = atlas;
    this.callbacks = callbacks;
    this.time = 0;
    this.keys = new Set();
    this.virtualMove = { x: 0, y: 0 };
    this.moveTarget = null;
    this.hoveredId = null;
    this.nearestId = null;
    this.modalOpen = false;
    this.player = { wx: 5.0, wy: 6.4, walkAnim: 0 };
    this.interactables = [];
  }

  enter(run, town, interiorDef) {
    this.run = run;
    this.town = town;
    this.def = interiorDef;
    this.time = 0;
    this.keys.clear();
    this.virtualMove = { x: 0, y: 0 };
    this.moveTarget = null;
    this.hoveredId = null;
    this.nearestId = null;
    this.modalOpen = false;
    this.player = { wx: 5.0, wy: 6.4, walkAnim: 0 };
    this.rebuildInteractables();
  }

  rebuildInteractables() {
    this.interactables = [
      { id: 'stranger', label: this.def.strangerName || 'Hidden Stranger', kind: 'stranger', wx: 2.2, wy: 3.1 },
      { id: 'exit', label: 'Exit to Street', kind: 'exit', wx: 5.0, wy: 7.4 }
    ];
    for (const orb of this.def.lootOrbs || []) {
      if (!this.run.collectedLoot?.includes(orb.id)) {
        this.interactables.push({
          id: orb.id,
          label: orb.label || 'Fallen Relic',
          kind: 'loot',
          reward: orb.reward,
          wx: orb.wx,
          wy: orb.wy
        });
      }
    }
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
    const it = this.getNearestInteractable();
    if (it) this.callbacks.onInteract?.(it);
  }

  onKeyDown(code) {
    if (this.modalOpen) return;
    this.keys.add(code);
    if (code === 'KeyE' || code === 'Enter' || code === 'Space') {
      if (this.nearestId) {
        const it = this.interactables.find((x) => x.id === this.nearestId);
        if (it) this.callbacks.onInteract?.(it);
      }
    }
  }

  onKeyUp(code) {
    this.keys.delete(code);
  }

  findAt(sx, sy) {
    let best = null;
    let bestD = 32;
    for (const it of this.interactables) {
      const p = worldToScreen(it.wx, it.wy, ORIGIN_X, ORIGIN_Y);
      const d = Math.hypot(sx - p.x, sy - (p.y - 12));
      if (d < bestD) { bestD = d; best = it; }
    }
    return best;
  }

  onMouseMove(sx, sy) {
    if (this.modalOpen) return;
    const hit = this.findAt(sx, sy);
    this.hoveredId = hit ? hit.id : null;
  }

  onMouseDown(sx, sy, button) {
    if (this.modalOpen || button !== 0) return;
    const hit = this.findAt(sx, sy);
    if (hit) {
      if (dist(this.player.wx, this.player.wy, hit.wx, hit.wy) <= 2.0) {
        this.callbacks.onInteract?.(hit);
      } else {
        this.moveTarget = { wx: hit.wx, wy: hit.wy + 0.5, interactId: hit.id };
      }
      return;
    }
    const { wx, wy } = screenToWorld(sx, sy, ORIGIN_X, ORIGIN_Y);
    this.moveTarget = { wx: clamp(wx, 0.9, ROOM_W - 0.9), wy: clamp(wy, 1.5, ROOM_H - 0.4), interactId: null };
  }

  update(dt) {
    this.time += dt;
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

    const speed = 3.4;
    if (dx !== 0 || dy !== 0) {
      this.moveTarget = null;
      const dir = screenDirToWorld(dx, dy);
      this.player.wx = clamp(this.player.wx + dir.x * speed * dt, 0.9, ROOM_W - 0.9);
      this.player.wy = clamp(this.player.wy + dir.y * speed * dt, 1.6, ROOM_H - 0.4);
      this.player.walkAnim += dt * 7;
    } else if (this.moveTarget) {
      const d = dist(this.player.wx, this.player.wy, this.moveTarget.wx, this.moveTarget.wy);
      if (d < 0.25 || (this.moveTarget.interactId && d < 1.25)) {
        const hitId = this.moveTarget.interactId;
        this.moveTarget = null;
        this.player.walkAnim = 0;
        if (hitId) {
          const it = this.interactables.find((x) => x.id === hitId);
          if (it) this.callbacks.onInteract?.(it);
        }
      } else {
        this.player.wx = clamp(this.player.wx + ((this.moveTarget.wx - this.player.wx) / d) * speed * dt, 0.9, ROOM_W - 0.9);
        this.player.wy = clamp(this.player.wy + ((this.moveTarget.wy - this.player.wy) / d) * speed * dt, 1.6, ROOM_H - 0.4);
        this.player.walkAnim += dt * 7;
      }
    } else {
      this.player.walkAnim = 0;
    }

    let nearest = null;
    let nearestD = 2.0;
    for (const it of this.interactables) {
      const d = dist(this.player.wx, this.player.wy, it.wx, it.wy);
      if (d < nearestD) { nearestD = d; nearest = it.id; }
    }
    this.nearestId = nearest;
  }

  render(ctx) {
    ctx.fillStyle = '#07060a';
    ctx.fillRect(0, 0, 640, 360);

    const wallH = 58;
    // Tall back NW stone walls
    for (let wx = 0; wx < ROOM_W; wx++) {
      const p0 = worldToScreen(wx, 0, ORIGIN_X, ORIGIN_Y);
      const p1 = worldToScreen(wx + 1, 0, ORIGIN_X, ORIGIN_Y);
      ctx.fillStyle = wx % 2 === 0 ? '#383840' : '#303038';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p1.x, p1.y - wallH); ctx.lineTo(p0.x, p0.y - wallH);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#18181f'; ctx.lineWidth = 1.5; ctx.stroke();
      if (wx === 2 || wx === 7) {
        const mx = (p0.x + p1.x) / 2;
        const my = (p0.y + p1.y) / 2 - 28;
        ctx.fillStyle = 'rgba(255, 168, 60, 0.25)';
        ctx.beginPath(); ctx.arc(mx, my, 18 + Math.sin(this.time * 7 + wx) * 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffbf4a'; ctx.fillRect(Math.round(mx - 1), Math.round(my - 2), 3, 5);
      }
    }
    // Tall back NE stone walls
    for (let wy = 0; wy < ROOM_H; wy++) {
      const p0 = worldToScreen(0, wy, ORIGIN_X, ORIGIN_Y);
      const p1 = worldToScreen(0, wy + 1, ORIGIN_X, ORIGIN_Y);
      ctx.fillStyle = wy % 2 === 0 ? '#2b2b33' : '#24242b';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p1.x, p1.y - wallH); ctx.lineTo(p0.x, p0.y - wallH);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#121217'; ctx.lineWidth = 1.5; ctx.stroke();
    }

    // Floor tiles per interior type
    const floorTile = this.def.type === 'crypt' ? 'cave_rock' : (this.def.type === 'chapel' ? 'nave_stone' : (this.def.type === 'vault' ? 'roman_mosaic' : 'flagstone'));
    for (let wy = 0; wy < ROOM_H; wy++) {
      for (let wx = 0; wx < ROOM_W; wx++) {
        const p = worldToScreen(wx, wy, ORIGIN_X, ORIGIN_Y);
        ctx.drawImage(this.atlas.tiles[floorTile], Math.round(p.x - 16), Math.round(p.y));
      }
    }

    const af = Math.floor(this.time * 3) % 2;
    const drawList = [];

    // Atmospheric decor props
    const decor = [
      { wx: 5.0, wy: 1.0, id: this.def.type === 'chapel' ? 'stone_altar' : 'rubble_pile' },
      { wx: 1.0, wy: 1.3, id: 'candelabra' },
      { wx: 8.8, wy: 1.3, id: 'candelabra' },
      { wx: 8.4, wy: 3.4, id: 'barrel_stack' },
      { wx: 5.0, wy: 7.5, id: 'oak_exit_door' }
    ];
    for (const pr of decor) {
      const spr = this.atlas.buildings[pr.id === 'candelabra' ? `candelabra${af}` : pr.id];
      if (!spr) continue;
      drawList.push({
        sort: pr.wx + pr.wy,
        draw: () => {
          const p = worldToScreen(pr.wx, pr.wy, ORIGIN_X, ORIGIN_Y);
          ctx.drawImage(spr, Math.round(p.x - spr.width / 2), Math.round(p.y - spr.height + 6));
        }
      });
    }

    const questOffer = getTownQuestOffer(this.run, this.town.id);
    for (const it of this.interactables) {
      if (it.kind === 'exit') continue;
      drawList.push({
        sort: it.wx + it.wy,
        draw: () => {
          const p = worldToScreen(it.wx, it.wy, ORIGIN_X, ORIGIN_Y);
          if (it.kind === 'loot') {
            const spr = this.atlas.buildings[`loot_orb${af}`];
            ctx.drawImage(spr, Math.round(p.x - spr.width / 2), Math.round(p.y - spr.height + 8));
          } else {
            this.atlas.drawHdSprite(ctx, this.atlas.npcs.stranger[af], p.x, p.y, false, 5);
            if (questOffer.kind === 'offer' || questOffer.kind === 'turn_in') {
              const bob = Math.sin(this.time * 6) * 2;
              ctx.fillStyle = '#0f0c11';
              ctx.fillRect(Math.round(p.x - 5), Math.round(p.y - 54 + bob), 10, 12);
              ctx.fillStyle = questOffer.kind === 'turn_in' ? '#6ab565' : '#f8d46c';
              ctx.font = 'bold 11px Courier New, monospace';
              ctx.textAlign = 'center';
              ctx.fillText(questOffer.kind === 'turn_in' ? '?' : '!', Math.round(p.x), Math.round(p.y - 44 + bob));
              ctx.textAlign = 'left';
            }
          }
        }
      });
    }

    drawList.push({
      sort: this.player.wx + this.player.wy,
      draw: () => {
        const kp = worldToScreen(this.player.wx, this.player.wy, ORIGIN_X, ORIGIN_Y);
        const f = this.player.walkAnim > 0 ? Math.floor(this.player.walkAnim) % 2 : 0;
        this.atlas.drawHdSprite(ctx, this.atlas.getKnight(this.run.armourTier, this.run.weaponTier, f), kp.x, kp.y, false, 5);
      }
    });

    drawList.sort((a, b) => a.sort - b.sort);
    for (const d of drawList) d.draw();

    // Cutaway low front stone walls
    const lowH = 11;
    for (let wx = 0; wx < ROOM_W; wx++) {
      if (wx === 5) continue;
      const p0 = worldToScreen(wx, ROOM_H, ORIGIN_X, ORIGIN_Y);
      const p1 = worldToScreen(wx + 1, ROOM_H, ORIGIN_X, ORIGIN_Y);
      ctx.fillStyle = '#222129';
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p1.x, p1.y - lowH); ctx.lineTo(p0.x, p0.y - lowH); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#111014'; ctx.lineWidth = 1; ctx.stroke();
    }
    for (let wy = 0; wy < ROOM_H; wy++) {
      const p0 = worldToScreen(ROOM_W, wy, ORIGIN_X, ORIGIN_Y);
      const p1 = worldToScreen(ROOM_W, wy + 1, ORIGIN_X, ORIGIN_Y);
      ctx.fillStyle = '#1a1920';
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(p1.x, p1.y - lowH); ctx.lineTo(p0.x, p0.y - lowH); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#111014'; ctx.lineWidth = 1; ctx.stroke();
    }

    // Floating labels
    ctx.font = 'bold 8px Courier New, monospace';
    ctx.textAlign = 'center';
    for (const it of this.interactables) {
      const p = worldToScreen(it.wx, it.wy, ORIGIN_X, ORIGIN_Y);
      const isHot = it.id === this.hoveredId || it.id === this.nearestId;
      const ly = it.kind === 'stranger' ? p.y - 40 : p.y - 22;
      const txt = isHot ? `[E] ${it.label}` : it.label;
      const tw = ctx.measureText(txt).width;
      ctx.fillStyle = isHot ? 'rgba(42, 28, 16, 0.95)' : 'rgba(10, 9, 12, 0.78)';
      ctx.fillRect(Math.round(p.x - tw / 2 - 3), Math.round(ly - 8), tw + 6, 11);
      ctx.strokeStyle = it.kind === 'loot' ? '#f8d46c' : (isHot ? '#d4a64c' : '#4a454a');
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(p.x - tw / 2 - 3) + 0.5, Math.round(ly - 8) + 0.5, tw + 5, 10);
      ctx.fillStyle = it.kind === 'loot' ? '#fff3b8' : '#dfd0b2';
      ctx.fillText(txt, Math.round(p.x), Math.round(ly));
    }
    ctx.textAlign = 'left';

    // Heavy grim crypt vignette
    const vg = ctx.createRadialGradient(320, 180, 110, 320, 180, 370);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(3,2,5,0.66)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 640, 360);
  }
}
