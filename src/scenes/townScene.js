import {
  worldToScreen,
  screenToWorld,
  screenDirToWorld,
  clamp,
  dist
} from '../engine/iso.js';
import { isTownLiberated } from '../engine/state.js';
import { TOWN_HISTORY } from '../data/history.js';

// Sprawling Dark Souls 24x20 scrolling ruined medieval town!
const GRID_W = 24;
const GRID_H = 20;
const BAKE_OX = 460;
const BAKE_OY = 80;
const BAKE_W = 940;
const BAKE_H = 520;

export class TownScene {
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
    this.player = { wx: 11.5, wy: 16.5, walkAnim: 0 };
    this.camX = 0;
    this.camY = 0;
    this.staticBg = null;
    this.dynProps = [];
    this.waterTiles = [];
    this.interactables = [];
    this.weather = [];
  }

  enter(run, town, keepPos = false) {
    this.run = run;
    this.town = town;
    this.hist = TOWN_HISTORY[town.id] || TOWN_HISTORY.canterbury;
    this.time = 0;
    this.keys.clear();
    this.virtualMove = { x: 0, y: 0 };
    this.moveTarget = null;
    this.hoveredId = null;
    this.nearestId = null;
    this.modalOpen = false;
    if (!keepPos) {
      this.player = { wx: 11.5, wy: 16.5, walkAnim: 0 };
    }

    this.rebuildInteractables();
    this.bakeBigTown();

    // Snap camera to player on entry
    const pp = worldToScreen(this.player.wx, this.player.wy, BAKE_OX, BAKE_OY);
    this.camX = clamp(pp.x - 320, 0, BAKE_W - 640);
    this.camY = clamp(pp.y - 180, 0, BAKE_H - 360);

    this.weather = [];
    for (let i = 0; i < 40; i++) {
      this.weather.push({
        x: Math.random() * 640,
        y: Math.random() * 360,
        s: 0.6 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  rebuildInteractables() {
    const liberated = isTownLiberated(this.run, this.town.id);
    const ruinDef = this.hist.ruinInterior || {
      name: `${this.town.name} Ruined Crypt`,
      type: 'crypt',
      strangerName: 'Lost Pilgrim',
      lootOrbs: [
        { id: `${this.town.id}_in_1`, label: 'Buried Purse', wx: 7.4, wy: 2.3, reward: { gold: 45, tonics: 1 } },
        { id: `${this.town.id}_in_2`, label: 'Dusty Phial', wx: 6.8, wy: 5.5, reward: { flasks: 1, gold: 25 } }
      ]
    };
    this.ruinDef = ruinDef;

    this.interactables = [
      { id: 'tavern', label: this.town.tavern.name, kind: 'tavern', sub: liberated ? 'Enter' : 'Barred', wx: 5.5, wy: 11.0 },
      { id: 'ruin_interior', label: ruinDef.name, kind: 'interior', sub: 'Explore Inside', wx: 18.2, wy: 10.6 },
      { id: 'bonfire', label: 'Wayside Bonfire', kind: 'bonfire', sub: 'Rest & Kindle', wx: 11.5, wy: 11.5 },
      { id: 'watchman', label: this.hist.watchmanName, kind: 'watchman', sub: 'Town History', wx: 9.8, wy: 13.8 },
      { id: 'map_exit', label: 'England Road', kind: 'map_exit', sub: 'World Map', wx: 11.5, wy: 18.6 }
    ];
    if (!this.town.isHub) {
      this.interactables.unshift({
        id: 'arena_gate',
        label: this.hist.gateLabel,
        kind: 'fog_gate',
        sub: liberated ? 'Cleared' : 'Cross the Fog',
        wx: 11.5,
        wy: 2.8
      });
    }

    const streetLoot = this.hist.streetLoot || [
      { id: `${this.town.id}_out_1`, label: 'Fallen Squire', wx: 4.0, wy: 15.2, reward: { gold: 35 } },
      { id: `${this.town.id}_out_2`, label: 'Shattered Chest', wx: 19.2, wy: 6.2, reward: { tonics: 1, gold: 30 } }
    ];
    for (const orb of streetLoot) {
      if (!this.run.collectedLoot?.includes(orb.id)) {
        this.interactables.push({
          id: orb.id,
          label: orb.label,
          kind: 'loot',
          reward: orb.reward,
          wx: orb.wx,
          wy: orb.wy
        });
      }
    }
  }

  bakeBigTown() {
    const off = document.createElement('canvas');
    off.width = BAKE_W;
    off.height = BAKE_H;
    const octx = off.getContext('2d');
    octx.imageSmoothingEnabled = false;

    const grad = octx.createLinearGradient(0, 0, 0, 260);
    grad.addColorStop(0, '#100d14');
    grad.addColorStop(1, this.hist.streetLayout?.skyBot ? '#26232c' : '#26232c');
    octx.fillStyle = grad;
    octx.fillRect(0, 0, BAKE_W, BAKE_H);

    const landmark = this.town.biome?.landmark || 'church_flint';
    this.waterTiles = [];

    // 24x20 bleak ruined town grid
    for (let wy = 0; wy < GRID_H; wy++) {
      for (let wx = 0; wx < GRID_W; wx++) {
        let tKey = 'moor';
        const isMainRoad = wx >= 10 && wx <= 13;
        const isCrossStreet = wy >= 10 && wy <= 12;
        const isPlaza = wx >= 8 && wx <= 15 && wy >= 9 && wy <= 14;
        if (isPlaza) tKey = (wx + wy) % 2 === 0 ? 'cobble_plaza' : 'flagstone';
        else if (isMainRoad || isCrossStreet) tKey = 'cobble_road';
        else if ((this.town.id === 'hereford' && wx >= 21) || (this.town.id === 'durham' && wx <= 2)) tKey = 'water0';
        else if (this.town.id === 'york' && wx >= 10 && wx <= 13 && wy <= 6) tKey = 'roman_mosaic';
        else if (this.town.id === 'london') tKey = (wx + wy) % 2 === 0 ? 'burnt_cobble' : 'cobble_road';
        else if ((wx + wy) % 4 === 0) tKey = 'mud';
        else tKey = 'grass_rich';

        if (tKey === 'water0') this.waterTiles.push({ wx, wy });
        const p = worldToScreen(wx, wy, BAKE_OX, BAKE_OY);
        const spr = this.atlas.tiles[tKey] || this.atlas.tiles.moor;
        octx.drawImage(spr, Math.round(p.x - 16), Math.round(p.y));
      }
    }

    // Perimeter & ruined town buildings across the sprawling 24x20 footprint
    const props = [
      { wx: 11.5, wy: 1.0, id: landmark },
      { wx: 7.2, wy: 1.4, id: 'ruined_tower' },
      { wx: 16.2, wy: 1.4, id: 'ruined_tower' },
      { wx: 3.5, wy: 3.2, id: 'dead_tree' },
      { wx: 20.0, wy: 3.4, id: 'dead_tree' },
      { wx: 6.4, wy: 5.2, id: 'house_row_a' },
      { wx: 16.8, wy: 5.2, id: 'house_row_b' },
      { wx: 3.2, wy: 7.4, id: 'house_tudor_b' },
      { wx: 20.2, wy: 7.2, id: 'rubble_pile' },
      { wx: 5.2, wy: 9.8, id: 'tavern_inn' },
      { wx: 18.2, wy: 9.4, id: 'ruin_door' },
      { wx: 2.2, wy: 12.6, id: 'dead_tree' },
      { wx: 6.4, wy: 14.5, id: 'smithy' },
      { wx: 16.6, wy: 14.4, id: 'stables_barn' },
      { wx: 3.2, wy: 16.8, id: 'cottage_thatch' },
      { wx: 19.6, wy: 16.6, id: 'house_tudor_a' },
      { wx: 8.2, wy: 7.4, id: 'gravestone' },
      { wx: 15.2, wy: 7.2, id: 'gravestone' },
      { wx: 9.4, wy: 4.2, id: 'rubble_pile' },
      { wx: 14.0, wy: 4.4, id: 'rubble_pile' },
      { wx: 7.8, wy: 16.4, id: 'cart' },
      { wx: 15.2, wy: 16.4, id: 'barrel_stack' },
      { wx: 8.6, wy: 11.4, id: 'brazier' },
      { wx: 14.4, wy: 11.4, id: 'brazier' },
      { wx: 9.4, wy: 17.8, id: 'lantern' },
      { wx: 13.6, wy: 17.8, id: 'lantern' },
      { wx: 11.5, wy: 2.8, id: 'fog_gate' },
      { wx: 11.5, wy: 11.5, id: 'bonfire' }
    ];
    props.sort((a, b) => (a.wx + a.wy) - (b.wx + b.wy));

    this.dynProps = [];
    const dynSet = new Set(['brazier', 'bonfire', 'fog_gate']);
    for (const pr of props) {
      if (dynSet.has(pr.id)) {
        this.dynProps.push(pr);
        continue;
      }
      const spr = this.atlas.buildings[pr.id];
      if (!spr) continue;
      const p = worldToScreen(pr.wx, pr.wy, BAKE_OX, BAKE_OY);
      octx.drawImage(spr, Math.round(p.x - spr.width / 2), Math.round(p.y - spr.height + 6));
    }

    this.staticBg = off;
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

  getOrigin() {
    return { ox: BAKE_OX - this.camX, oy: BAKE_OY - this.camY };
  }

  findInteractableAt(sx, sy) {
    const { ox, oy } = this.getOrigin();
    let best = null;
    let bestD = 36;
    for (const it of this.interactables) {
      const p = worldToScreen(it.wx, it.wy, ox, oy);
      const d = Math.hypot(sx - p.x, sy - (p.y - 12));
      if (d < bestD) { bestD = d; best = it; }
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
        this.callbacks.onInteract?.(hit);
      } else {
        this.moveTarget = { wx: hit.wx, wy: hit.wy + (hit.kind === 'fog_gate' ? 0.8 : 0.2), interactId: hit.id };
      }
      return;
    }
    const { ox, oy } = this.getOrigin();
    const { wx, wy } = screenToWorld(sx, sy, ox, oy);
    this.moveTarget = {
      wx: clamp(wx, 1.5, GRID_W - 1.5),
      wy: clamp(wy, 2.2, GRID_H - 0.8),
      interactId: null
    };
  }

  update(dt) {
    this.time += dt;

    // Falling ash & rain
    const wType = this.town?.biome?.weather || 'mist';
    for (const p of this.weather) {
      if (wType === 'rain') {
        p.x -= 65 * p.s * dt; p.y += 225 * p.s * dt;
        if (p.y > 365 || p.x < -10) { p.x = Math.random() * 720; p.y = -10; }
      } else {
        p.x += Math.sin(this.time * 1.5 + p.phase) * 14 * dt;
        p.y += 20 * p.s * dt;
        if (p.y > 365) { p.x = Math.random() * 640; p.y = -6; }
      }
    }

    if (!this.modalOpen) {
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

      const speed = 4.1;
      if (dx !== 0 || dy !== 0) {
        this.moveTarget = null;
        const dir = screenDirToWorld(dx, dy);
        this.player.wx = clamp(this.player.wx + dir.x * speed * dt, 1.5, GRID_W - 1.5);
        this.player.wy = clamp(this.player.wy + dir.y * speed * dt, 2.2, GRID_H - 0.8);
        this.player.walkAnim += dt * 7;
      } else if (this.moveTarget) {
        const d = dist(this.player.wx, this.player.wy, this.moveTarget.wx, this.moveTarget.wy);
        if (d < 0.25 || (this.moveTarget.interactId && d < 1.35)) {
          const hitId = this.moveTarget.interactId;
          this.moveTarget = null;
          this.player.walkAnim = 0;
          if (hitId) {
            const it = this.interactables.find((x) => x.id === hitId);
            if (it) this.callbacks.onInteract?.(it);
          }
        } else {
          this.player.wx = clamp(this.player.wx + ((this.moveTarget.wx - this.player.wx) / d) * speed * dt, 1.5, GRID_W - 1.5);
          this.player.wy = clamp(this.player.wy + ((this.moveTarget.wy - this.player.wy) / d) * speed * dt, 2.2, GRID_H - 0.8);
          this.player.walkAnim += dt * 7;
        }
      } else {
        this.player.walkAnim = 0;
      }

      let nearest = null;
      let nearestD = 2.1;
      for (const it of this.interactables) {
        const d = dist(this.player.wx, this.player.wy, it.wx, it.wy);
        if (d < nearestD) { nearestD = d; nearest = it.id; }
      }
      this.nearestId = nearest;
    }

    // Smooth camera follow
    const pp = worldToScreen(this.player.wx, this.player.wy, BAKE_OX, BAKE_OY);
    const tx = clamp(pp.x - 320, 0, BAKE_W - 640);
    const ty = clamp(pp.y - 180, 0, BAKE_H - 360);
    this.camX += (tx - this.camX) * Math.min(1, dt * 7.5);
    this.camY += (ty - this.camY) * Math.min(1, dt * 7.5);
  }

  renderMinimap(ctx) {
    const mx = 10;
    const my = 266;
    const mw = 84;
    const mh = 62;
    ctx.fillStyle = 'rgba(12, 10, 14, 0.86)';
    ctx.fillRect(mx, my, mw, mh);
    ctx.strokeStyle = '#5c4637';
    ctx.lineWidth = 1;
    ctx.strokeRect(mx + 0.5, my + 0.5, mw - 1, mh - 1);

    const toM = (wx, wy) => [mx + 4 + (wx / GRID_W) * (mw - 8), my + 4 + (wy / GRID_H) * (mh - 8)];
    // Roads cross
    ctx.fillStyle = '#47423e';
    ctx.fillRect(mx + mw / 2 - 4, my + 4, 8, mh - 8);
    ctx.fillRect(mx + 6, my + mh / 2 - 3, mw - 12, 6);

    for (const it of this.interactables) {
      const [ix, iy] = toM(it.wx, it.wy);
      if (it.kind === 'fog_gate') ctx.fillStyle = '#d44242';
      else if (it.kind === 'tavern') ctx.fillStyle = '#d4a64c';
      else if (it.kind === 'interior') ctx.fillStyle = '#6ec4c4';
      else if (it.kind === 'bonfire') ctx.fillStyle = '#ff9838';
      else if (it.kind === 'loot') ctx.fillStyle = '#fff5bd';
      else continue;
      ctx.fillRect(Math.round(ix - 2), Math.round(iy - 2), 4, 4);
    }

    const [px, py] = toM(this.player.wx, this.player.wy);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(px - 2), Math.round(py - 2), 4, 4);
  }

  render(ctx) {
    const { ox, oy } = this.getOrigin();
    if (this.staticBg) {
      ctx.drawImage(this.staticBg, Math.round(this.camX), Math.round(this.camY), 640, 360, 0, 0, 640, 360);
    }

    // Animated water tiles
    if (this.waterTiles.length > 0) {
      const wSpr = this.atlas.tiles[Math.floor(this.time * 2) % 2 === 0 ? 'water0' : 'water1'];
      for (const wt of this.waterTiles) {
        const p = worldToScreen(wt.wx, wt.wy, ox, oy);
        ctx.drawImage(wSpr, Math.round(p.x - 16), Math.round(p.y));
      }
    }

    const af = Math.floor(this.time * 5) % 2;
    const drawList = [];

    for (const pr of this.dynProps) {
      const spr = this.atlas.buildings[`${pr.id}${af}`];
      if (!spr) continue;
      if (pr.id === 'fog_gate' && this.town.isHub) continue;
      drawList.push({
        sort: pr.wx + pr.wy,
        draw: () => {
          const p = worldToScreen(pr.wx, pr.wy, ox, oy);
          if (pr.id === 'bonfire' || pr.id === 'brazier') {
            ctx.fillStyle = 'rgba(255, 165, 62, 0.22)';
            ctx.beginPath();
            ctx.arc(p.x, p.y - 12, 26 + af * 3, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.drawImage(spr, Math.round(p.x - spr.width / 2), Math.round(p.y - spr.height + 6));
        }
      });
    }

    // Loot orbs
    for (const it of this.interactables) {
      if (it.kind !== 'loot') continue;
      const spr = this.atlas.buildings[`loot_orb${af}`];
      drawList.push({
        sort: it.wx + it.wy,
        draw: () => {
          const p = worldToScreen(it.wx, it.wy, ox, oy);
          ctx.drawImage(spr, Math.round(p.x - spr.width / 2), Math.round(p.y - spr.height + 8));
        }
      });
    }

    // HD Watchman
    const animF = Math.floor(this.time * 2.5) % 2;
    drawList.push({
      sort: 9.8 + 13.8,
      draw: () => {
        const wp = worldToScreen(9.8, 13.8, ox, oy);
        this.atlas.drawHdSprite(ctx, this.atlas.npcs.watchman[animF], wp.x, wp.y, false, 5);
      }
    });

    // HD Party followers
    const pOffs = [[-1.1, 0.8], [1.1, 0.8], [0, 1.3]];
    this.run.party.forEach((c, i) => {
      const o = pOffs[i];
      if (!o || this.run.travelMod?.soloLockout) return;
      const wx = this.player.wx + o[0];
      const wy = this.player.wy + o[1];
      drawList.push({
        sort: wx + wy,
        draw: () => {
          const cp = worldToScreen(wx, wy, ox, oy);
          this.atlas.drawHdSprite(ctx, this.atlas.companions[c.classId]?.[animF], cp.x, cp.y, false, 5);
        }
      });
    });

    // HD Player Knight
    drawList.push({
      sort: this.player.wx + this.player.wy,
      draw: () => {
        const kp = worldToScreen(this.player.wx, this.player.wy, ox, oy);
        const f = this.player.walkAnim > 0 ? Math.floor(this.player.walkAnim) % 2 : 0;
        this.atlas.drawHdSprite(ctx, this.atlas.getKnight(this.run.armourTier, this.run.weaponTier, f), kp.x, kp.y, false, 5);
      }
    });

    drawList.sort((a, b) => a.sort - b.sort);
    for (const d of drawList) d.draw();

    // Floating crisp labels
    ctx.font = 'bold 8px Courier New, monospace';
    ctx.textAlign = 'center';
    for (const it of this.interactables) {
      const p = worldToScreen(it.wx, it.wy, ox, oy);
      if (p.x < -30 || p.x > 670 || p.y < -20 || p.y > 380) continue;
      const isHot = it.id === this.hoveredId || it.id === this.nearestId;
      const text = isHot ? `[E] ${it.label}` : it.label;
      const tw = ctx.measureText(text).width;
      const ly = it.kind === 'watchman' ? p.y - 40 : (it.kind === 'fog_gate' ? p.y - 48 : p.y - 24);
      ctx.fillStyle = isHot ? 'rgba(42, 26, 16, 0.95)' : 'rgba(10, 9, 12, 0.8)';
      ctx.fillRect(Math.round(p.x - tw / 2 - 3), Math.round(ly - 8), tw + 6, 11);
      ctx.strokeStyle = it.kind === 'fog_gate' ? '#d44242' : (it.kind === 'loot' ? '#fff3b8' : (it.kind === 'interior' ? '#6ec4c4' : (isHot ? '#d4a64c' : '#5c4637')));
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(p.x - tw / 2 - 3) + 0.5, Math.round(ly - 8) + 0.5, tw + 5, 10);
      ctx.fillStyle = isHot ? '#ffe899' : '#dfd0b2';
      ctx.fillText(text, Math.round(p.x), Math.round(ly));
    }
    ctx.textAlign = 'left';

    // Ash & rain
    const wType = this.town?.biome?.weather || 'mist';
    if (wType === 'rain') {
      ctx.fillStyle = 'rgba(165, 190, 220, 0.36)';
      for (const wp of this.weather) ctx.fillRect(Math.round(wp.x), Math.round(wp.y), 1, 7);
    } else {
      ctx.fillStyle = 'rgba(205, 196, 185, 0.42)';
      for (const wp of this.weather) ctx.fillRect(Math.round(wp.x), Math.round(wp.y), 2, 2);
    }

    // Dark Souls gloom vignette
    const vg = ctx.createRadialGradient(320, 180, 140, 320, 180, 380);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(4,3,7,0.52)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 640, 360);

    this.renderMinimap(ctx);
  }
}
