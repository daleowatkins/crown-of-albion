import { LONDON_REQUIRED_TROPHIES, TOWNS, TOWN_MAP } from '../data/towns.js';
import { getBossById } from '../data/bosses.js';
import { getQuestById } from '../data/quests.js';
import {
  canTravelTo,
  getAvailableTowns,
  getHorseStats,
  getTravelPath,
  isTownLiberated
} from '../engine/state.js';

const ENGLAND_POLY = [
  [272, 34], [308, 30], [326, 52], [354, 86], [372, 114], [398, 128],
  [408, 152], [438, 158], [468, 178], [476, 206], [452, 224], [436, 240],
  [460, 256], [450, 278], [412, 286], [374, 294], [332, 292], [292, 298],
  [254, 306], [218, 316], [190, 326], [176, 318], [196, 296], [228, 272],
  [256, 258], [244, 240], [202, 242], [182, 226], [200, 198], [226, 178],
  [218, 158], [250, 152], [262, 126], [248, 102], [258, 72], [250, 48]
];

const TREES = [
  [335, 218], [312, 232], [296, 248], [372, 216], [344, 184], [312, 158],
  [392, 178], [416, 190], [292, 184], [298, 124], [348, 122], [278, 86],
  [324, 78], [420, 220], [238, 288], [282, 282], [402, 268], [246, 174], [352, 74]
];

function getTownIconKey(town, liberated) {
  if (town.id === 'london') return liberated ? 'town_guildhall_safe' : 'town_guildhall';
  if (town.id === 'canterbury' || town.id === 'lincoln' || town.id === 'york') {
    return liberated ? 'town_cathedral_safe' : 'town_cathedral';
  }
  if (town.id === 'windsor' || town.id === 'durham') {
    return liberated ? 'town_castle_safe' : 'town_castle';
  }
  return liberated ? 'town_safe' : 'town_cursed';
}

export class MapScene {
  constructor(atlas, callbacks) {
    this.atlas = atlas;
    this.callbacks = callbacks;
    this.time = 0;
    this.hoveredTownId = null;
    this.travelAnim = null;
    this.smoke = [];
  }

  enter(run) {
    this.run = run;
    this.travelAnim = null;
    this.hoveredTownId = run.currentTownId;
    this.smoke = [];
    this.callbacks.onStateChange?.();
  }

  update(dt) {
    this.time += dt;
    if (this.travelAnim && !this.travelAnim.paused) {
      const a = this.travelAnim;
      a.progress += dt * a.speed;
      const overall = (a.segIdx + a.progress) / Math.max(1, a.path.length - 1);

      // Kingdom Come–style mid-road event check!
      if (!a.eventChecked && overall >= 0.5) {
        a.eventChecked = true;
        if (Math.random() < (a.travelMode?.eventChance ?? 0.45)) {
          a.paused = true;
          const destTown = TOWN_MAP[a.targetTownId];
          this.callbacks.onMidRoadEvent?.(destTown, a.travelMode);
          return;
        }
      }

      if (a.progress >= 1) {
        a.segIdx += 1;
        a.progress = 0;
        if (a.segIdx >= a.path.length - 1) {
          const destId = a.targetTownId;
          this.travelAnim = null;
          this.callbacks.onArriveTown?.(destId);
        }
      }
    }
    // Gentle chimney smoke over liberated towns
    if (Math.random() < dt * 4) {
      const libs = TOWNS.filter((t) => isTownLiberated(this.run, t.id));
      if (libs.length > 0) {
        const pick = libs[Math.floor(Math.random() * libs.length)];
        this.smoke.push({ x: pick.mx - 2, y: pick.my - 20, vy: -8 - Math.random() * 5, life: 1.4 });
      }
    }
    for (let i = this.smoke.length - 1; i >= 0; i--) {
      const s = this.smoke[i];
      s.y += s.vy * dt;
      s.x += Math.sin(this.time * 2 + i) * 3 * dt;
      s.life -= dt;
      if (s.life <= 0) this.smoke.splice(i, 1);
    }
  }

  findTownAt(mx, my) {
    let best = null;
    let bestDist = 28;
    for (const t of TOWNS) {
      const d = Math.hypot(mx - t.mx, my - (t.my - 6));
      if (d < bestDist) {
        bestDist = d;
        best = t;
      }
    }
    return best;
  }

  onMouseMove(mx, my) {
    if (this.travelAnim) return;
    const town = this.findTownAt(mx, my);
    const id = town ? town.id : null;
    if (id !== this.hoveredTownId) {
      this.hoveredTownId = id;
      this.callbacks.onHoverTown?.(town);
    }
  }

  beginJourney(targetTownId, travelMode) {
    const path = getTravelPath(this.run, targetTownId);
    const hs = getHorseStats(this.run);
    this.travelAnim = {
      path,
      targetTownId,
      travelMode,
      segIdx: 0,
      progress: 0,
      paused: false,
      eventChecked: false,
      speed: Math.min(3.0, (1.1 + hs.travelSpeed / 180) * (travelMode?.speedMult || 1.0))
    };
  }

  resumeJourney() {
    if (this.travelAnim) {
      this.travelAnim.paused = false;
    }
  }

  onMouseDown(mx, my, button) {
    if (button !== 0 || this.travelAnim) return;
    const town = this.findTownAt(mx, my);
    if (!town) return;
    if (town.id === this.run.currentTownId) {
      this.callbacks.onArriveTown?.(town.id);
      return;
    }
    if (!canTravelTo(this.run, town.id)) {
      if (town.isFinal) {
        this.callbacks.onToast?.(`Defeat ${LONDON_REQUIRED_TROPHIES} regional bosses to unlock London.`);
      } else {
        this.callbacks.onToast?.('Defeat an adjoining town first to open that road.');
      }
      return;
    }
    // Open Travel Preparation modal (Horse, Stagecoach, Whole Party, Alone/Scout)
    if (this.callbacks.onSelectDestination) {
      this.callbacks.onSelectDestination(town);
    } else {
      this.beginJourney(town.id, { id: 'horse', speedMult: 1, eventChance: 0.4 });
      this.callbacks.onStartTravel?.(town);
    }
  }

  getRiderPos() {
    if (this.travelAnim) {
      const a = this.travelAnim;
      const from = TOWN_MAP[a.path[a.segIdx]];
      const to = TOWN_MAP[a.path[a.segIdx + 1]];
      if (from && to) {
        return {
          x: from.mx + (to.mx - from.mx) * a.progress,
          y: from.my + (to.my - from.my) * a.progress
        };
      }
    }
    const cur = TOWN_MAP[this.run.currentTownId] || TOWNS[0];
    return { x: cur.mx, y: cur.my };
  }

  getActiveQuestTownIds() {
    const ids = new Set();
    for (const entry of this.run.quests || []) {
      if (entry.status !== 'active') continue;
      const def = getQuestById(entry.id);
      if (def && def.targetTowns) {
        for (const tid of def.targetTowns) ids.add(tid);
      }
    }
    return ids;
  }

  render(ctx) {
    // Bleak storm-ash sea background
    ctx.fillStyle = '#14222c';
    ctx.fillRect(0, 0, 640, 360);

    ctx.fillStyle = '#1a2c38';
    ctx.fillRect(150, 20, 360, 315);

    ctx.fillStyle = '#253c4d';
    for (let y = 16; y < 350; y += 22) {
      const offset = ((Math.floor(this.time * 12) + y * 3) % 44);
      for (let x = offset - 20; x < 640; x += 48) {
        ctx.fillRect(x, y, 12, 2);
        ctx.fillRect(x + 2, y - 1, 6, 1);
      }
    }

    // Coastal shallow foam
    ctx.save();
    ctx.translate(0, 3);
    ctx.beginPath();
    ENGLAND_POLY.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(130, 194, 218, 0.45)';
    ctx.stroke();
    ctx.restore();

    // Island cliff base
    ctx.save();
    ctx.translate(0, 6);
    ctx.fillStyle = '#3e5435';
    ctx.beginPath();
    ENGLAND_POLY.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Landmass fill (withered dark ash-olive ruined England)
    ctx.fillStyle = '#3c4d32';
    ctx.beginPath();
    ENGLAND_POLY.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#181f14';
    ctx.stroke();

    // Highland contours & moorlands
    ctx.fillStyle = '#47573a';
    ctx.fillRect(286, 172, 118, 92);
    ctx.fillRect(318, 120, 72, 62);
    ctx.fillStyle = '#2f3828';
    ctx.fillRect(262, 54, 48, 72);
    ctx.fillRect(198, 198, 52, 42);

    // Major English rivers
    ctx.strokeStyle = '#4a91ba';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(332, 256);
    ctx.lineTo(398, 226);
    ctx.lineTo(448, 238);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(268, 204);
    ctx.lineTo(256, 240);
    ctx.lineTo(240, 260);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(306, 58);
    ctx.lineTo(340, 62);
    ctx.stroke();

    // Sea labels (parchment cartography vibe)
    ctx.font = 'italic 10px Georgia, serif';
    ctx.fillStyle = 'rgba(210, 232, 242, 0.45)';
    ctx.fillText('North Sea', 494, 130);
    ctx.fillText('Irish Sea', 120, 152);
    ctx.fillText('English Channel', 310, 326);

    // Trees
    for (const [tx, ty] of TREES) {
      ctx.fillStyle = '#34612b';
      ctx.fillRect(tx - 3, ty - 4, 6, 5);
      ctx.fillStyle = '#4a853c';
      ctx.fillRect(tx - 2, ty - 6, 4, 4);
      ctx.fillStyle = '#4a301e';
      ctx.fillRect(tx - 1, ty, 2, 2);
    }

    const available = new Set(getAvailableTowns(this.run));
    const questTowns = this.getActiveQuestTownIds();

    // Roads between towns
    const drawnEdges = new Set();
    for (const t of TOWNS) {
      for (const nbId of t.neighbors) {
        const key = [t.id, nbId].sort().join('|');
        if (drawnEdges.has(key)) continue;
        drawnEdges.add(key);
        const nb = TOWN_MAP[nbId];
        if (!nb) continue;
        const open = available.has(t.id) && available.has(nb.id);
        ctx.strokeStyle = open ? '#dfd0a8' : 'rgba(65, 58, 48, 0.5)';
        ctx.lineWidth = open ? 3 : 2;
        ctx.setLineDash(open ? [5, 3] : [3, 4]);
        ctx.beginPath();
        ctx.moveTo(t.mx, t.my);
        ctx.lineTo(nb.mx, nb.my);
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);

    // Towns with bespoke TheoTown miniature silhouettes
    for (const t of TOWNS) {
      const liberated = isTownLiberated(this.run, t.id);
      const isAvail = available.has(t.id);
      const isCurrent = t.id === this.run.currentTownId;
      const isHover = t.id === this.hoveredTownId;
      const lockedFinal = t.isFinal && this.run.defeatedBosses.length < LONDON_REQUIRED_TROPHIES;

      ctx.fillStyle = isHover ? '#f7d56a' : (isCurrent ? '#7ad16f' : 'rgba(28, 22, 18, 0.55)');
      ctx.beginPath();
      ctx.ellipse(t.mx, t.my + 2, isHover ? 16 : 13, isHover ? 8 : 6, 0, 0, Math.PI * 2);
      ctx.fill();

      const icon = this.atlas.mapIcons[getTownIconKey(t, liberated)];
      ctx.globalAlpha = (isAvail || isCurrent || liberated) ? 1 : 0.45;
      ctx.drawImage(icon, Math.round(t.mx - 13), Math.round(t.my - 23));
      ctx.globalAlpha = 1;

      // Swirling dark mist cloud above undefeated boss towns
      if (!liberated) {
        const cx = t.mx + Math.sin(this.time * 1.4 + t.mx) * 3;
        ctx.fillStyle = lockedFinal ? 'rgba(30, 26, 36, 0.45)' : 'rgba(38, 24, 34, 0.55)';
        ctx.fillRect(Math.round(cx - 9), Math.round(t.my - 29), 18, 4);
        ctx.fillRect(Math.round(cx - 6), Math.round(t.my - 32), 12, 3);
      }

      if (!liberated && isAvail && !lockedFinal) {
        const pulse = Math.sin(this.time * 4 + t.mx) * 2;
        ctx.strokeStyle = 'rgba(238, 92, 83, 0.78)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(t.mx, t.my + 2, 14 + pulse, 7 + pulse * 0.4, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Active Quest Target indicator (!)
      if (questTowns.has(t.id) && !liberated) {
        const bob = Math.sin(this.time * 6) * 2;
        ctx.fillStyle = '#1b1620';
        ctx.fillRect(Math.round(t.mx + 8), Math.round(t.my - 28 + bob), 8, 10);
        ctx.fillStyle = '#f8d46c';
        ctx.font = 'bold 9px Courier New, monospace';
        ctx.fillText('!', Math.round(t.mx + 10), Math.round(t.my - 20 + bob));
      }

      // Label banner
      ctx.font = 'bold 9px Courier New, monospace';
      const label = lockedFinal ? 'London (Locked)' : t.name;
      const tw = ctx.measureText(label).width;
      const lx = Math.round(t.mx - tw / 2 - 4);
      const ly = Math.round(t.my + 8);
      ctx.fillStyle = isHover ? '#3d2817' : 'rgba(20, 15, 14, 0.86)';
      ctx.fillRect(lx, ly, tw + 8, 12);
      ctx.strokeStyle = liberated ? '#f0be4a' : (isAvail ? '#d96b52' : '#5e5652');
      ctx.lineWidth = 1;
      ctx.strokeRect(lx + 0.5, ly + 0.5, tw + 7, 11);
      ctx.fillStyle = liberated ? '#ffe394' : (isAvail ? '#fff4e0' : '#9c9690');
      ctx.fillText(label, lx + 4, ly + 9);
    }

    // Chimney smoke particles
    for (const s of this.smoke) {
      ctx.fillStyle = `rgba(242, 238, 226, ${Math.max(0, s.life * 0.4)})`;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), 3, 3);
    }

    // Traveller icon (distinct stagecoach carriage, party banner, or horse rider)
    const rp = this.getRiderPos();
    const bob = Math.sin(this.time * 9) * (this.travelAnim && !this.travelAnim.paused ? 2 : 0.6);
    if (this.travelAnim?.travelMode?.id === 'stagecoach') {
      const cx = Math.round(rp.x);
      const cy = Math.round(rp.y - 10 + bob);
      ctx.fillStyle = '#2b1b12';
      ctx.fillRect(cx - 10, cy - 3, 18, 9);
      ctx.fillStyle = '#9e3e28';
      ctx.fillRect(cx - 9, cy - 2, 16, 6);
      ctx.fillStyle = '#f5d273';
      ctx.fillRect(cx - 5, cy - 1, 8, 3);
      ctx.fillStyle = '#1b1620';
      ctx.fillRect(cx - 8, cy + 5, 4, 4);
      ctx.fillRect(cx + 3, cy + 5, 4, 4);
    } else {
      ctx.drawImage(this.atlas.mapIcons.rider, Math.round(rp.x - 9), Math.round(rp.y - 18 + bob));
      if (this.travelAnim?.travelMode?.id === 'party_march') {
        ctx.drawImage(this.atlas.mapIcons.rider, Math.round(rp.x - 19), Math.round(rp.y - 14 - bob * 0.5));
      }
    }

    // Kingdom Come–style pulsing Road Encounter Stop Emblem
    if (this.travelAnim?.paused) {
      const ring = 12 + Math.sin(this.time * 8) * 3;
      ctx.strokeStyle = '#f8d46c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y - 10, ring, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#1b1620';
      ctx.fillRect(Math.round(rp.x - 5), Math.round(rp.y - 31), 10, 11);
      ctx.fillStyle = '#f8d46c';
      ctx.font = 'bold 10px Courier New, monospace';
      ctx.fillText('!', Math.round(rp.x - 3), Math.round(rp.y - 22));
    }

    // Compass rose
    const cx = 592;
    const cy = 296;
    ctx.fillStyle = 'rgba(22, 18, 16, 0.58)';
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9bc7a';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#f5d273';
    ctx.fillRect(cx - 1, cy - 16, 2, 32);
    ctx.fillRect(cx - 16, cy - 1, 32, 2);
    ctx.font = 'bold 8px Georgia, serif';
    ctx.fillText('N', cx - 3, cy - 18);
  }

  getTownSummary(townId) {
    const t = TOWN_MAP[townId];
    if (!t) return null;
    const boss = t.bossId ? getBossById(t.bossId) : null;
    return {
      town: t,
      boss,
      liberated: isTownLiberated(this.run, t.id),
      available: canTravelTo(this.run, t.id),
      lockedFinal: Boolean(t.isFinal && this.run.defeatedBosses.length < LONDON_REQUIRED_TROPHIES)
    };
  }
}
