import {
  ARENA_SIZE,
  TILE_W,
  TILE_H,
  worldToScreen,
  screenToWorld,
  screenDirToWorld,
  clampToArena,
  dist,
  pointInCone,
  pointInSegment
} from '../engine/iso.js';
import { getPlayerStats, getHorseStats, hasRelic, getScaledBossStats } from '../engine/state.js';
import { COMPANION_CLASSES } from '../data/upgrades.js';
import { GoreSystem } from '../graphics/gore.js';
import { getArenaForTown } from '../data/arenas.js';

const ORIGIN_X = 320;
const ORIGIN_Y = 86;

export class CombatScene {
  constructor(atlas, audio, callbacks) {
    this.atlas = atlas;
    this.audio = audio;
    this.callbacks = callbacks;
    this.staticBgCanvas = null;
    this.dynamicProps = [];
    this.riverTiles = [];
    this.arena = null;
    this.wisps = [];
    this.gore = new GoreSystem(ORIGIN_X, ORIGIN_Y, ARENA_SIZE);
    this.resetInternal();
  }

  resetInternal() {
    this.time = 0;
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.hitStop = 0;
    this.ended = false;
    this.outcome = null;
    this.keys = new Set();
    this.virtualMove = { x: 0, y: 0 };
    this.mouseScreen = { x: 320, y: 200 };
    this.telegraphs = [];
    this.projectiles = [];
    this.healZones = [];
    this.emberZones = [];
    this.ringWaves = [];
    this.particles = [];
    this.floaters = [];
    this.slashes = [];
    this.ghosts = [];
    this.weather = [];
    this.pendingLightning = 0;
    this.rallyTimer = 0;
    this.comboStep = 0;
    this.comboReset = 0;
    this.stamDelay = 0;
    this.counterReadyTimer = 0;
    this.lastBossAtkId = null;
    this.activeCallout = '';
    this.calloutTimer = 0;
    this.bloodDripTimer = 0;
    this.playerTrackTimer = 0;
    this.recentHitBlood = 0;
    this.ambientLightningCd = 4.5;
    this.secondWindTimer = 0;
    this.partyActiveTimer = 0;
    this.bossDmgMult = 1.0;
    this.soloWarcryTimer = 0;
  }

  drawFloorDecal(octx, decalType) {
    const center = worldToScreen(6.8, 6.8, ORIGIN_X, ORIGIN_Y);
    octx.save();
    if (decalType === 'celtic_spiral') {
      // Glowing carved stone Celtic dais at summit of Glastonbury Tor
      octx.strokeStyle = 'rgba(116, 232, 200, 0.45)';
      octx.lineWidth = 2;
      for (const r of [1.2, 2.3, 3.6]) {
        octx.beginPath();
        octx.ellipse(center.x, center.y, r * 16, r * 8, 0, 0, Math.PI * 2);
        octx.stroke();
      }
      octx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const a = i * 0.45;
        const r = i * 0.08;
        const p = worldToScreen(6.8 + Math.cos(a) * r, 6.8 + Math.sin(a) * r, ORIGIN_X, ORIGIN_Y);
        if (i === 0) octx.moveTo(p.x, p.y);
        else octx.lineTo(p.x, p.y);
      }
      octx.strokeStyle = 'rgba(210, 255, 240, 0.55)';
      octx.lineWidth = 1.5;
      octx.stroke();
    } else if (decalType === 'rose_mosaic') {
      // Grand golden stone cathedral rose inlaid on Lincoln floor
      octx.strokeStyle = 'rgba(218, 178, 88, 0.55)';
      octx.lineWidth = 2;
      octx.beginPath();
      octx.ellipse(center.x, center.y, 64, 32, 0, 0, Math.PI * 2);
      octx.stroke();
      octx.beginPath();
      octx.ellipse(center.x, center.y, 38, 19, 0, 0, Math.PI * 2);
      octx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        const ep = worldToScreen(6.8 + Math.cos(a) * 3.8, 6.8 + Math.sin(a) * 3.8, ORIGIN_X, ORIGIN_Y);
        octx.beginPath();
        octx.moveTo(center.x, center.y);
        octx.lineTo(ep.x, ep.y);
        octx.stroke();
      }
    } else if (decalType === 'crown_crest') {
      // Royal Crown of Albion inlaid in London's Guildhall Square
      octx.strokeStyle = 'rgba(240, 190, 74, 0.6)';
      octx.lineWidth = 2.5;
      octx.beginPath();
      octx.ellipse(center.x, center.y, 70, 35, 0, 0, Math.PI * 2);
      octx.stroke();
      octx.fillStyle = 'rgba(240, 190, 74, 0.25)';
      octx.beginPath();
      octx.moveTo(center.x - 24, center.y + 8);
      octx.lineTo(center.x - 28, center.y - 10);
      octx.lineTo(center.x - 10, center.y);
      octx.lineTo(center.x, center.y - 16);
      octx.lineTo(center.x + 10, center.y);
      octx.lineTo(center.x + 28, center.y - 10);
      octx.lineTo(center.x + 24, center.y + 8);
      octx.closePath();
      octx.fill();
      octx.stroke();
    } else if (decalType === 'scorch_marks') {
      // 1577 lightning scorch streaks on church nave stones
      octx.fillStyle = 'rgba(18, 14, 22, 0.45)';
      const marks = [[4.2, 4.5, 18], [9.5, 8.2, 22], [6.8, 2.4, 16]];
      for (const [mx, my, mr] of marks) {
        const p = worldToScreen(mx, my, ORIGIN_X, ORIGIN_Y);
        octx.beginPath();
        octx.ellipse(p.x, p.y, mr, mr * 0.45, 0, 0, Math.PI * 2);
        octx.fill();
      }
    } else if (decalType === 'mud_craters') {
      // Wet battlefield impact craters
      const craters = [[3.8, 7.6, 16], [9.6, 5.2, 18], [5.8, 10.6, 14], [10.4, 9.8, 15]];
      for (const [cx, cy, cr] of craters) {
        const p = worldToScreen(cx, cy, ORIGIN_X, ORIGIN_Y);
        octx.fillStyle = 'rgba(32, 24, 18, 0.5)';
        octx.beginPath();
        octx.ellipse(p.x, p.y, cr, cr * 0.48, 0, 0, Math.PI * 2);
        octx.fill();
        octx.fillStyle = 'rgba(72, 92, 104, 0.32)';
        octx.beginPath();
        octx.ellipse(p.x, p.y + 1, cr * 0.6, cr * 0.28, 0, 0, Math.PI * 2);
        octx.fill();
      }
    } else if (decalType === 'fallen_leaves') {
      // Scattered amber & crimson autumn leaves across Windsor courtyard
      const cols = ['#c96f2e', '#e09b3d', '#9e3e28', '#d9b54c'];
      for (let i = 0; i < 65; i++) {
        const wx = 1 + ((i * 7.31) % 12);
        const wy = 1 + ((i * 4.77) % 12);
        const p = worldToScreen(wx, wy, ORIGIN_X, ORIGIN_Y);
        octx.fillStyle = cols[i % cols.length];
        octx.fillRect(Math.round(p.x), Math.round(p.y), 3, 2);
      }
    } else if (decalType === 'cracks') {
      // Jagged limestone cave floor fissures
      octx.strokeStyle = 'rgba(18, 22, 30, 0.58)';
      octx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        const p = worldToScreen(2.5 + i * 1.8, 3.0 + ((i * 3) % 7), ORIGIN_X, ORIGIN_Y);
        octx.beginPath();
        octx.moveTo(p.x - 14, p.y - 4);
        octx.lineTo(p.x - 2, p.y + 3);
        octx.lineTo(p.x + 12, p.y - 2);
        octx.stroke();
      }
    } else if (decalType === 'moss_tufts') {
      octx.fillStyle = 'rgba(72, 128, 62, 0.48)';
      for (let i = 0; i < 40; i++) {
        const p = worldToScreen(0.8 + ((i * 5.3) % 12.4), 0.8 + ((i * 3.9) % 12.4), ORIGIN_X, ORIGIN_Y);
        octx.fillRect(Math.round(p.x), Math.round(p.y), 4, 2);
      }
    }
    octx.restore();
  }

  bakeTownBackdrop(town) {
    const off = document.createElement('canvas');
    off.width = 640;
    off.height = 360;
    const octx = off.getContext('2d');
    octx.imageSmoothingEnabled = false;

    const arena = getArenaForTown(town.id);
    this.arena = arena;
    const bd = arena.backdrop || {};

    const grad = octx.createLinearGradient(0, 0, 0, 260);
    grad.addColorStop(0, bd.skyTop || '#2b3240');
    grad.addColorStop(1, bd.skyBot || '#6a7482');
    octx.fillStyle = grad;
    octx.fillRect(0, 0, 640, 360);

    // Setting-specific horizon / backdrop silhouettes
    if (arena.settingType === 'cave') {
      // Hanging subterranean stalactites framing the cavern roof
      octx.fillStyle = '#070a10';
      for (let x = 0; x < 640; x += 22) {
        const len = 18 + ((x * 17) % 34);
        octx.beginPath();
        octx.moveTo(x - 4, 0);
        octx.lineTo(x + 11, len);
        octx.lineTo(x + 26, 0);
        octx.closePath();
        octx.fill();
      }
    } else if (arena.settingType === 'hilltop') {
      // Rolling Somerset hills & pale full moon
      octx.fillStyle = 'rgba(232, 245, 242, 0.82)';
      octx.beginPath();
      octx.arc(540, 56, 22, 0, Math.PI * 2);
      octx.fill();
      octx.fillStyle = 'rgba(42, 74, 82, 0.55)';
      octx.beginPath();
      octx.moveTo(0, 175);
      for (let x = 0; x <= 640; x += 24) {
        octx.lineTo(x, 148 + Math.sin(x * 0.012) * 16 + Math.cos(x * 0.025) * 6);
      }
      octx.lineTo(640, 360);
      octx.lineTo(0, 360);
      octx.closePath();
      octx.fill();
    } else {
      // Distant medieval spires / castle silhouettes
      octx.fillStyle = bd.horizonColor || 'rgba(22, 20, 28, 0.3)';
      for (let x = 0; x < 640; x += 26) {
        const h = 16 + ((x * 13) % 32);
        octx.fillRect(x, 134 - h, 24, h + 160);
      }
    }

    this.riverTiles = [];
    this.dynamicProps = [];

    // 18x18 custom terrain silhouette using arena.floorRule
    for (let wy = -2; wy < ARENA_SIZE + 2; wy++) {
      for (let wx = -2; wx < ARENA_SIZE + 2; wx++) {
        const tKey = arena.floorRule ? arena.floorRule(wx, wy) : 'cobble_plaza';
        if (!tKey) continue;
        if (tKey === 'water0' || tKey === 'cave_water0') {
          this.riverTiles.push({ wx, wy, kind: tKey === 'cave_water0' ? 'cave_water' : 'water' });
        }
        const p = worldToScreen(wx, wy, ORIGIN_X, ORIGIN_Y);
        const spr = this.atlas.tiles[tKey] || this.atlas.tiles.cobble;
        octx.drawImage(spr, Math.round(p.x - 16), Math.round(p.y));
      }
    }

    // Walkable floor artwork & micro-decals
    if (arena.floorDecal) {
      this.drawFloorDecal(octx, arena.floorDecal);
    }

    // Low perimeter stone walls / hedges (when enabled)
    if (arena.wallStyle === 'stone' || arena.wallStyle === 'hedge') {
      const wallKey = arena.wallStyle === 'hedge' ? 'hedge_nw' : 'stone_wall_nw';
      const wallSpr = this.atlas.buildings[wallKey];
      if (wallSpr) {
        for (let i = 1; i < ARENA_SIZE - 1; i += 2) {
          if (i === 5 || i === 7) continue;
          const pTop = worldToScreen(i + 0.5, -0.35, ORIGIN_X, ORIGIN_Y);
          octx.drawImage(wallSpr, Math.round(pTop.x - wallSpr.width / 2), Math.round(pTop.y - wallSpr.height + 7));
        }
      }
    }

    // Static decorations & landmarks sorted back-to-front
    const dynamicIds = new Set(['brazier', 'candelabra', 'crystal_glow', 'cave_torch', 'windmill']);
    const props = [...(arena.props || [])];
    props.sort((a, bb) => (a.wx + a.wy) - (bb.wx + bb.wy));
    for (const pr of props) {
      if (dynamicIds.has(pr.id)) {
        this.dynamicProps.push({ ...pr, foreground: pr.wx + pr.wy > 14.8 });
        continue;
      }
      if (pr.wx + pr.wy > 14.8) {
        this.dynamicProps.push({ ...pr, foreground: true });
        continue;
      }
      const spr = this.atlas.buildings[pr.id];
      if (!spr) continue;
      const p = worldToScreen(pr.wx, pr.wy, ORIGIN_X, ORIGIN_Y);
      octx.drawImage(spr, Math.round(p.x - spr.width / 2), Math.round(p.y - spr.height + 6));
    }

    this.staticBgCanvas = off;

    // Seed floating wisps for mystical arenas (Glastonbury & Durham)
    this.wisps = [];
    if (bd.wisps) {
      for (let i = 0; i < 14; i++) {
        this.wisps.push({
          x: 60 + Math.random() * 520,
          y: 60 + Math.random() * 240,
          phase: Math.random() * Math.PI * 2,
          spd: 0.8 + Math.random() * 1.1,
          color: arena.settingType === 'cave' ? '#6ef5ea' : '#9effdf'
        });
      }
    }
  }

  enter(run, town, boss) {
    this.resetInternal();
    this.run = run;
    this.town = town;
    this.bossDef = boss;

    const ps = getPlayerStats(run);
    const hs = getHorseStats(run);
    this.pStats = ps;
    this.hStats = hs;

    this.bakeTownBackdrop(town);
    this.gore.reset();

    this.player = {
      wx: 6.8,
      wy: 10.6,
      facingX: 0,
      facingY: -1,
      hp: Math.max(1, Math.min(ps.maxHp, run.hp)),
      maxHp: ps.maxHp,
      stamina: ps.maxStamina,
      maxStamina: ps.maxStamina,
      flasks: run.flasks,
      maxFlasks: ps.maxFlasks,
      staminaFlasks: run.staminaFlasks ?? 2,
      maxStaminaFlasks: ps.maxStaminaFlasks || 2,
      staminaFlaskCd: 0,
      shield: 0,
      iFrames: 0,
      attackTimer: 0,
      attackCd: 0,
      dodgeTimer: 0,
      dodgeCd: 0,
      dodgeDirX: 0,
      dodgeDirY: -1,
      chargeStartup: 0,
      chargeTimer: 0,
      chargeCd: 0,
      chargeDirX: 0,
      chargeDirY: -1,
      chargeHit: false,
      rallyCd: 0,
      flaskCd: 0,
      hitFlash: 0,
      walkAnim: 0
    };

    const scaled = getScaledBossStats(boss, run);
    this.bossDmgMult = scaled.dmgMult;

    this.boss = {
      wx: 6.8,
      wy: 3.6,
      hp: scaled.maxHp,
      maxHp: scaled.maxHp,
      poise: 0,
      maxPoise: scaled.maxPoise,
      poiseDecayDelay: 0,
      poiseImmuneTimer: 0,
      bleedTimer: 0,
      bleedTick: 0,
      phase: 1,
      state: 'idle', // idle | windup | hold | flash | active | recover | staggered | burrowed
      stateTimer: 0.9,
      currentAtk: null,
      atkDirX: 0,
      atkDirY: 1,
      atkAngle: Math.PI / 2,
      sweepBaseAngle: Math.PI / 2,
      sweepTick: 0,
      targetX: 6.8,
      targetY: 10.0,
      startX: 6.8,
      startY: 3.6,
      activeFired: false,
      hitFlash: 0,
      cooldowns: {},
      facing: 1,
      animTime: 0,
      burrowed: false
    };

    // Spawn fighting party companions with Oath of the Wye relic scaling
    const spawnOffsets = [
      [-1.7, 0.9],
      [1.7, 0.9],
      [0, 1.9]
    ];
    const pMult = ps.partyMult || 1.0;
    const activeParty = run.travelMod?.soloLockout ? [] : run.party;
    this.companions = activeParty.map((c, idx) => {
      const def = COMPANION_CLASSES[c.classId];
      const lv = Math.max(0, Math.min(2, (c.level || 1) - 1));
      const off = spawnOffsets[idx] || [0, 1.5];
      const pos = clampToArena(this.player.wx + off[0], this.player.wy + off[1]);
      return {
        id: c.id,
        name: c.name,
        classId: c.classId,
        level: c.level || 1,
        wx: pos.wx,
        wy: pos.wy,
        hp: Math.round(def.maxHp[lv] * pMult),
        maxHp: Math.round(def.maxHp[lv] * pMult),
        damage: Math.round(def.damage[lv] * pMult),
        poise: Math.round(def.poise[lv] * pMult),
        baseCd: def.cooldown[lv],
        cd: 0.9 + idx * 0.4,
        preferredRange: def.preferredRange,
        downed: false,
        hitFlash: 0,
        animTime: idx * 0.7
      };
    });

    for (let i = 0; i < 42; i++) {
      this.weather.push({
        x: Math.random() * 640,
        y: Math.random() * 360,
        s: 0.6 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2
      });
    }

    this.audio.play('bossRoar');
    this.callbacks.onStateChange?.();
  }

  onKeyDown(code) {
    this.keys.add(code);
    if (this.ended) return;
    if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyL' || code === 'KeyC') {
      this.tryDodge();
    } else if (code === 'KeyJ' || code === 'KeyZ' || code === 'Enter') {
      this.aimAtBoss();
      this.tryAttack('light');
    } else if (code === 'KeyK' || code === 'KeyX') {
      this.aimAtBoss();
      this.tryAttack('heavy');
    } else if (code === 'KeyQ' || code === 'Digit1') {
      this.tryFlask();
    } else if (code === 'KeyE' || code === 'Digit2') {
      this.tryStaminaFlask();
    } else if (code === 'KeyF' || code === 'Digit3') {
      this.tryHorseCharge();
    } else if (code === 'KeyR' || code === 'Digit4') {
      this.tryRally();
    }
  }

  onKeyUp(code) {
    this.keys.delete(code);
  }

  setVirtualMove(x, y) {
    this.virtualMove.x = Number(x) || 0;
    this.virtualMove.y = Number(y) || 0;
  }

  triggerMobileLight() {
    if (this.ended) return;
    this.aimAtBoss();
    this.tryAttack('light');
  }

  triggerMobileHeavy() {
    if (this.ended) return;
    this.aimAtBoss();
    this.tryAttack('heavy');
  }

  triggerMobileDodge() {
    if (this.ended) return;
    this.tryDodge();
  }

  onMouseMove(mx, my) {
    this.mouseScreen.x = mx;
    this.mouseScreen.y = my;
  }

  onMouseDown(mx, my, button, shiftKey = false) {
    if (this.ended) return;
    this.mouseScreen.x = mx;
    this.mouseScreen.y = my;
    // Laptop touchpad–friendly: Shift+Left Click = Heavy Attack, and gentle auto-aim
    if (dist(this.player.wx, this.player.wy, this.boss.wx, this.boss.wy) < 3.6) {
      this.aimAtBoss();
    } else {
      this.aimAtCursor();
    }
    if (button === 2 || (button === 0 && shiftKey)) this.tryAttack('heavy');
    else if (button === 0) this.tryAttack('light');
  }

  aimAtBoss() {
    if (!this.boss || !this.player) return;
    const dx = this.boss.wx - this.player.wx;
    const dy = this.boss.wy - this.player.wy;
    const len = Math.hypot(dx, dy);
    if (len > 0.05) {
      this.player.facingX = dx / len;
      this.player.facingY = dy / len;
    }
  }

  aimAtCursor() {
    const { wx, wy } = screenToWorld(this.mouseScreen.x, this.mouseScreen.y, ORIGIN_X, ORIGIN_Y);
    const dx = wx - this.player.wx;
    const dy = wy - this.player.wy;
    const len = Math.hypot(dx, dy);
    if (len > 0.05) {
      this.player.facingX = dx / len;
      this.player.facingY = dy / len;
    }
  }

  getMoveInput() {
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
    return screenDirToWorld(dx, dy);
  }

  setCallout(text, dur = 1.4) {
    this.activeCallout = text;
    this.calloutTimer = dur;
  }

  tryAttack(kind) {
    const p = this.player;
    if (p.attackCd > 0 || p.dodgeTimer > 0 || p.chargeTimer > 0 || p.chargeStartup > 0) return;
    const isHeavy = kind === 'heavy';
    const cost = isHeavy ? 30 : 18;
    if (p.stamina < cost) {
      this.addFloater(p.wx, p.wy, 'NO STAMINA', '#d6c89e', 28);
      return;
    }

    p.stamina = Math.max(0, p.stamina - cost);
    this.stamDelay = 0.45;
    p.attackTimer = isHeavy ? 0.28 : 0.18;
    p.attackCd = isHeavy ? 0.48 : 0.29;
    this.comboReset = 0.85;

    let dmg = isHeavy ? this.pStats.heavyDamage : this.pStats.damage;
    let poise = isHeavy ? this.pStats.heavyPoise : this.pStats.poise;
    if (!isHeavy) {
      this.comboStep = (this.comboStep + 1) % 3;
      if (this.comboStep === 2) {
        dmg = Math.round(dmg * 1.24);
        poise = Math.round(poise * 1.2);
      }
    } else {
      this.comboStep = 0;
    }

    if (this.rallyTimer > 0 || this.soloWarcryTimer > 0) dmg = Math.round(dmg * 1.2);
    if (this.counterReadyTimer > 0) {
      dmg = Math.round(dmg * 1.3);
      poise = Math.round(poise * 1.3);
      this.counterReadyTimer = 0;
      this.addFloater(p.wx, p.wy, 'COUNTER!', '#ffe373', 36);
    }

    const lunge = isHeavy ? 0.34 : 0.2;
    const next = clampToArena(p.wx + p.facingX * lunge, p.wy + p.facingY * lunge);
    p.wx = next.wx;
    p.wy = next.wy;

    const dirAngle = Math.atan2(p.facingY, p.facingX);
    this.slashes.push({
      wx: p.wx,
      wy: p.wy,
      angle: dirAngle,
      range: this.pStats.reach + (isHeavy ? 0.32 : 0),
      arc: isHeavy ? 1.05 : 0.9,
      life: isHeavy ? 0.2 : 0.15,
      maxLife: isHeavy ? 0.2 : 0.15,
      color: isHeavy ? '#ffe078' : this.pStats.weapon.bladeColor
    });

    this.audio.play(isHeavy ? 'heavy' : 'slash');

    const hitRange = this.pStats.reach + this.bossDef.radius + (isHeavy ? 0.35 : 0);
    if (!this.boss.burrowed && pointInCone(this.boss.wx, this.boss.wy, p.wx, p.wy, dirAngle, hitRange, isHeavy ? 1.2 : 1.05)) {
      this.damageBoss(dmg, poise, isHeavy ? '#ffe078' : '#fff6d9', isHeavy);
      this.gore.spawnHitSpray(this.boss.wx, this.boss.wy, p.facingX, p.facingY, (isHeavy || this.comboStep === 2) ? 'heavy' : 'light');
      this.recentHitBlood = 3.5;
      if (isHeavy && hasRelic(this.run, 'blood_chalice') && (this.boss.bleedTimer > 0 || this.boss.state === 'staggered')) {
        p.hp = Math.min(p.maxHp, p.hp + 6);
        this.addFloater(p.wx, p.wy, '+6 CHALICE', '#d44242', 34);
      }
      if (hasRelic(this.run, 'witch_flint')) {
        this.boss.bleedTimer = 3.0;
      }
    }
  }

  tryDodge() {
    const p = this.player;
    if (p.dodgeCd > 0 || p.dodgeTimer > 0 || p.chargeTimer > 0 || p.chargeStartup > 0) return;
    if (p.stamina < this.pStats.dodgeCost) return;

    p.stamina = Math.max(0, p.stamina - this.pStats.dodgeCost);
    this.stamDelay = 0.42;
    const inp = this.getMoveInput();
    if (inp.x !== 0 || inp.y !== 0) {
      p.dodgeDirX = inp.x;
      p.dodgeDirY = inp.y;
    } else {
      p.dodgeDirX = p.facingX;
      p.dodgeDirY = p.facingY;
    }
    p.dodgeTimer = 0.27;
    p.dodgeCd = 0.46;
    p.iFrames = Math.max(p.iFrames, 0.32);
    this.audio.play('dodge');
  }

  tryFlask() {
    const p = this.player;
    if (p.flasks <= 0 || p.flaskCd > 0 || p.hp >= p.maxHp) return;
    p.flasks -= 1;
    p.flaskCd = 0.9;
    const heal = Math.round(p.maxHp * this.pStats.flaskHealPct);
    p.hp = Math.min(p.maxHp, p.hp + heal);
    this.audio.play('flask');
    this.addFloater(p.wx, p.wy, `+${heal} HP`, '#7ef58a', 26);
    this.spawnBurst(p.wx, p.wy, '#7ef58a', 10);

    // Classic Soulslike flask punish!
    if (this.boss.state === 'idle' && dist(p.wx, p.wy, this.boss.wx, this.boss.wy) > 2.2) {
      this.boss.stateTimer = Math.min(this.boss.stateTimer, 0.12);
    }
  }

  tryStaminaFlask() {
    const p = this.player;
    if (p.staminaFlasks <= 0 || p.staminaFlaskCd > 0) return;
    p.staminaFlasks -= 1;
    p.staminaFlaskCd = 0.7;
    p.stamina = p.maxStamina;
    this.stamDelay = 0;
    this.secondWindTimer = 6.0;
    this.run.staminaFlasks = p.staminaFlasks;
    this.audio.play('flask');
    this.addFloater(p.wx, p.wy, 'SECOND WIND!', '#7ae6ff', 30);
    this.spawnBurst(p.wx, p.wy, '#7ae6ff', 12);
  }

  tryHorseCharge() {
    const p = this.player;
    if (p.chargeCd > 0 || p.chargeTimer > 0 || p.chargeStartup > 0 || p.dodgeTimer > 0) return;
    const dx = this.boss.wx - p.wx;
    const dy = this.boss.wy - p.wy;
    const len = Math.hypot(dx, dy);
    if (len > 0.1) {
      p.chargeDirX = dx / len;
      p.chargeDirY = dy / len;
      p.facingX = p.chargeDirX;
      p.facingY = p.chargeDirY;
    } else {
      p.chargeDirX = p.facingX;
      p.chargeDirY = p.facingY;
    }
    // Brief 0.2s mounting windup with shield (no free full i-frames!)
    p.chargeStartup = 0.2;
    p.chargeCd = this.hStats.chargeCooldown;
    p.shield = this.hStats.chargeShield;
    this.audio.play('horn');
    this.addFloater(p.wx, p.wy, 'MOUNTING!', '#f8d06b', 30);
  }

  tryRally() {
    const p = this.player;
    if (p.rallyCd > 0) return;
    if (this.companions.length === 0) {
      p.rallyCd = 16;
      this.soloWarcryTimer = 4.0;
      p.stamina = p.maxStamina;
      this.audio.play('horn');
      this.addFloater(p.wx, p.wy, 'WARCRY! (HIRE PARTY)', '#f8d06b', 34);
      this.spawnBurst(p.wx, p.wy, '#f8d06b', 12);
      return;
    }
    p.rallyCd = this.run.travelMod?.modeId === 'party_march' ? 16 : 22;
    this.partyActiveTimer = 10.0;
    this.rallyTimer = 10.0;
    p.stamina = p.maxStamina;
    this.audio.play('horn');
    this.addFloater(p.wx, p.wy, 'COMPANY! 10s CHARGE!', '#f8d06b', 34);
    this.spawnBurst(p.wx, p.wy, '#f8d06b', 18);

    const offsets = [[-1.6, -0.5], [1.6, -0.5], [0, 1.4]];
    this.companions.forEach((c, idx) => {
      const off = offsets[idx] || [0, 1.2];
      const pos = clampToArena(p.wx + off[0], p.wy + off[1]);
      c.wx = pos.wx;
      c.wy = pos.wy;
      c.downed = false;
      c.hp = c.maxHp;
      c.cd = 0.08;
      this.spawnBurst(c.wx, c.wy, '#ffe28a', 8);
    });
  }

  damageBoss(rawDmg, rawPoise, color = '#fff6d9', heavyHit = false) {
    if (this.ended) return;
    const b = this.boss;
    const baseStag = hasRelic(this.run, 'executioner_ring') ? 1.97 : 1.75;
    const staggerMult = b.state === 'staggered' ? baseStag : 1.0;
    // Phase 2 attack armour rewards dodging into recovery windows rather than trading blows!
    const p2Armor = (b.phase === 2 && ['windup', 'hold', 'flash', 'active'].includes(b.state))
      ? (1 - (this.bossDef.phase2Armor || 0.15))
      : 1.0;
    const finalDmg = Math.max(1, Math.round(rawDmg * staggerMult * p2Armor));
    b.hp = Math.max(0, b.hp - finalDmg);
    b.hitFlash = 0.14;
    this.run.stats.damageDealt += finalDmg;

    this.addFloater(b.wx, b.wy, b.state === 'staggered' ? `${finalDmg}!` : `${finalDmg}`, staggerMult > 1 ? '#ffdf5e' : color, 38);
    this.spawnBurst(b.wx, b.wy, color, heavyHit ? 10 : 6);
    this.audio.play('hit');

    if (heavyHit || staggerMult > 1) {
      this.hitStop = 0.042;
      this.shake(0.14, 3.5);
    } else {
      this.shake(0.08, 1.8);
    }

    if (rawPoise > 0 && b.state !== 'staggered' && (b.poiseImmuneTimer || 0) <= 0) {
      b.poise += rawPoise;
      b.poiseDecayDelay = 4.5;
      if (b.poise >= b.maxPoise) {
        b.poise = 0;
        b.state = 'staggered';
        b.stateTimer = 2.8 + (this.pStats.staggerBonusDur || 0);
        b.currentAtk = null;
        b.burrowed = false;
        this.telegraphs = [];
        this.ringWaves = [];
        this.run.stats.totalStaggers = (this.run.stats.totalStaggers || 0) + 1;
        this.audio.play('stagger');
        this.addFloater(b.wx, b.wy, 'STAGGERED!', '#ffd447', 48);
        this.setCallout('STAGGERED — STRIKE NOW!', 1.8);
        this.shake(0.24, 5);
        this.gore.spawnHitSpray(b.wx, b.wy, 0, 0, 'stagger');
        if (hasRelic(this.run, 'glastonbury_chalice')) {
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 22);
          this.player.stamina = Math.min(this.player.maxStamina, this.player.stamina + 35);
          this.addFloater(this.player.wx, this.player.wy, '+22 CHALICE', '#76e0c2', 36);
        }
      }
    }

    if (b.phase === 1 && b.hp > 0 && b.hp <= b.maxHp * this.bossDef.phase2Threshold) {
      b.phase = 2;
      this.audio.play('bossRoar');
      this.shake(0.45, 6);
      this.pendingLightning = 0.38;
      this.addFloater(b.wx, b.wy, this.bossDef.phase2Title.toUpperCase(), this.bossDef.accentColor, 54);
      this.setCallout(`PHASE II: ${this.bossDef.phase2Title}`, 2.4);
      this.spawnBurst(b.wx, b.wy, this.bossDef.accentColor, 20);
      this.gore.spawnHitSpray(b.wx, b.wy, 0, 0, 'phase2');
    }

    if (b.hp <= 0) {
      this.ended = true;
      this.outcome = 'victory';
      this.telegraphs = [];
      this.projectiles = [];
      this.ringWaves = [];
      this.audio.play('victory');
      this.spawnBurst(b.wx, b.wy, '#f8d06b', 28);
      this.gore.spawnDeathCataclysm(b.wx, b.wy);
      this.callbacks.onVictory?.();
    }
  }

  damagePlayer(rawDmg, isAoe = false) {
    if (this.ended) return;
    const p = this.player;
    if (p.iFrames > 0) {
      if (p.dodgeTimer > 0) {
        p.stamina = Math.min(p.maxStamina, p.stamina + 30);
        this.counterReadyTimer = 2.5;
        this.run.stats.perfectDodges += 1;
        this.addFloater(p.wx, p.wy, 'PERFECT DODGE!', '#ffe373', 32);
        this.audio.play('perfectDodge');
        p.iFrames = Math.max(p.iFrames, 0.28);
        if (hasRelic(this.run, 'antler_spur') && !this.boss.burrowed && dist(p.wx, p.wy, this.boss.wx, this.boss.wy) < 3.5) {
          this.damageBoss(24, 18, '#a8f078', false);
        }
      }
      return;
    }

    let modDmg = Math.round(rawDmg * (this.bossDmgMult || 1.0));
    if (isAoe && hasRelic(this.run, 'bell_ward')) {
      modDmg = Math.round(modDmg * 0.8);
    }
    let dmg = Math.max(4, modDmg - this.pStats.defense);

    if (hasRelic(this.run, 'lambton_mail') && !this.boss.burrowed) {
      this.damageBoss(22, 15, '#e87872', false);
    }

    if (p.shield > 0) {
      const absorbed = Math.min(p.shield, dmg);
      p.shield -= absorbed;
      dmg -= absorbed;
      if (dmg <= 0) {
        this.addFloater(p.wx, p.wy, 'BLOCKED', '#9bd4ff', 28);
        return;
      }
    }

    p.hp = Math.max(0, p.hp - dmg);
    p.iFrames = 0.56;
    p.hitFlash = 0.2;
    this.hitStop = 0.04;
    this.shake(0.22, 4.5);
    this.audio.play('playerHit');
    this.addFloater(p.wx, p.wy, `-${dmg}`, '#ff5e57', 28);
    this.spawnBurst(p.wx, p.wy, '#ff5e57', 8);
    this.gore.spawnHitSpray(p.wx, p.wy, p.wx - this.boss.wx, p.wy - this.boss.wy, 'playerHit');
    this.recentHitBlood = 4.5;

    if (p.hp <= 0) {
      this.ended = true;
      this.outcome = 'defeat';
      this.audio.play('defeat');
      this.gore.spawnDeathCataclysm(p.wx, p.wy);
      this.callbacks.onDefeat?.();
    }
  }

  damageCompanion(comp, rawDmg) {
    if (comp.downed || this.ended) return;
    comp.hp = Math.max(0, comp.hp - Math.round(rawDmg * 0.72));
    comp.hitFlash = 0.16;
    this.addFloater(comp.wx, comp.wy, `-${Math.round(rawDmg * 0.72)}`, '#ff9c7a', 20);
    this.gore.spawnHitSpray(comp.wx, comp.wy, comp.wx - this.boss.wx, comp.wy - this.boss.wy, 'ally');
    if (comp.hp <= 0) {
      comp.downed = true;
      this.addFloater(comp.wx, comp.wy, 'DOWN!', '#e04f4f', 24);
      this.gore.spawnHitSpray(comp.wx, comp.wy, 0, 0, 'playerHit');
    }
  }

  shake(dur, mag) {
    this.shakeTime = Math.max(this.shakeTime, dur);
    this.shakeMag = Math.max(this.shakeMag, mag);
  }

  addFloater(wx, wy, text, color, offsetZ = 28) {
    this.floaters.push({ wx, wy, z: offsetZ, text, color, life: 0.85 });
  }

  spawnBurst(wx, wy, color, count = 8) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 2.4;
      this.particles.push({
        wx,
        wy,
        wz: 10 + Math.random() * 10,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        vz: 24 + Math.random() * 32,
        color,
        life: 0.35 + Math.random() * 0.25,
        size: Math.random() > 0.5 ? 3 : 2
      });
    }
  }

  update(dt) {
    this.time += dt;
    if (this.pendingLightning > 0) this.pendingLightning -= dt;
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
    if (this.calloutTimer > 0) {
      this.calloutTimer -= dt;
      if (this.calloutTimer <= 0) this.activeCallout = '';
    }
    if (this.hitStop > 0) {
      this.hitStop = Math.max(0, this.hitStop - dt);
      return;
    }

    this.updateWeather(dt);
    this.updateEffects(dt);
    // Keep blood & guts cataclysm erupting even after victory/defeat!
    this.gore.update(dt);

    // Ambient storm lightning inside ruined church
    if (this.arena?.backdrop?.lightning) {
      this.ambientLightningCd -= dt;
      if (this.ambientLightningCd <= 0) {
        this.ambientLightningCd = 4.2 + Math.random() * 5.0;
        this.pendingLightning = Math.max(this.pendingLightning, 0.22);
      }
    }

    if (this.ended) return;

    this.updatePlayer(dt);
    this.updateBoss(dt);
    this.updateCompanions(dt);
    this.updateProjectiles(dt);
    this.updateRingWaves(dt);
    this.updateHealZones(dt);
    this.updateEmberZones(dt);
    this.updateTelegraphs(dt);

    this.run.hp = this.player.hp;
    this.run.flasks = this.player.flasks;
    this.run.staminaFlasks = this.player.staminaFlasks;
  }

  updateWeather(dt) {
    const wType = this.town.biome?.weather || 'mist';
    for (const p of this.weather) {
      if (wType === 'rain') {
        p.x -= 65 * p.s * dt;
        p.y += 230 * p.s * dt;
        if (p.y > 365 || p.x < -10) {
          p.x = Math.random() * 720;
          p.y = -10;
        }
      } else if (wType === 'embers') {
        p.x += Math.sin(this.time * 2 + p.phase) * 18 * dt;
        p.y -= 34 * p.s * dt;
        if (p.y < -6) {
          p.x = Math.random() * 640;
          p.y = 365;
        }
      } else if (wType === 'leaves') {
        p.x += (18 + Math.sin(this.time * 2 + p.phase) * 12) * dt;
        p.y += 28 * p.s * dt;
        if (p.y > 365 || p.x > 650) {
          p.x = Math.random() * 580 - 20;
          p.y = -8;
        }
      } else {
        p.x += 12 * p.s * dt;
        p.y += Math.sin(this.time + p.phase) * 6 * dt;
        if (p.x > 660) p.x = -20;
      }
    }
  }

  updateEffects(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.wx += pt.vx * dt;
      pt.wy += pt.vy * dt;
      pt.wz += pt.vz * dt;
      pt.vz -= 110 * dt;
      if (pt.wz < 0) pt.wz = 0;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const f = this.floaters[i];
      f.z += 22 * dt;
      f.life -= dt;
      if (f.life <= 0) this.floaters.splice(i, 1);
    }
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }
    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      this.ghosts[i].life -= dt;
      if (this.ghosts[i].life <= 0) this.ghosts.splice(i, 1);
    }
  }

  updatePlayer(dt) {
    const p = this.player;
    p.iFrames = Math.max(0, p.iFrames - dt);
    p.attackTimer = Math.max(0, p.attackTimer - dt);
    p.attackCd = Math.max(0, p.attackCd - dt);
    p.dodgeCd = Math.max(0, p.dodgeCd - dt);
    p.chargeCd = Math.max(0, p.chargeCd - dt);
    p.rallyCd = Math.max(0, p.rallyCd - dt);
    p.flaskCd = Math.max(0, p.flaskCd - dt);
    p.staminaFlaskCd = Math.max(0, p.staminaFlaskCd - dt);
    p.hitFlash = Math.max(0, p.hitFlash - dt);
    if (this.secondWindTimer > 0) this.secondWindTimer = Math.max(0, this.secondWindTimer - dt);
    if (this.soloWarcryTimer > 0) this.soloWarcryTimer = Math.max(0, this.soloWarcryTimer - dt);
    if (this.partyActiveTimer > 0) {
      this.partyActiveTimer = Math.max(0, this.partyActiveTimer - dt);
      if (this.partyActiveTimer <= 0) {
        this.addFloater(this.player.wx, this.player.wy, 'COMPANY FALLING BACK', '#d4a64c', 32);
        for (const c of this.companions) this.spawnBurst(c.wx, c.wy, '#c9b896', 6);
      }
    }
    if (this.stamDelay > 0) this.stamDelay = Math.max(0, this.stamDelay - dt);
    if (this.counterReadyTimer > 0) this.counterReadyTimer = Math.max(0, this.counterReadyTimer - dt);
    if (this.rallyTimer > 0) this.rallyTimer = Math.max(0, this.rallyTimer - dt);
    if (this.comboReset > 0) {
      this.comboReset -= dt;
      if (this.comboReset <= 0) this.comboStep = 0;
    }

    if (p.chargeStartup > 0) {
      p.chargeStartup -= dt;
      if (p.chargeStartup <= 0) {
        p.chargeTimer = 0.52;
        p.chargeHit = false;
      }
      return;
    }

    if (p.chargeTimer > 0) {
      p.chargeTimer -= dt;
      const spd = 8.8;
      const next = clampToArena(p.wx + p.chargeDirX * spd * dt, p.wy + p.chargeDirY * spd * dt);
      p.wx = next.wx;
      p.wy = next.wy;
      p.walkAnim += dt * 12;

      if (hasRelic(this.run, 'ember_hooves') && Math.random() < dt * 12) {
        this.emberZones.push({ wx: p.wx, wy: p.wy, radius: 1.0, life: 2.0, tick: 0.25 });
      }
      if (!this.boss.burrowed && !p.chargeHit && dist(p.wx, p.wy, this.boss.wx, this.boss.wy) < this.bossDef.radius + 0.95) {
        p.chargeHit = true;
        this.damageBoss(this.hStats.chargeDamage, this.hStats.chargePoise, '#f8d06b', true);
        this.gore.spawnHitSpray(this.boss.wx, this.boss.wy, p.chargeDirX, p.chargeDirY, 'charge');
        this.recentHitBlood = 5.0;
      }
      if (this.recentHitBlood > 0 && Math.random() < dt * 16) {
        this.gore.stampTrack(p.wx, p.wy);
      }
      if (Math.random() < dt * 20) {
        this.spawnBurst(p.wx, p.wy, '#d9c598', 1);
      }
      if (p.chargeTimer <= 0) p.shield = 0;
      return;
    }

    if (p.dodgeTimer > 0) {
      p.dodgeTimer -= dt;
      const spd = 7.6 * this.pStats.dodgeSpeedMult;
      const next = clampToArena(p.wx + p.dodgeDirX * spd * dt, p.wy + p.dodgeDirY * spd * dt);
      p.wx = next.wx;
      p.wy = next.wy;
      if (Math.random() < dt * 24) {
        this.ghosts.push({ wx: p.wx, wy: p.wy, life: 0.22 });
      }
      return;
    }

    const inp = this.getMoveInput();
    if (this.recentHitBlood > 0) this.recentHitBlood = Math.max(0, this.recentHitBlood - dt);
    if (inp.x !== 0 || inp.y !== 0) {
      const slow = p.attackTimer > 0 ? 0.45 : 1.0;
      const next = clampToArena(
        p.wx + inp.x * this.pStats.moveSpeed * slow * dt,
        p.wy + inp.y * this.pStats.moveSpeed * slow * dt
      );
      p.wx = next.wx;
      p.wy = next.wy;
      p.facingX = inp.x;
      p.facingY = inp.y;
      p.walkAnim += dt * 7;
      if (this.recentHitBlood > 0 || p.hp < p.maxHp * 0.5) {
        this.playerTrackTimer -= dt;
        if (this.playerTrackTimer <= 0) {
          this.playerTrackTimer = 0.14;
          this.gore.stampTrack(p.wx, p.wy);
        }
      }
    } else {
      p.walkAnim = 0;
    }

    if (p.attackTimer <= 0 && this.stamDelay <= 0) {
      const regen = this.pStats.staminaRegen * (this.rallyTimer > 0 ? 1.35 : 1) * (this.secondWindTimer > 0 ? 1.55 : 1);
      p.stamina = Math.min(p.maxStamina, p.stamina + regen * dt);
    }
  }

  pickAggroTarget() {
    if (this.partyActiveTimer > 0) {
      const aliveShield = this.companions.find((c) => !c.downed && c.classId === 'shieldbearer');
      if (aliveShield && Math.random() < 0.45) {
        return aliveShield;
      }
    }
    return this.player;
  }

  updateBoss(dt) {
    const b = this.boss;
    b.animTime += dt;
    b.hitFlash = Math.max(0, b.hitFlash - dt);

    // Bleed relic DOT
    if (b.bleedTimer > 0) {
      b.bleedTimer -= dt;
      b.bleedTick -= dt;
      if (b.bleedTick <= 0) {
        b.bleedTick = 0.75;
        this.damageBoss(3, 0, '#e04f4f', false);
        if (!b.burrowed) this.gore.spawnDrip(b.wx, b.wy);
      }
    }

    // Wounded boss drips dark blood across the plaza!
    if (!b.burrowed && b.hp < b.maxHp * 0.72) {
      this.bloodDripTimer -= dt;
      if (this.bloodDripTimer <= 0) {
        this.bloodDripTimer = b.hp < b.maxHp * 0.45 ? 0.11 : 0.22;
        this.gore.spawnDrip(b.wx, b.wy);
      }
    }

    // Soulslike poise decay when player stops pressuring
    if (b.poiseImmuneTimer > 0) b.poiseImmuneTimer = Math.max(0, b.poiseImmuneTimer - dt);
    if (b.poiseDecayDelay > 0) b.poiseDecayDelay -= dt;
    else if (b.poise > 0 && b.state !== 'staggered') {
      b.poise = Math.max(0, b.poise - 8 * dt);
    }

    for (const key of Object.keys(b.cooldowns)) {
      b.cooldowns[key] = Math.max(0, b.cooldowns[key] - dt);
    }

    const phaseSpd = b.phase === 2 ? (this.bossDef.phase2Speed || 1.24) : 1.0;
    const tgt = this.pickAggroTarget();
    const dx = tgt.wx - b.wx;
    const dy = tgt.wy - b.wy;
    const d = Math.hypot(dx, dy);
    b.facing = dx >= dy ? 1 : -1;

    if (b.state === 'staggered') {
      b.stateTimer -= dt;
      if (b.stateTimer <= 0) {
        b.state = 'idle';
        b.stateTimer = 0.25;
        b.poiseImmuneTimer = 2.5;
      }
      return;
    }

    if (b.state === 'windup') {
      b.stateTimer -= dt;
      // Track player slightly during initial burrow/windup
      if (b.currentAtk?.type === 'burrow') {
        const next = clampToArena(b.wx + (dx / Math.max(0.1, d)) * 4.2 * dt, b.wy + (dy / Math.max(0.1, d)) * 4.2 * dt);
        b.wx = next.wx;
        b.wy = next.wy;
      }
      if (b.stateTimer <= 0) {
        const atk = b.currentAtk;
        if (atk.holdTime && atk.holdTime > 0) {
          b.state = 'hold';
          b.stateTimer = atk.holdTime / (b.phase === 2 ? 1.12 : 1.0);
          if (atk.type === 'burrow') {
            b.burrowed = true;
            this.telegraphs.push({ kind: 'circle', wx: tgt.wx, wy: tgt.wy, radius: atk.radius, color: '#ffae42', life: b.stateTimer + 0.16, maxLife: b.stateTimer + 0.16, delayed: true });
            b.targetX = tgt.wx;
            b.targetY = tgt.wy;
          }
        } else {
          b.state = 'active';
          b.stateTimer = atk.duration;
          b.startX = b.wx;
          b.startY = b.wy;
          b.activeFired = false;
        }
      }
      return;
    }

    // Delayed roll-catch HOLD phase (amber glow!)
    if (b.state === 'hold') {
      b.stateTimer -= dt;
      // Subtle late tracking on delayed lunge/cleave
      if (b.currentAtk?.type === 'lunge' || b.currentAtk?.type === 'cleave' || b.currentAtk?.type === 'sweep_breath') {
        const ang = Math.atan2(dy, dx);
        b.atkAngle = ang;
        b.atkDirX = Math.cos(ang);
        b.atkDirY = Math.sin(ang);
      } else if (b.currentAtk?.type === 'burrow') {
        const nd = Math.max(0.05, Math.hypot(this.player.wx - b.targetX, this.player.wy - b.targetY));
        if (nd > 0.2) {
          b.targetX += ((this.player.wx - b.targetX) / nd) * 2.4 * dt;
          b.targetY += ((this.player.wy - b.targetY) / nd) * 2.4 * dt;
        }
      }
      if (b.stateTimer <= 0) {
        b.state = 'flash';
        b.stateTimer = 0.16; // Crisp bright white-gold dodge cue!
        this.audio.play('click');
        // Refresh crisp final telegraph for delayed attack
        const atk = b.currentAtk;
        if (atk.type === 'lunge') {
          const end = clampToArena(b.wx + b.atkDirX * atk.range, b.wy + b.atkDirY * atk.range);
          this.telegraphs.push({ kind: 'line', ax: b.wx, ay: b.wy, bx: end.wx, by: end.wy, width: atk.width, color: '#fff3a8', life: 0.16, maxLife: 0.16 });
        } else if (atk.type === 'cleave') {
          this.telegraphs.push({ kind: 'cone', wx: b.wx, wy: b.wy, angle: b.atkAngle, range: atk.range, arc: atk.arc, color: '#fff3a8', life: 0.16, maxLife: 0.16 });
        }
      }
      return;
    }

    if (b.state === 'flash') {
      b.stateTimer -= dt;
      if (b.stateTimer <= 0) {
        b.state = 'active';
        b.stateTimer = b.currentAtk.duration;
        b.startX = b.wx;
        b.startY = b.wy;
        b.sweepBaseAngle = b.atkAngle - (b.currentAtk.sweepAngle || 0) / 2;
        b.sweepTick = 0;
        b.activeFired = false;
      }
      return;
    }

    if (b.state === 'active') {
      b.stateTimer -= dt;
      const atk = b.currentAtk;
      if (atk.type === 'lunge') {
        const moveDist = (atk.range / Math.max(0.08, atk.duration)) * dt;
        const next = clampToArena(b.wx + b.atkDirX * moveDist, b.wy + b.atkDirY * moveDist);
        b.wx = next.wx;
        b.wy = next.wy;
        if (!b.activeFired) {
          this.checkLineHit(b.wx, b.wy, atk.width, atk.damage);
        }
      } else if (atk.type === 'leap') {
        const t = 1 - Math.max(0, b.stateTimer / atk.duration);
        b.wx = b.startX + (b.targetX - b.startX) * t;
        b.wy = b.startY + (b.targetY - b.startY) * t;
        if (b.stateTimer <= 0 && !b.activeFired) {
          b.activeFired = true;
          this.shake(0.24, 5);
          this.spawnBurst(b.wx, b.wy, atk.color, 16);
          this.checkCircleHit(b.wx, b.wy, atk.radius, atk.damage, true);
        }
      } else if (atk.type === 'burrow') {
        if (!b.activeFired) {
          b.activeFired = true;
          b.burrowed = false;
          const cl = clampToArena(b.targetX, b.targetY);
          b.wx = cl.wx;
          b.wy = cl.wy;
          this.shake(0.28, 5.5);
          this.audio.play('bossRoar');
          this.spawnBurst(b.wx, b.wy, atk.color, 20);
          this.checkCircleHit(b.wx, b.wy, atk.radius, atk.damage, true);
        }
      } else if (atk.type === 'sweep_breath') {
        const t = 1 - Math.max(0, b.stateTimer / atk.duration);
        b.atkAngle = b.sweepBaseAngle + (atk.sweepAngle || 1.3) * t;
        b.sweepTick -= dt;
        if (b.sweepTick <= 0) {
          b.sweepTick = 0.14;
          const bx = b.wx + Math.cos(b.atkAngle) * (atk.range * 0.65);
          const by = b.wy + Math.sin(b.atkAngle) * (atk.range * 0.65);
          this.spawnBurst(bx, by, atk.color, 4);
          if (pointInCone(this.player.wx, this.player.wy, b.wx, b.wy, b.atkAngle, atk.range, atk.arc / 2 + 0.1)) {
            this.damagePlayer(atk.damage, true);
          }
          for (const c of this.companions) {
            if (!c.downed && pointInCone(c.wx, c.wy, b.wx, b.wy, b.atkAngle, atk.range, atk.arc / 2 + 0.1)) {
              this.damageCompanion(c, atk.damage);
            }
          }
        }
      } else if (!b.activeFired) {
        b.activeFired = true;
        this.executeBossAttack(atk);
      }

      if (b.stateTimer <= 0) {
        b.burrowed = false;
        b.cooldowns[atk.id] = atk.cooldown / phaseSpd;
        // Combo chaining for unpredictable Soulslike pressure!
        if (atk.comboNext && Math.random() < (atk.comboChance || 0.5) * (b.phase === 2 ? 1.15 : 1.0)) {
          const nextAtk = this.bossDef.attacks.find((a) => a.id === atk.comboNext);
          if (nextAtk && (!nextAtk.phase2Only || b.phase === 2)) {
            this.startBossAttack(nextAtk, this.pickAggroTarget(), true);
            return;
          }
        }
        b.state = 'recover';
        b.stateTimer = atk.recovery / phaseSpd;
        b.currentAtk = null;
      }
      return;
    }

    if (b.state === 'recover') {
      b.stateTimer -= dt;
      if (b.stateTimer <= 0) {
        b.state = 'idle';
        b.stateTimer = b.phase === 2 ? 0.18 : 0.28;
      }
      return;
    }

    // Idle / stalk
    b.stateTimer -= dt;
    if (d > 1.85) {
      const next = clampToArena(
        b.wx + (dx / d) * this.bossDef.speed * phaseSpd * dt,
        b.wy + (dy / d) * this.bossDef.speed * phaseSpd * dt
      );
      b.wx = next.wx;
      b.wy = next.wy;
    }

    if (b.stateTimer <= 0) {
      let pool = this.bossDef.attacks.filter((a) => {
        if (a.phase2Only && b.phase < 2) return false;
        if ((b.cooldowns[a.id] || 0) > 0) return false;
        return true;
      });
      if (pool.length === 0) {
        b.stateTimer = 0.25;
        return;
      }
      // Avoid repeating the same attack twice in a row
      const nonRepeat = pool.filter((a) => a.id !== this.lastBossAtkId);
      if (nonRepeat.length > 0) pool = nonRepeat;

      const closePick = pool.filter((a) => ['cleave', 'slam', 'ring_wave', 'sweep_breath'].includes(a.type));
      const farPick = pool.filter((a) => ['lunge', 'leap', 'volley', 'hazard_pool', 'summon_line', 'burrow'].includes(a.type));
      let pickPool = pool;
      if (d < 3.1 && closePick.length > 0 && Math.random() < 0.72) pickPool = closePick;
      else if (d >= 3.1 && farPick.length > 0 && Math.random() < 0.78) pickPool = farPick;
      const chosen = pickPool[Math.floor(Math.random() * pickPool.length)];
      this.startBossAttack(chosen, tgt, false);
    }
  }

  startBossAttack(atk, tgt, isCombo = false) {
    const b = this.boss;
    b.currentAtk = atk;
    this.lastBossAtkId = atk.id;
    b.state = 'windup';
    b.stateTimer = (atk.windup || 0.4) / (b.phase === 2 ? 1.15 : 1.0);
    const dx = tgt.wx - b.wx;
    const dy = tgt.wy - b.wy;
    const len = Math.max(0.01, Math.hypot(dx, dy));
    b.atkDirX = dx / len;
    b.atkDirY = dy / len;
    b.atkAngle = Math.atan2(b.atkDirY, b.atkDirX);
    b.targetX = tgt.wx;
    b.targetY = tgt.wy;

    const tag = atk.delayed ? `HOLD: ${atk.name}` : (isCombo ? `CHAIN: ${atk.name}` : atk.name);
    this.setCallout(tag, Math.max(0.9, b.stateTimer + (atk.holdTime || 0)));

    const totalTele = b.stateTimer + (atk.holdTime || 0) + (atk.holdTime ? 0.16 : 0);
    const teleCol = atk.delayed ? '#ffba42' : atk.color;

    if (atk.type === 'slam' || atk.type === 'ring_wave') {
      this.telegraphs.push({ kind: 'circle', wx: b.wx, wy: b.wy, radius: atk.radius || 2.8, color: teleCol, life: totalTele, maxLife: totalTele, delayed: Boolean(atk.delayed) });
    } else if (atk.type === 'leap') {
      this.telegraphs.push({ kind: 'circle', wx: tgt.wx, wy: tgt.wy, radius: atk.radius, color: teleCol, life: totalTele + atk.duration, maxLife: totalTele + atk.duration, delayed: Boolean(atk.delayed) });
    } else if (atk.type === 'cleave' || atk.type === 'sweep_breath') {
      this.telegraphs.push({ kind: 'cone', wx: b.wx, wy: b.wy, angle: b.atkAngle, range: atk.range, arc: atk.arc, color: teleCol, life: b.stateTimer + (atk.holdTime ? 0.1 : 0), maxLife: b.stateTimer + (atk.holdTime ? 0.1 : 0), delayed: Boolean(atk.delayed) });
    } else if (atk.type === 'lunge') {
      const end = clampToArena(b.wx + b.atkDirX * atk.range, b.wy + b.atkDirY * atk.range);
      this.telegraphs.push({ kind: 'line', ax: b.wx, ay: b.wy, bx: end.wx, by: end.wy, width: atk.width, color: teleCol, life: b.stateTimer + (atk.holdTime ? 0.1 : 0), maxLife: b.stateTimer + (atk.holdTime ? 0.1 : 0), delayed: Boolean(atk.delayed) });
    } else if (atk.type === 'hazard_pool') {
      for (let i = 0; i < (atk.count || 3); i++) {
        const px = i === 0 ? tgt.wx : tgt.wx + (Math.random() - 0.5) * 5.2;
        const py = i === 0 ? tgt.wy : tgt.wy + (Math.random() - 0.5) * 5.2;
        const clamped = clampToArena(px, py);
        this.telegraphs.push({
          kind: 'circle',
          wx: clamped.wx,
          wy: clamped.wy,
          radius: atk.radius,
          color: atk.color,
          life: b.stateTimer + 0.14 * i,
          maxLife: b.stateTimer + 0.14 * i,
          onExpireDamage: atk.damage
        });
      }
    } else if (atk.type === 'summon_line') {
      for (let i = 0; i < (atk.count || 2); i++) {
        const horizontal = i % 2 === 0;
        const ax = horizontal ? 0.6 : clampToArena(tgt.wx + (i - 1) * 1.6, 1).wx;
        const ay = horizontal ? clampToArena(1, tgt.wy + (i - 1) * 1.5).wy : 0.6;
        const bx = horizontal ? ARENA_SIZE - 0.6 : ax;
        const by = horizontal ? ay : ARENA_SIZE - 0.6;
        this.telegraphs.push({
          kind: 'line',
          ax, ay, bx, by,
          width: atk.width || 1.0,
          color: atk.color,
          life: b.stateTimer + 0.12 * i,
          maxLife: b.stateTimer + 0.12 * i,
          onExpireDamage: atk.damage
        });
      }
    }
  }

  executeBossAttack(atk) {
    const b = this.boss;
    if (atk.type === 'cleave') {
      this.spawnBurst(b.wx + b.atkDirX * 1.6, b.wy + b.atkDirY * 1.6, atk.color, 12);
      if (pointInCone(this.player.wx, this.player.wy, b.wx, b.wy, b.atkAngle, atk.range, atk.arc / 2 + 0.12)) {
        this.damagePlayer(atk.damage, false);
      }
      for (const c of this.companions) {
        if (!c.downed && pointInCone(c.wx, c.wy, b.wx, b.wy, b.atkAngle, atk.range, atk.arc / 2 + 0.12)) {
          this.damageCompanion(c, atk.damage);
        }
      }
    } else if (atk.type === 'slam') {
      this.shake(0.28, 5);
      this.spawnBurst(b.wx, b.wy, atk.color, 18);
      this.checkCircleHit(b.wx, b.wy, atk.radius, atk.damage, true);
    } else if (atk.type === 'ring_wave') {
      this.shake(0.22, 4);
      this.audio.play('bossRoar');
      this.ringWaves.push({
        wx: b.wx,
        wy: b.wy,
        radius: 0.7,
        maxRadius: atk.maxRadius || 6.0,
        ringWidth: atk.ringWidth || 0.8,
        speed: atk.speed || 5.2,
        damage: atk.damage,
        color: atk.color,
        hitPlayer: false
      });
    } else if (atk.type === 'volley') {
      this.audio.play('arrow');
      const count = atk.count || 3;
      const spread = atk.spread || 0.45;
      for (let i = 0; i < count; i++) {
        const off = count === 1 ? 0 : (i / (count - 1) - 0.5) * spread * 2;
        const ang = b.atkAngle + off;
        this.projectiles.push({
          from: 'boss',
          wx: b.wx,
          wy: b.wy,
          vx: Math.cos(ang) * (atk.speed || 5.5),
          vy: Math.sin(ang) * (atk.speed || 5.5),
          damage: atk.damage,
          radius: 0.42,
          color: atk.color,
          life: 2.6
        });
      }
    }
  }

  updateRingWaves(dt) {
    for (let i = this.ringWaves.length - 1; i >= 0; i--) {
      const rw = this.ringWaves[i];
      rw.radius += rw.speed * dt;
      if (!rw.hitPlayer) {
        const d = dist(this.player.wx, this.player.wy, rw.wx, rw.wy);
        if (Math.abs(d - rw.radius) <= rw.ringWidth * 0.55) {
          rw.hitPlayer = true;
          this.damagePlayer(rw.damage, true);
        }
      }
      if (rw.radius >= rw.maxRadius) this.ringWaves.splice(i, 1);
    }
  }

  checkCircleHit(wx, wy, radius, damage, isAoe = false) {
    if (dist(this.player.wx, this.player.wy, wx, wy) <= radius) {
      this.damagePlayer(damage, isAoe);
    }
    for (const c of this.companions) {
      if (!c.downed && dist(c.wx, c.wy, wx, wy) <= radius) {
        this.damageCompanion(c, damage);
      }
    }
  }

  checkLineHit(wx, wy, width, damage) {
    if (dist(this.player.wx, this.player.wy, wx, wy) <= width + 0.35) {
      this.damagePlayer(damage, false);
    }
  }

  updateTelegraphs(dt) {
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const t = this.telegraphs[i];
      t.life -= dt;
      if (t.life <= 0) {
        if (t.onExpireDamage) {
          if (t.kind === 'circle') {
            this.spawnBurst(t.wx, t.wy, t.color, 12);
            this.shake(0.16, 3);
            this.checkCircleHit(t.wx, t.wy, t.radius, t.onExpireDamage, true);
          } else if (t.kind === 'line') {
            this.shake(0.16, 3);
            if (pointInSegment(this.player.wx, this.player.wy, t.ax, t.ay, t.bx, t.by, t.width * 0.55)) {
              this.damagePlayer(t.onExpireDamage, true);
            }
          }
        }
        this.telegraphs.splice(i, 1);
      }
    }
  }

  updateCompanions(dt) {
    if (this.partyActiveTimer <= 0) return;
    const b = this.boss;
    for (const c of this.companions) {
      if (c.downed) continue;
      c.animTime += dt;
      c.hitFlash = Math.max(0, c.hitFlash - dt);
      c.cd = Math.max(0, c.cd - dt);

      const dx = b.wx - c.wx;
      const dy = b.wy - c.wy;
      const d = Math.max(0.05, Math.hypot(dx, dy));

      const speed = 3.3;
      if (d > c.preferredRange + 0.5) {
        const next = clampToArena(c.wx + (dx / d) * speed * dt, c.wy + (dy / d) * speed * dt);
        c.wx = next.wx;
        c.wy = next.wy;
      } else if (d < c.preferredRange - 0.9 && (c.classId === 'longbowman' || c.classId === 'friar')) {
        const next = clampToArena(c.wx - (dx / d) * speed * dt, c.wy - (dy / d) * speed * dt);
        c.wx = next.wx;
        c.wy = next.wy;
      }

      if (c.cd <= 0 && !b.burrowed) {
        const rallyMult = 1.4;
        if (c.classId === 'longbowman') {
          const shots = c.level >= 3 ? 3 : (c.level >= 2 ? 2 : 1);
          const angBase = Math.atan2(dy, dx);
          for (let i = 0; i < shots; i++) {
            const off = shots === 1 ? 0 : (i - (shots - 1) / 2) * 0.16;
            this.projectiles.push({
              from: 'ally',
              wx: c.wx,
              wy: c.wy,
              vx: Math.cos(angBase + off) * 7.2,
              vy: Math.sin(angBase + off) * 7.2,
              damage: Math.round(c.damage * rallyMult),
              poise: c.poise,
              radius: 0.3,
              color: '#f2e4b8',
              life: 1.8
            });
          }
          this.audio.play('arrow');
          c.cd = c.baseCd / rallyMult;
        } else if (c.classId === 'friar') {
          this.healZones.push({
            wx: this.player.wx,
            wy: this.player.wy,
            radius: 1.85,
            healPerSec: 12 + c.level * 5,
            life: 3.4,
            tick: 0.25
          });
          this.addFloater(c.wx, c.wy, 'BLESSING!', '#8df5a0', 22);
          c.cd = c.baseCd / rallyMult;
        } else if (d <= c.preferredRange + 1.1) {
          this.damageBoss(Math.round(c.damage * rallyMult), Math.round(c.poise * rallyMult), '#e8e0cc', false);
          this.gore.spawnHitSpray(b.wx, b.wy, dx / d, dy / d, 'ally');
          c.cd = c.baseCd / rallyMult;
        }
      }
    }
  }

  updateProjectiles(dt) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.wx += pr.vx * dt;
      pr.wy += pr.vy * dt;
      pr.life -= dt;
      if (pr.life <= 0 || pr.wx < 0 || pr.wy < 0 || pr.wx > ARENA_SIZE || pr.wy > ARENA_SIZE) {
        this.projectiles.splice(i, 1);
        continue;
      }
      if (pr.from === 'ally') {
        if (!this.boss.burrowed && dist(pr.wx, pr.wy, this.boss.wx, this.boss.wy) < this.bossDef.radius + pr.radius) {
          this.damageBoss(pr.damage, pr.poise || 4, pr.color, false);
          this.gore.spawnHitSpray(this.boss.wx, this.boss.wy, pr.vx, pr.vy, 'ally');
          this.projectiles.splice(i, 1);
        }
      } else {
        if (dist(pr.wx, pr.wy, this.player.wx, this.player.wy) < 0.55 + pr.radius) {
          this.damagePlayer(pr.damage, false);
          this.projectiles.splice(i, 1);
          continue;
        }
        let hitAlly = false;
        for (const c of this.companions) {
          if (!c.downed && dist(pr.wx, pr.wy, c.wx, c.wy) < 0.5 + pr.radius) {
            this.damageCompanion(c, pr.damage);
            hitAlly = true;
            break;
          }
        }
        if (hitAlly) this.projectiles.splice(i, 1);
      }
    }
  }

  updateHealZones(dt) {
    for (let i = this.healZones.length - 1; i >= 0; i--) {
      const z = this.healZones[i];
      z.life -= dt;
      z.tick -= dt;
      if (z.tick <= 0) {
        z.tick = 0.5;
        if (dist(this.player.wx, this.player.wy, z.wx, z.wy) <= z.radius && this.player.hp < this.player.maxHp) {
          const h = Math.round(z.healPerSec * 0.5);
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + h);
          this.addFloater(this.player.wx, this.player.wy, `+${h}`, '#8df5a0', 22);
        }
        for (const c of this.companions) {
          if (!c.downed && dist(c.wx, c.wy, z.wx, z.wy) <= z.radius && c.hp < c.maxHp) {
            c.hp = Math.min(c.maxHp, c.hp + Math.round(z.healPerSec * 0.5));
          }
        }
      }
      if (z.life <= 0) this.healZones.splice(i, 1);
    }
  }

  updateEmberZones(dt) {
    for (let i = this.emberZones.length - 1; i >= 0; i--) {
      const z = this.emberZones[i];
      z.life -= dt;
      z.tick -= dt;
      if (z.tick <= 0) {
        z.tick = 0.5;
        if (!this.boss.burrowed && dist(this.boss.wx, this.boss.wy, z.wx, z.wy) <= z.radius + this.bossDef.radius) {
          this.damageBoss(8, 3, '#ff9645', false);
        }
      }
      if (z.life <= 0) this.emberZones.splice(i, 1);
    }
  }

  drawIsoEllipse(ctx, wx, wy, r, fill, stroke, lineW = 1.5) {
    const p = worldToScreen(wx, wy, ORIGIN_X, ORIGIN_Y);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, r * (TILE_W / 2), r * (TILE_H / 2), 0, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW;
      ctx.stroke();
    }
    ctx.restore();
  }

  render(ctx) {
    ctx.save();
    if (this.shakeTime > 0) {
      const ox = (Math.random() - 0.5) * this.shakeMag * 2;
      const oy = (Math.random() - 0.5) * this.shakeMag * 2;
      ctx.translate(Math.round(ox), Math.round(oy));
    }

    // Blit pre-rendered rich TheoTown town district backdrop
    if (this.staticBgCanvas) {
      ctx.drawImage(this.staticBgCanvas, 0, 0);
    }

    // Animated river / subterranean cave water tiles
    if (this.riverTiles.length > 0) {
      const frame = Math.floor(this.time * 2) % 2;
      for (const rt of this.riverTiles) {
        const wSpr = this.atlas.tiles[`${rt.kind}${frame}`];
        if (!wSpr) continue;
        const p = worldToScreen(rt.wx, rt.wy, ORIGIN_X, ORIGIN_Y);
        ctx.drawImage(wSpr, Math.round(p.x - 16), Math.round(p.y));
      }
    }

    const animFrame = Math.floor(this.time * 7) % 2;

    // Back dynamic props (windmills, braziers, candelabras, cave torches, glowing crystals)
    const drawDynProp = (pr) => {
      const p = worldToScreen(pr.wx, pr.wy, ORIGIN_X, ORIGIN_Y);
      if (pr.id === 'brazier' || pr.id === 'candelabra' || pr.id === 'cave_torch') {
        const spr = this.atlas.buildings[`${pr.id}${animFrame}`];
        ctx.drawImage(spr, Math.round(p.x - spr.width / 2), Math.round(p.y - spr.height + 6));
        ctx.fillStyle = pr.id === 'candelabra' ? 'rgba(255, 224, 140, 0.14)' : 'rgba(255, 185, 76, 0.18)';
        ctx.beginPath();
        ctx.arc(p.x, p.y - 16, 22 + animFrame * 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.id === 'crystal_glow') {
        const spr = this.atlas.buildings[`crystal_glow${Math.floor(this.time * 2.5) % 2}`];
        ctx.drawImage(spr, Math.round(p.x - spr.width / 2), Math.round(p.y - spr.height + 6));
        ctx.fillStyle = 'rgba(72, 232, 220, 0.18)';
        ctx.beginPath();
        ctx.arc(p.x, p.y - 12, 26 + Math.sin(this.time * 3 + pr.wx) * 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.id === 'windmill') {
        const mSpr = this.atlas.buildings.windmill;
        const blades = this.atlas.buildings.windmill_blades;
        ctx.drawImage(mSpr, Math.round(p.x - mSpr.width / 2), Math.round(p.y - mSpr.height + 6));
        ctx.save();
        ctx.translate(Math.round(p.x), Math.round(p.y - 34));
        ctx.rotate(this.time * 0.9);
        ctx.drawImage(blades, -23, -23);
        ctx.restore();
      } else {
        const spr = this.atlas.buildings[pr.id];
        if (spr) ctx.drawImage(spr, Math.round(p.x - spr.width / 2), Math.round(p.y - spr.height + 6));
      }
    };

    for (const pr of this.dynamicProps) {
      if (!pr.foreground) drawDynProp(pr);
    }

    // Persistent blood pools, streaks & settled flesh/guts BEFORE telegraphs
    this.gore.renderFloorStains(ctx);

    // Ember trail zones
    for (const z of this.emberZones) {
      this.drawIsoEllipse(ctx, z.wx, z.wy, z.radius, 'rgba(255, 128, 42, 0.34)', '#ffae3b', 1);
    }

    // Healing circles
    for (const z of this.healZones) {
      this.drawIsoEllipse(ctx, z.wx, z.wy, z.radius, 'rgba(116, 235, 138, 0.24)', 'rgba(140, 255, 165, 0.85)', 2);
    }

    // Expanding shockwave rings (dodge through!)
    for (const rw of this.ringWaves) {
      this.drawIsoEllipse(ctx, rw.wx, rw.wy, rw.radius, null, rw.color, 5);
      this.drawIsoEllipse(ctx, rw.wx, rw.wy, rw.radius, null, '#fff8d4', 1.5);
    }

    // Ground telegraphs
    for (const t of this.telegraphs) {
      const pct = Math.max(0, Math.min(1, 1 - t.life / t.maxLife));
      const fillAlpha = t.delayed ? 'rgba(255, 180, 42, 0.22)' : 'rgba(220, 60, 50, 0.22)';
      if (t.kind === 'circle') {
        this.drawIsoEllipse(ctx, t.wx, t.wy, t.radius, fillAlpha, t.color, 1.5);
        this.drawIsoEllipse(ctx, t.wx, t.wy, t.radius * pct, t.delayed ? 'rgba(255, 220, 90, 0.32)' : 'rgba(245, 95, 65, 0.32)', null);
      } else if (t.kind === 'cone') {
        const steps = 10;
        const pts = [worldToScreen(t.wx, t.wy, ORIGIN_X, ORIGIN_Y)];
        for (let i = 0; i <= steps; i++) {
          const a = t.angle - t.arc / 2 + (t.arc * i) / steps;
          pts.push(worldToScreen(t.wx + Math.cos(a) * t.range, t.wy + Math.sin(a) * t.range, ORIGIN_X, ORIGIN_Y));
        }
        ctx.beginPath();
        pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.closePath();
        ctx.fillStyle = t.delayed ? `rgba(255, 195, 60, ${0.18 + pct * 0.28})` : `rgba(235, 70, 50, ${0.18 + pct * 0.28})`;
        ctx.fill();
        ctx.strokeStyle = t.color;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (t.kind === 'line') {
        const pa = worldToScreen(t.ax, t.ay, ORIGIN_X, ORIGIN_Y);
        const pb = worldToScreen(t.bx, t.by, ORIGIN_X, ORIGIN_Y);
        ctx.save();
        ctx.strokeStyle = t.delayed ? `rgba(255, 195, 60, ${0.26 + pct * 0.34})` : `rgba(235, 70, 50, ${0.26 + pct * 0.34})`;
        ctx.lineWidth = Math.max(8, t.width * 18);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
        ctx.strokeStyle = t.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Active sweeping breath cone highlight
    if (this.boss.state === 'active' && this.boss.currentAtk?.type === 'sweep_breath') {
      const atk = this.boss.currentAtk;
      const pts = [worldToScreen(this.boss.wx, this.boss.wy, ORIGIN_X, ORIGIN_Y)];
      for (let i = 0; i <= 6; i++) {
        const a = this.boss.atkAngle - atk.arc / 2 + (atk.arc * i) / 6;
        pts.push(worldToScreen(this.boss.wx + Math.cos(a) * atk.range, this.boss.wy + Math.sin(a) * atk.range, ORIGIN_X, ORIGIN_Y));
      }
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 148, 42, 0.5)';
      ctx.fill();
    }

    // Dodge after-images (HD knight silhouette)
    for (const g of this.ghosts) {
      const gp = worldToScreen(g.wx, g.wy, ORIGIN_X, ORIGIN_Y);
      ctx.globalAlpha = g.life * 1.9;
      this.atlas.drawHdSprite(ctx, this.atlas.getKnight(this.run.armourTier, this.run.weaponTier, 0), gp.x, gp.y, false, 5);
      ctx.globalAlpha = 1;
    }

    const actors = [];

    // HD Detailed Boss (with amber HOLD tint, crisp white FLASH tint, or burrow rumble)
    actors.push({
      sort: this.boss.wx + this.boss.wy,
      draw: () => {
        if (this.boss.burrowed) {
          this.drawIsoEllipse(ctx, this.boss.targetX, this.boss.targetY, 1.0 + Math.sin(this.time * 18) * 0.25, 'rgba(60, 42, 32, 0.6)', '#ffae42', 2);
          return;
        }
        const bp = worldToScreen(this.boss.wx, this.boss.wy, ORIGIN_X, ORIGIN_Y);
        const hop = this.boss.state === 'active' && this.boss.currentAtk?.type === 'leap'
          ? Math.sin((1 - Math.max(0, this.boss.stateTimer / this.boss.currentAtk.duration)) * Math.PI) * 52
          : (this.boss.state === 'hold' ? -4 : Math.sin(this.boss.animTime * 4) * 1.5);

        let spr = this.atlas.bosses[this.bossDef.spriteId];
        if (this.boss.state === 'flash' || this.boss.hitFlash > 0) spr = this.atlas.bossesFlash[this.bossDef.spriteId];
        else if (this.boss.state === 'hold') spr = this.atlas.bossesCharge[this.bossDef.spriteId];

        const labelY = Math.round(bp.y - (spr.dh || 88) - 2);
        this.atlas.drawHdSprite(ctx, spr, bp.x, bp.y - hop, this.boss.facing < 0, 8);

        if (this.boss.state === 'hold') {
          ctx.fillStyle = '#ffe078';
          ctx.font = 'bold 9px Courier New, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('WAIT...', Math.round(bp.x), labelY);
          ctx.textAlign = 'left';
        } else if (this.boss.state === 'flash') {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px Courier New, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('✦ DODGE! ✦', Math.round(bp.x), labelY - 2);
          ctx.textAlign = 'left';
        } else if (this.boss.state === 'staggered') {
          ctx.fillStyle = '#ffd447';
          ctx.font = 'bold 9px Courier New, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('★ STAGGERED ★', Math.round(bp.x), labelY);
          ctx.textAlign = 'left';
        }
      }
    });

    // HD Companions (only appear during the 10-second R Party Rally!)
    if (this.partyActiveTimer > 0) {
      for (const c of this.companions) {
        actors.push({
          sort: c.wx + c.wy,
          draw: () => {
            const cp = worldToScreen(c.wx, c.wy, ORIGIN_X, ORIGIN_Y);
            const f = Math.floor(c.animTime * 4) % 2;
            ctx.save();
            if (c.downed) ctx.globalAlpha = 0.42;
            this.atlas.drawHdSprite(ctx, this.atlas.companions[c.classId][f], cp.x, cp.y, false, 5);
            ctx.restore();
          }
        });
      }
    }

    // HD Player Knight & Mounted Destrier
    actors.push({
      sort: this.player.wx + this.player.wy,
      draw: () => {
        const pp = worldToScreen(this.player.wx, this.player.wy, ORIGIN_X, ORIGIN_Y);
        const frame = this.player.walkAnim > 0 ? (Math.floor(this.player.walkAnim) % 2) : 0;
        if (this.player.iFrames > 0 && Math.floor(this.time * 24) % 2 === 0 && this.player.chargeTimer <= 0) {
          ctx.globalAlpha = 0.55;
        }
        if (this.player.chargeTimer > 0 || this.player.chargeStartup > 0) {
          const hSpr = this.atlas.horses[this.run.horseTier]?.[frame] || this.atlas.horses[0][0];
          this.atlas.drawHdSprite(ctx, hSpr, pp.x, pp.y, this.player.chargeDirX < this.player.chargeDirY, 6);
          this.atlas.drawHdSprite(ctx, this.atlas.getKnight(this.run.armourTier, this.run.weaponTier, frame), pp.x, pp.y - 16, false, 5);
        } else {
          this.atlas.drawHdSprite(ctx, this.atlas.getKnight(this.run.armourTier, this.run.weaponTier, frame), pp.x, pp.y, false, 5);
        }
        ctx.globalAlpha = 1;
        if (this.rallyTimer > 0) {
          this.drawIsoEllipse(ctx, this.player.wx, this.player.wy, 0.72, null, 'rgba(248, 208, 107, 0.85)', 1.5);
        } else if (this.secondWindTimer > 0) {
          this.drawIsoEllipse(ctx, this.player.wx, this.player.wy, 0.68, null, 'rgba(122, 230, 255, 0.85)', 1.5);
        } else if (this.counterReadyTimer > 0) {
          this.drawIsoEllipse(ctx, this.player.wx, this.player.wy, 0.65, null, 'rgba(255, 240, 120, 0.9)', 1.5);
        }
      }
    });

    actors.sort((a, b) => a.sort - b.sort);
    for (const act of actors) act.draw();

    // Sword slash arcs
    for (const s of this.slashes) {
      const pts = [];
      for (let i = 0; i <= 8; i++) {
        const a = s.angle - s.arc + (s.arc * 2 * i) / 8;
        pts.push(worldToScreen(s.wx + Math.cos(a) * s.range, s.wy + Math.sin(a) * s.range, ORIGIN_X, ORIGIN_Y));
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      pts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y - 10) : ctx.lineTo(pt.x, pt.y - 10)));
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Projectiles
    for (const pr of this.projectiles) {
      const pp = worldToScreen(pr.wx, pr.wy, ORIGIN_X, ORIGIN_Y);
      ctx.fillStyle = '#1b1620';
      ctx.fillRect(Math.round(pp.x - 4), Math.round(pp.y - 14), 8, 8);
      ctx.fillStyle = pr.color;
      ctx.fillRect(Math.round(pp.x - 3), Math.round(pp.y - 13), 6, 6);
    }

    // Foreground arena decorations
    for (const pr of this.dynamicProps) {
      if (!pr.foreground) continue;
      drawDynProp(pr);
    }

    // Pixel particles
    for (const pt of this.particles) {
      const p = worldToScreen(pt.wx, pt.wy, ORIGIN_X, ORIGIN_Y, pt.wz);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), pt.size, pt.size);
    }

    // Airborne blood jets, splash crowns, guts & bone chunks
    this.gore.renderAirborne(ctx);

    // Weather
    const wType = this.town.biome?.weather || 'mist';
    if (wType === 'rain') {
      ctx.fillStyle = 'rgba(180, 210, 240, 0.45)';
      for (const wp of this.weather) {
        ctx.fillRect(Math.round(wp.x), Math.round(wp.y), 1, 7);
      }
    } else if (wType === 'embers') {
      ctx.fillStyle = 'rgba(255, 196, 92, 0.65)';
      for (const wp of this.weather) {
        ctx.fillRect(Math.round(wp.x), Math.round(wp.y), 2, 2);
      }
    } else if (wType === 'leaves') {
      ctx.fillStyle = 'rgba(176, 198, 92, 0.65)';
      for (const wp of this.weather) {
        ctx.fillRect(Math.round(wp.x), Math.round(wp.y), 3, 2);
      }
    } else {
      ctx.fillStyle = 'rgba(220, 238, 230, 0.14)';
      for (const wp of this.weather) {
        ctx.fillRect(Math.round(wp.x), Math.round(wp.y), 18, 4);
      }
    }

    // Angled stained-glass light shafts (Bungay church & Lincoln cathedral)
    const shafts = this.arena?.backdrop?.lightShafts;
    if (shafts) {
      ctx.fillStyle = shafts.color;
      for (let i = 0; i < shafts.count; i++) {
        const sx = 175 + i * 95;
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx + 48, 0);
        ctx.lineTo(sx - 45, 360);
        ctx.lineTo(sx - 92, 360);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Floating glowing Will-o'-the-Wisps (Glastonbury & Durham cave)
    for (const wp of this.wisps) {
      const wx = wp.x + Math.sin(this.time * wp.spd + wp.phase) * 14;
      const wy = wp.y + Math.cos(this.time * wp.spd * 0.8 + wp.phase) * 9;
      ctx.fillStyle = wp.color;
      ctx.globalAlpha = 0.25 + Math.sin(this.time * 4 + wp.phase) * 0.1;
      ctx.beginPath();
      ctx.arc(wx, wy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.fillRect(Math.round(wx - 1), Math.round(wy - 1), 2, 2);
      ctx.globalAlpha = 1;
    }

    // Subtle atmospheric edge vignette (strongest in underground cave)
    const vig = this.arena?.backdrop?.vignetteAlpha || 0;
    if (vig > 0) {
      const vg = ctx.createRadialGradient(320, 190, 150, 320, 190, 385);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, `rgba(6,5,10,${vig})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, 640, 360);
    }

    if (this.pendingLightning > 0) {
      ctx.fillStyle = `rgba(255, 250, 225, ${this.pendingLightning * 1.4})`;
      ctx.fillRect(0, 0, 640, 360);
    }

    // Floating damage numbers
    ctx.font = 'bold 10px Courier New, monospace';
    ctx.textAlign = 'center';
    for (const f of this.floaters) {
      const fp = worldToScreen(f.wx, f.wy, ORIGIN_X, ORIGIN_Y, f.z);
      ctx.fillStyle = '#140e0e';
      ctx.fillText(f.text, Math.round(fp.x) + 1, Math.round(fp.y) + 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, Math.round(fp.x), Math.round(fp.y));
    }
    ctx.textAlign = 'left';

    ctx.restore();
  }
}
