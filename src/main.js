import { LONDON_REQUIRED_TROPHIES, TOWNS, TOWN_MAP } from './data/towns.js';
import { BOSS_LIST, getBossById } from './data/bosses.js';
import {
  WEAPONS,
  ARMOURS,
  PROVISIONS,
  HORSES,
  TACK_UPGRADES,
  COMPANION_CLASSES,
  ROADSIDE_EVENTS,
  META_UPGRADES,
  MAX_PARTY_SIZE
} from './data/upgrades.js';
import { RELICS, STRANGER_RUMOURS, getQuestById } from './data/quests.js';
import {
  TOWN_HISTORY,
  BOSS_HISTORY,
  TRAVEL_MODES,
  TRAVEL_EVENTS
} from './data/history.js';
import {
  loadMeta,
  saveMeta,
  buyMetaUpgrade,
  createInitialRunState,
  getPlayerStats,
  getHorseStats,
  getProvisionCost,
  getTackCost,
  buyWeaponUpgrade,
  buyArmourUpgrade,
  buyProvision,
  buyHorseUpgrade,
  buyTackUpgrade,
  getTavernMercenaries,
  recruitCompanion,
  upgradeCompanion,
  getPeddlerStock,
  buyPeddlerRelic,
  buyTavernAle,
  getTownQuestOffer,
  acceptQuest,
  claimQuestReward,
  isTownLiberated,
  markTownLiberated,
  canUseTravelMode,
  applyTravelModeDepart,
  collectLootOrb,
  restAtBonfire,
  getLevelUpCost,
  buyStatLevel,
  kindleBonfire
} from './engine/state.js';
import { SoundEngine } from './engine/audio.js';
import { MobileController, isTouchDevice } from './engine/mobile.js';
import { createSpriteAtlas } from './graphics/sprites.js';
import { TitleScene } from './scenes/titleScene.js';
import { MapScene } from './scenes/mapScene.js';
import { TownScene } from './scenes/townScene.js';
import { InteriorScene } from './scenes/interiorScene.js';
import { TavernScene } from './scenes/tavernScene.js';
import { CombatScene } from './scenes/combatScene.js';
import { AleMiniGame } from './scenes/aleMiniGame.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const LOGICAL_W = 640;
const LOGICAL_H = 360;
ctx.imageSmoothingEnabled = true;

const hudLayer = document.getElementById('hud-layer');
const tavernOverlay = document.getElementById('tavern-overlay');
const modalLayer = document.getElementById('modal-layer');

const meta = loadMeta();
const audio = new SoundEngine(meta.muted);
const atlas = createSpriteAtlas();

let run = createInitialRunState(meta);
let mode = 'title'; // title | map | town | combat | tavern
let lastVictoryInfo = null;
let toastTimer = null;
let hoveredTownId = run.currentTownId;

const titleScene = new TitleScene(atlas);
const mapScene = new MapScene(atlas, {
  onHoverTown: (town) => {
    hoveredTownId = town ? town.id : null;
    renderMapHud();
  },
  onSelectDestination: (town) => openTravelModal(town),
  onStartTravel: (town) => {
    audio.play('click');
    showToast(`Riding toward ${town.name}...`);
  },
  onMidRoadEvent: (destTown, travelMode) => handleMidRoadEvent(destTown, travelMode),
  onArriveTown: (townId) => handleArriveTown(townId),
  onToast: (msg) => showToast(msg),
  onStateChange: () => renderMapHud()
});
const townScene = new TownScene(atlas, {
  onInteract: (it) => handleTownInteract(it)
});
const interiorScene = new InteriorScene(atlas, {
  onInteract: (it) => handleInteriorInteract(it)
});
const tavernScene = new TavernScene(atlas, {
  onInteract: (npcId) => handleTavernInteract(npcId)
});
const combatScene = new CombatScene(atlas, audio, {
  onVictory: () => handleCombatVictory(),
  onDefeat: () => handleCombatDefeat(),
  onStateChange: () => renderCombatHud()
});
const aleMiniGame = new AleMiniGame({
  onComplete: (result, kept) => handleAleComplete(result, kept)
});

const mobileControls = new MobileController(document.getElementById('mobile-controls'), {
  onMove: (x, y) => {
    if (mode === 'combat') combatScene.setVirtualMove(x, y);
    else if (mode === 'town') townScene.setVirtualMove(x, y);
    else if (mode === 'interior') interiorScene.setVirtualMove(x, y);
    else if (mode === 'tavern') tavernScene.setVirtualMove(x, y);
  },
  onLightAttack: () => { audio.unlock(); combatScene.triggerMobileLight(); },
  onHeavyAttack: () => { audio.unlock(); combatScene.triggerMobileHeavy(); },
  onDodge: () => { audio.unlock(); combatScene.triggerMobileDodge(); },
  onFlask: () => { audio.unlock(); combatScene.tryFlask(); },
  onTonic: () => { audio.unlock(); combatScene.tryStaminaFlask(); },
  onCharge: () => { audio.unlock(); combatScene.tryHorseCharge(); },
  onRally: () => { audio.unlock(); combatScene.tryRally(); },
  onInteract: () => {
    audio.unlock();
    if (mode === 'town') townScene.triggerNearestInteract();
    else if (mode === 'interior') interiorScene.triggerNearestInteract();
    else if (mode === 'tavern') tavernScene.triggerNearestInteract();
  },
  onAleSteer: (val) => { audio.unlock(); aleMiniGame.setTouchSteer(val); },
  onAleDrink: (flag) => { audio.unlock(); aleMiniGame.setTouchDrinking(flag); }
});
if (isTouchDevice()) {
  mobileControls.setEnabled(true);
}
window.addEventListener('touchstart', () => {
  audio.unlock();
  if (!mobileControls.enabled) mobileControls.setEnabled(true);
}, { once: true, passive: true });

function isModalOpen() {
  return !modalLayer.classList.contains('hidden');
}

function showToast(msg, duration = 2200) {
  if (toastTimer) clearTimeout(toastTimer);
  const existing = document.querySelector('.toast-bar');
  if (existing) existing.remove();
  const el = document.createElement('div');
  el.className = 'toast-bar';
  el.textContent = msg;
  document.getElementById('viewport-frame').appendChild(el);
  toastTimer = setTimeout(() => {
    el.remove();
  }, duration);
}

function getCanvasCoords(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (LOGICAL_W / rect.width),
    y: (ev.clientY - rect.top) * (LOGICAL_H / rect.height)
  };
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function getReadyQuestCount() {
  let count = 0;
  for (const e of run.quests || []) {
    if (e.status === 'active') {
      const def = getQuestById(e.id);
      if (def && def.isComplete(run)) count += 1;
    }
  }
  return count;
}

function topRightToolsHtml() {
  const activeCount = (run.quests || []).filter((q) => q.status === 'active').length;
  const readyCount = getReadyQuestCount();
  const qBadge = readyCount > 0 ? `Quests (${readyCount}!)` : `Quests (${activeCount})`;
  const canFs = Boolean(document.documentElement?.requestFullscreen);
  return `
    <div class="top-right-tools">
      <button class="btn btn-icon ${readyCount > 0 ? 'btn-gold' : ''}" id="btn-quests" title="Quest Journal & Relics (Tab)">${qBadge}</button>
      <button class="btn btn-icon" id="btn-bestiary" title="Folklore Chronicle">Chronicle</button>
      <button class="btn btn-icon ${mobileControls.enabled ? 'btn-gold' : ''}" id="btn-touch-toggle" title="Toggle Touch Controls">Touch</button>
      ${canFs ? '<button class="btn btn-icon" id="btn-fullscreen" title="Toggle Fullscreen">Full</button>' : ''}
      <button class="btn btn-icon" id="btn-mute" title="Toggle Sound (M)">${audio.muted ? 'Sound: Off' : 'Sound: On'}</button>
    </div>
  `;
}

function bindTopRightTools() {
  document.getElementById('btn-quests')?.addEventListener('click', () => {
    audio.unlock();
    audio.play('click');
    openQuestsModal();
  });
  document.getElementById('btn-bestiary')?.addEventListener('click', () => {
    audio.unlock();
    audio.play('click');
    openBestiaryModal();
  });
  document.getElementById('btn-touch-toggle')?.addEventListener('click', () => {
    audio.unlock();
    audio.play('click');
    mobileControls.setEnabled(!mobileControls.enabled);
    const btn = document.getElementById('btn-touch-toggle');
    if (btn) btn.classList.toggle('btn-gold', mobileControls.enabled);
  });
  document.getElementById('btn-fullscreen')?.addEventListener('click', () => {
    audio.unlock();
    audio.play('click');
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });
  document.getElementById('btn-mute')?.addEventListener('click', () => {
    audio.unlock();
    const muted = audio.toggleMute();
    meta.muted = muted;
    saveMeta(meta);
    const btn = document.getElementById('btn-mute');
    if (btn) btn.textContent = muted ? 'Sound: Off' : 'Sound: On';
  });
}

function switchMode(nextMode) {
  mode = nextMode;
  tavernOverlay.classList.add('hidden');
  closeModal();
  hudLayer.innerHTML = '';
  mobileControls.setMode(mode);

  if (mode === 'title') {
    titleScene.enter();
    audio.stopMusic();
    renderTitleHud();
  } else if (mode === 'map') {
    mapScene.enter(run);
    hoveredTownId = run.currentTownId;
    audio.startMusic('tavern');
    renderMapHud();
  } else if (mode === 'town') {
    const town = TOWN_MAP[run.currentTownId] || TOWNS[0];
    townScene.enter(run, town, Boolean(switchMode._keepTownPos));
    switchMode._keepTownPos = false;
    audio.startMusic('tavern');
    renderTownHud();
  } else if (mode === 'interior') {
    audio.startMusic('tavern');
    renderInteriorHud();
  } else if (mode === 'tavern') {
    const town = TOWN_MAP[run.currentTownId] || TOWNS[0];
    tavernScene.enter(run, town);
    audio.startMusic('tavern');
    tavernOverlay.classList.remove('hidden');
    renderTavernHud();
  } else if (mode === 'combat') {
    audio.startMusic('combat');
    renderCombatHud();
  } else if (mode === 'ale_game') {
    const town = TOWN_MAP[run.currentTownId] || TOWNS[0];
    aleMiniGame.enter(run, town);
    audio.startMusic('tavern');
    renderAleHud();
  }
}

function renderAleHud() {
  hudLayer.innerHTML = `
    <div class="tavern-hud-strip">
      <div class="pixel-panel tavern-title-chip">
        <strong>Tankard Challenge — Keep It Steady!</strong>
        <span class="kbd-hint">Finish your draught without spilling across your armour</span>
      </div>
    </div>
    <div class="tavern-bottom-bar">
      <div class="pixel-panel tavern-hint-chip">
        <span class="keycap">A/D</span> or Mouse to Balance &nbsp;•&nbsp; Hold <span class="keycap">Space</span> / Click to Drink
      </div>
      <button class="btn btn-sm" id="btn-quit-ale">Set Mug Down</button>
    </div>
  `;
  document.getElementById('btn-quit-ale')?.addEventListener('click', () => {
    switchMode('tavern');
  });
}

function handleAleComplete(result, kept) {
  const town = TOWN_MAP[run.currentTownId] || TOWNS[0];
  const ps = getPlayerStats(run);
  if (result === 'perfect') {
    run.aleBuffActive = true;
    run.roadBuffDmg = Math.max(run.roadBuffDmg, 0.05);
    run.gold += 20;
    run.hp = ps.maxHp;
    run.flasks = ps.maxFlasks;
    run.staminaFlasks = ps.maxStaminaFlasks;
    if (!run.aleBuffTowns.includes(town.id)) run.aleBuffTowns.push(town.id);
    audio.play('victory');
    showToast(`CLEAN DRAUGHT (${kept}% kept)! +20g wager & +15% Dmg buff!`, 3200);
  } else if (result === 'good') {
    run.aleBuffActive = true;
    run.hp = ps.maxHp;
    run.flasks = ps.maxFlasks;
    run.staminaFlasks = ps.maxStaminaFlasks;
    if (!run.aleBuffTowns.includes(town.id)) run.aleBuffTowns.push(town.id);
    audio.play('flask');
    showToast(`Draught finished (${kept}% kept) — Warm Ale Buff granted!`, 2800);
  } else {
    run.hp = Math.max(run.hp, Math.round(ps.maxHp * 0.5));
    audio.play('playerHit');
    showToast('Spilled your whole tankard! The tavern roars with laughter.', 2800);
  }
  setTimeout(() => switchMode('tavern'), 950);
}

function startNewRun() {
  audio.unlock();
  audio.play('horn');
  meta.runs += 1;
  saveMeta(meta);
  run = createInitialRunState(meta);
  lastVictoryInfo = null;
  switchMode('map');
  showToast('Choose a nearby English town on the map to begin your hunt!');
}

function handleArriveTown(townId) {
  const town = TOWN_MAP[townId];
  if (!town) return;
  run.currentTownId = townId;
  if (!run.visitedTowns.includes(townId)) {
    run.visitedTowns.push(townId);
  }
  // Always arrive inside the real medieval town street first — never straight to boss!
  switchMode('town');
  if (!run.seenTownHistory.includes(townId)) {
    run.seenTownHistory.push(townId);
    openTownHistoryModal(town, true);
  }
}

function handleMidRoadEvent(destTown, travelMode) {
  const pool = TRAVEL_EVENTS.filter((e) => {
    if (travelMode?.ambushSafe && e.id === 'highwaymen_ambush') return false;
    return !run.triggeredEvents.includes(e.id);
  });
  const candidates = pool.length > 0 ? pool : TRAVEL_EVENTS;
  const ev = candidates[Math.floor(Math.random() * candidates.length)];
  if (!run.triggeredEvents.includes(ev.id)) run.triggeredEvents.push(ev.id);
  audio.play('horn');
  openRoadEventModal(ev, destTown, travelMode, () => {
    mapScene.resumeJourney();
  });
}

function handleTownInteract(it) {
  const id = typeof it === 'string' ? it : it.id;
  const town = TOWN_MAP[run.currentTownId] || TOWNS[0];
  audio.play('click');
  if (id === 'map_exit') {
    switchMode('map');
  } else if (id === 'watchman') {
    openTownHistoryModal(town, false);
  } else if (id === 'bonfire') {
    restAtBonfire(run);
    audio.play('flask');
    townScene.setModalOpen(true);
    openBonfireModal(town);
    renderTownHud();
  } else if (id === 'ruin_interior') {
    interiorScene.enter(run, town, townScene.ruinDef);
    switchMode('interior');
  } else if (it && it.kind === 'loot') {
    const res = collectLootOrb(run, it.id, it.reward);
    if (res.ok) {
      audio.play('coin');
      showToast(`Looted ${it.label}: ${res.summary}`, 2400);
      townScene.rebuildInteractables();
      renderTownHud();
    }
  } else if (id === 'tavern') {
    if (isTownLiberated(run, town.id)) {
      switchMode('tavern');
    } else {
      showToast(`${town.tavern.name} is barred until ${getBossById(town.bossId)?.name || 'the beast'} falls!`, 2600);
    }
  } else if (id === 'arena_gate') {
    if (isTownLiberated(run, town.id)) {
      showToast(`${town.name} is already liberated. Visit the local tavern or ride out!`);
    } else {
      openBossHistoryModal(town);
    }
  }
}

function handleInteriorInteract(it) {
  const town = TOWN_MAP[run.currentTownId] || TOWNS[0];
  audio.play('click');
  if (it.kind === 'exit') {
    switchMode._keepTownPos = true;
    switchMode('town');
  } else if (it.kind === 'loot') {
    const res = collectLootOrb(run, it.id, it.reward);
    if (res.ok) {
      audio.play('coin');
      showToast(`Looted ${it.label}: ${res.summary}`, 2500);
      interiorScene.rebuildInteractables();
      renderInteriorHud();
    }
  } else if (it.kind === 'stranger') {
    interiorScene.setModalOpen(true);
    openStrangerModal();
  }
}

function renderInteriorHud() {
  if (mode !== 'interior') return;
  const town = TOWN_MAP[run.currentTownId] || TOWNS[0];
  const ps = getPlayerStats(run);
  hudLayer.innerHTML = `
    ${topRightToolsHtml()}
    <div class="tavern-hud-strip">
      <div class="pixel-panel tavern-title-chip">
        <strong>${escapeHtml(interiorScene.def?.name || 'Ruined Interior')}</strong>
        <span class="kbd-hint">${escapeHtml(town.name)} • Search for relics & hidden strangers</span>
      </div>
      <div style="display:flex;gap:6px;align-items:center;">
        <div class="stat-chip gold-txt">${run.gold}g</div>
        <div class="stat-chip hp-txt">${run.hp}/${ps.maxHp}</div>
        <div class="stat-chip teal-txt">Relics: ${run.relics.length}</div>
      </div>
    </div>
    <div class="tavern-bottom-bar">
      <div class="pixel-panel tavern-hint-chip">
        <span class="keycap">WASD</span> / Click floor to explore &nbsp;•&nbsp; <span class="keycap">E</span> / Click Orb or Stranger
      </div>
      <button class="btn btn-sm btn-gold" id="btn-leave-interior">Exit to ${escapeHtml(town.name)} →</button>
    </div>
  `;
  bindTopRightTools();
  document.getElementById('btn-leave-interior')?.addEventListener('click', () => {
    audio.play('click');
    switchMode._keepTownPos = true;
    switchMode('town');
  });
}

function enterBossFight(town) {
  const boss = getBossById(town.bossId);
  if (!boss) {
    switchMode('tavern');
    return;
  }
  combatScene.enter(run, town, boss);
  switchMode('combat');
}

function handleCombatVictory() {
  const town = TOWN_MAP[run.currentTownId];
  const boss = getBossById(town.bossId);
  const res = markTownLiberated(run, town.id, boss.rewardGold);

  if (boss && !meta.bestiary.includes(boss.id)) {
    meta.bestiary.push(boss.id);
  }
  const renownEarned = town.isFinal ? 6 : Math.max(1, town.tier);
  meta.renown += renownEarned;
  if (town.isFinal) meta.wins += 1;
  saveMeta(meta);

  lastVictoryInfo = {
    town,
    boss,
    goldAwarded: res.goldAwarded,
    renownEarned,
    isFinal: Boolean(town.isFinal)
  };
  renderCombatEndBanner('victory');
}

function handleCombatDefeat() {
  const renownEarned = Math.max(1, run.defeatedBosses.length);
  meta.renown += renownEarned;
  saveMeta(meta);
  lastVictoryInfo = { renownEarned };
  renderCombatEndBanner('defeat');
}

/* -------------------- TITLE HUD -------------------- */
function renderTitleHud() {
  hudLayer.innerHTML = `
    ${topRightToolsHtml()}
    <div class="title-screen-overlay">
      <div class="title-banner">
        <div class="title-crest">Medieval Folklore Roguelike</div>
        <h1>CROWN OF ALBION</h1>
        <div class="title-subtitle">Ride across England, master delayed duels with ancient legends, and wander living taverns.</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
        <div class="title-actions">
          <button class="btn btn-gold" id="btn-start-run">Begin Pilgrimage</button>
          <button class="btn" id="btn-title-renown">Renown Blessings (${meta.renown})</button>
          <button class="btn" id="btn-title-bestiary">Folklore Chronicle (${meta.bestiary.length}/${BOSS_LIST.length})</button>
        </div>
        <div class="title-controls-strip">
          <span><span class="keycap">WASD</span>Move</span>
          <span><span class="keycap">J / Click</span>Light</span>
          <span><span class="keycap">K / Shift+Click</span>Heavy</span>
          <span><span class="keycap">Space</span>Dodge</span>
          <span><span class="keycap">Q</span>Mead (HP)</span>
          <span><span class="keycap">E</span>Tonic (Stam)</span>
          <span><span class="keycap">F</span>Charge</span>
          <span><span class="keycap">R</span>Rally</span>
        </div>
      </div>
    </div>
  `;
  bindTopRightTools();
  document.getElementById('btn-start-run')?.addEventListener('click', startNewRun);
  document.getElementById('btn-title-renown')?.addEventListener('click', () => {
    audio.unlock();
    audio.play('click');
    openRenownModal();
  });
  document.getElementById('btn-title-bestiary')?.addEventListener('click', () => {
    audio.unlock();
    audio.play('click');
    openBestiaryModal();
  });
}

/* -------------------- MAP HUD -------------------- */
function renderMapHud() {
  if (mode !== 'map') return;
  const ps = getPlayerStats(run);
  const hs = getHorseStats(run);
  const trophies = run.defeatedBosses.length;
  const targetId = hoveredTownId || run.currentTownId;
  const sum = mapScene.getTownSummary(targetId);

  let townCardHtml = '';
  if (sum) {
    const t = sum.town;
    const actionHint = sum.lockedFinal
      ? `Slay ${LONDON_REQUIRED_TROPHIES - trophies} more regional boss(es) to march on London.`
      : sum.liberated
        ? `Liberated — Click to visit <strong>${escapeHtml(t.tavern.name)}</strong>.`
        : sum.available
          ? `Boss: <strong>${escapeHtml(sum.boss.name)}</strong> (${escapeHtml(sum.boss.title)}) — Click to ride & fight!`
          : 'Road locked — clear a neighbouring town first.';

    townCardHtml = `
      <div class="pixel-panel town-card">
        <div class="town-card-title">
          <span>${escapeHtml(t.name)}</span>
          <span class="town-tier">${t.isHub ? 'Hub' : `Tier ${t.tier}`} • ${escapeHtml(t.county)}</span>
        </div>
        <div>${actionHint}</div>
        <div class="kbd-hint" style="margin-top:3px;">${escapeHtml(t.lore)}</div>
      </div>
    `;
  }

  const partyText = run.party.length === 0
    ? 'No companions yet — talk to the Innkeeper.'
    : run.party.map((c) => `${escapeHtml(c.name)} (Lv${c.level})`).join('<br>');

  const curTown = TOWN_MAP[run.currentTownId];
  const canOpenLocalTavern = curTown && isTownLiberated(run, curTown.id);

  hudLayer.innerHTML = `
    ${topRightToolsHtml()}
    <div class="map-hud-top">
      <div class="stat-chip gold-txt">Groats: ${run.gold}g</div>
      <div class="stat-chip hp-txt">HP: ${run.hp}/${ps.maxHp}</div>
      <div class="stat-chip teal-txt">Trophies: ${trophies}/${LONDON_REQUIRED_TROPHIES}</div>
      <div class="stat-chip">Relics: ${run.relics.length}</div>
      ${canOpenLocalTavern ? `<button class="btn btn-sm" id="btn-enter-town">Walk ${escapeHtml(curTown.name)}</button>` : ''}
      ${canOpenLocalTavern ? `<button class="btn btn-sm btn-gold" id="btn-enter-tavern">Enter ${escapeHtml(curTown.tavern.name)}</button>` : ''}
    </div>
    <div class="map-hud-bottom">
      ${townCardHtml}
      <div class="pixel-panel map-party-card">
        <div class="gold-txt" style="margin-bottom:2px;">COMPANY (${run.party.length}/${MAX_PARTY_SIZE}) • ${escapeHtml(hs.name)}</div>
        <div>${partyText}</div>
      </div>
    </div>
  `;
  bindTopRightTools();
  document.getElementById('btn-enter-town')?.addEventListener('click', () => {
    audio.play('click');
    switchMode('town');
  });
  document.getElementById('btn-enter-tavern')?.addEventListener('click', () => {
    audio.play('click');
    switchMode('tavern');
  });
}

/* -------------------- WALKABLE TOWN HUD -------------------- */
function renderTownHud() {
  if (mode !== 'town') return;
  const town = TOWN_MAP[run.currentTownId] || TOWNS[0];
  const hist = TOWN_HISTORY[town.id] || TOWN_HISTORY.canterbury;
  const ps = getPlayerStats(run);
  const liberated = isTownLiberated(run, town.id);

  hudLayer.innerHTML = `
    ${topRightToolsHtml()}
    <div class="tavern-hud-strip">
      <div class="pixel-panel tavern-title-chip">
        <strong>${escapeHtml(town.name)} — ${escapeHtml(hist.districtName)}</strong>
        <span class="kbd-hint">${escapeHtml(hist.era)} • ${escapeHtml(hist.subtitle)}</span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        <div class="stat-chip gold-txt">${run.gold}g</div>
        <div class="stat-chip">LV ${ps.totalLevel}</div>
        <div class="stat-chip hp-txt">${run.hp}/${ps.maxHp}</div>
        ${run.travelMod ? `<div class="stat-chip teal-txt">${escapeHtml(run.travelMod.label)}</div>` : ''}
      </div>
    </div>
    <div class="tavern-bottom-bar">
      <div class="pixel-panel tavern-hint-chip">
        <span class="keycap">WASD</span> / Click street to walk &nbsp;•&nbsp; <span class="keycap">E</span> / Click landmark
      </div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm" id="btn-town-bonfire">Bonfire (LV)</button>
        <button class="btn btn-sm" id="btn-town-history">Town History</button>
        ${!town.isHub && !liberated ? `<button class="btn btn-sm btn-crimson" id="btn-town-boss">Challenge ${escapeHtml(getBossById(town.bossId)?.name || 'Boss')}</button>` : ''}
        ${liberated ? `<button class="btn btn-sm btn-green" id="btn-town-tavern">${escapeHtml(town.tavern.name)}</button>` : ''}
        <button class="btn btn-sm btn-gold" id="btn-town-map">England Map</button>
      </div>
    </div>
  `;
  bindTopRightTools();
  document.getElementById('btn-town-bonfire')?.addEventListener('click', () => {
    restAtBonfire(run);
    audio.play('flask');
    townScene.setModalOpen(true);
    openBonfireModal(town);
  });
  document.getElementById('btn-town-history')?.addEventListener('click', () => openTownHistoryModal(town, false));
  document.getElementById('btn-town-boss')?.addEventListener('click', () => openBossHistoryModal(town));
  document.getElementById('btn-town-tavern')?.addEventListener('click', () => switchMode('tavern'));
  document.getElementById('btn-town-map')?.addEventListener('click', () => switchMode('map'));
}

/* -------------------- WALKABLE TAVERN HUD -------------------- */
function renderTavernHud() {
  if (mode !== 'tavern') return;
  const town = TOWN_MAP[run.currentTownId] || TOWNS[0];
  const ps = getPlayerStats(run);
  const hs = getHorseStats(run);

  hudLayer.innerHTML = topRightToolsHtml();
  bindTopRightTools();

  tavernOverlay.innerHTML = `
    <div class="tavern-hud-strip">
      <div class="pixel-panel tavern-title-chip">
        <strong>${escapeHtml(town.tavern.name)}</strong>
        <span class="kbd-hint">${escapeHtml(town.name)} • ${escapeHtml(town.layout?.tavernStyle?.label || 'Local Inn')}</span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        <div class="stat-chip gold-txt">${run.gold}g</div>
        <div class="stat-chip hp-txt">${run.hp}/${ps.maxHp}</div>
        <div class="stat-chip teal-txt">Relics: ${run.relics.length}</div>
        ${run.aleBuffActive ? '<div class="stat-chip green-txt">Ale Buff</div>' : ''}
      </div>
    </div>
    <div class="tavern-bottom-bar">
      <div class="pixel-panel tavern-hint-chip">
        <span class="keycap">WASD</span> / Click floor to wander &nbsp;•&nbsp; <span class="keycap">E</span> / Click NPC to talk &nbsp;•&nbsp; Mount: <strong>${escapeHtml(hs.name)}</strong>
      </div>
      <div style="display:flex;gap:6px;">
        <button class="btn btn-sm" id="btn-leave-tavern-street">Step Outside</button>
        <button class="btn btn-sm btn-gold" id="btn-leave-tavern">England Map →</button>
      </div>
    </div>
  `;

  document.getElementById('btn-leave-tavern-street')?.addEventListener('click', () => {
    audio.play('click');
    switchMode('town');
  });
  document.getElementById('btn-leave-tavern')?.addEventListener('click', () => {
    audio.play('click');
    switchMode('map');
  });
}

function handleTavernInteract(npcId) {
  audio.play('click');
  if (npcId === 'exit') {
    switchMode('town');
    return;
  }
  tavernScene.setModalOpen(true);
  if (npcId === 'blacksmith') openBlacksmithModal();
  else if (npcId === 'ostler') openOstlerModal();
  else if (npcId === 'keeper') openKeeperModal();
  else if (npcId === 'peddler') openPeddlerModal();
  else if (npcId === 'stranger') openStrangerModal();
}

function openBlacksmithModal() {
  const ps = getPlayerStats(run);
  const nextW = WEAPONS[run.weaponTier + 1];
  const nextA = ARMOURS[run.armourTier + 1];

  let rows = `
    <div class="shop-row">
      <div class="shop-row-info">
        <div class="shop-row-title">${escapeHtml(ps.weapon.name)}${nextW ? ` → ${escapeHtml(nextW.name)}` : ' (MAX)'}</div>
        <div class="shop-row-desc">Dmg ${ps.weapon.damage}${nextW ? ` → ${nextW.damage}` : ''} • Poise ${ps.weapon.poise}${nextW ? ` → ${nextW.poise}` : ''}</div>
      </div>
      ${nextW ? `<button class="btn btn-sm btn-gold" data-buy="weapon" ${run.gold < nextW.cost ? 'disabled' : ''}>${nextW.cost}g</button>` : '<span class="green-txt">Forged</span>'}
    </div>
    <div class="shop-row">
      <div class="shop-row-info">
        <div class="shop-row-title">${escapeHtml(ps.armour.name)}${nextA ? ` → ${escapeHtml(nextA.name)}` : ' (MAX)'}</div>
        <div class="shop-row-desc">Max HP ${ps.armour.maxHp}${nextA ? ` → ${nextA.maxHp}` : ''} • Def ${ps.armour.defense}${nextA ? ` → ${nextA.defense}` : ''}</div>
      </div>
      ${nextA ? `<button class="btn btn-sm btn-gold" data-buy="armour" ${run.gold < nextA.cost ? 'disabled' : ''}>${nextA.cost}g</button>` : '<span class="green-txt">Worn</span>'}
    </div>
    <div class="section-label">Provisions & Relics</div>
  `;
  for (const pr of PROVISIONS) {
    const lvl = run.provisions[pr.id] || 0;
    const cost = getProvisionCost(run, pr.id);
    rows += `
      <div class="shop-row">
        <div class="shop-row-info">
          <div class="shop-row-title">${escapeHtml(pr.name)} (Rank ${lvl}/${pr.maxLevel})</div>
          <div class="shop-row-desc">${escapeHtml(pr.desc)}</div>
        </div>
        ${cost !== null ? `<button class="btn btn-sm btn-gold" data-prov="${pr.id}" ${run.gold < cost ? 'disabled' : ''}>${cost}g</button>` : '<span class="green-txt">Max</span>'}
      </div>
    `;
  }

  showModalShell(`Blacksmith’s Forge — ${run.gold}g`, rows);
  modalLayer.querySelectorAll('[data-buy]').forEach((el) => {
    el.addEventListener('click', () => {
      const kind = el.getAttribute('data-buy');
      const res = kind === 'weapon' ? buyWeaponUpgrade(run) : buyArmourUpgrade(run);
      if (res.ok) { audio.play('coin'); showToast(`Forged ${res.item.name}!`); }
      else showToast(res.reason);
      renderTavernHud();
      openBlacksmithModal();
    });
  });
  modalLayer.querySelectorAll('[data-prov]').forEach((el) => {
    el.addEventListener('click', () => {
      const res = buyProvision(run, el.getAttribute('data-prov'));
      if (res.ok) { audio.play('coin'); showToast(`${res.item.name} → Rank ${res.level}!`); }
      else showToast(res.reason);
      renderTavernHud();
      openBlacksmithModal();
    });
  });
}

function openOstlerModal() {
  const hs = getHorseStats(run);
  const nextH = HORSES[run.horseTier + 1];

  let rows = `
    <div class="shop-row">
      <div class="shop-row-info">
        <div class="shop-row-title">${escapeHtml(hs.name)}${nextH ? ` → ${escapeHtml(nextH.name)}` : ' (MAX)'}</div>
        <div class="shop-row-desc">Charge ${hs.chargeDamage} dmg${nextH ? ` → ${nextH.chargeDamage}` : ''} • Poise ${hs.chargePoise}${nextH ? ` → ${nextH.chargePoise}` : ''} • CD ${hs.chargeCooldown.toFixed(1)}s</div>
      </div>
      ${nextH ? `<button class="btn btn-sm btn-gold" data-buy="horse" ${run.gold < nextH.cost ? 'disabled' : ''}>${nextH.cost}g</button>` : '<span class="green-txt">Royal Steed</span>'}
    </div>
    <div class="section-label">Saddlery & Tack</div>
  `;
  for (const tk of TACK_UPGRADES) {
    const lvl = run.tack[tk.id] || 0;
    const cost = getTackCost(run, tk.id);
    rows += `
      <div class="shop-row">
        <div class="shop-row-info">
          <div class="shop-row-title">${escapeHtml(tk.name)} (Rank ${lvl}/${tk.maxLevel})</div>
          <div class="shop-row-desc">${escapeHtml(tk.desc)}</div>
        </div>
        ${cost !== null ? `<button class="btn btn-sm btn-gold" data-tack="${tk.id}" ${run.gold < cost ? 'disabled' : ''}>${cost}g</button>` : '<span class="green-txt">Max</span>'}
      </div>
    `;
  }

  showModalShell(`Tavern Stables — ${run.gold}g`, rows);
  modalLayer.querySelector('[data-buy="horse"]')?.addEventListener('click', () => {
    const res = buyHorseUpgrade(run);
    if (res.ok) { audio.play('coin'); showToast(`Saddled ${res.item.name}!`); }
    else showToast(res.reason);
    renderTavernHud();
    openOstlerModal();
  });
  modalLayer.querySelectorAll('[data-tack]').forEach((el) => {
    el.addEventListener('click', () => {
      const res = buyTackUpgrade(run, el.getAttribute('data-tack'));
      if (res.ok) { audio.play('coin'); showToast(`Fitted ${res.item.name}!`); }
      else showToast(res.reason);
      renderTavernHud();
      openOstlerModal();
    });
  });
}

function openKeeperModal() {
  const town = TOWN_MAP[run.currentTownId] || TOWNS[0];
  const aleReady = !(run.aleBuffActive && run.aleBuffTowns.includes(town.id));

  let rows = `
    <div class="shop-row">
      <div class="shop-row-info">
        <div class="shop-row-title">Round of Warm Spiced Ale</div>
        <div class="shop-row-desc">Full HP & flask refill +10% damage & +15% stamina regen for your next fight.</div>
      </div>
      ${aleReady
        ? `<button class="btn btn-sm btn-gold" id="btn-buy-ale" ${run.gold < 25 ? 'disabled' : ''}>25g</button>`
        : '<span class="green-txt">Buff Active</span>'}
    </div>
    <div class="section-label">Your Fighting Party (${run.party.length}/${MAX_PARTY_SIZE})</div>
  `;
  if (run.party.length === 0) {
    rows += `<div class="shop-row"><div class="shop-row-desc">No companions hired yet. Recruit mercenaries below!</div></div>`;
  }
  for (const c of run.party) {
    const def = COMPANION_CLASSES[c.classId];
    const upCost = c.level < 3 ? def.upgradeCosts[c.level] : null;
    rows += `
      <div class="shop-row">
        <div class="shop-row-info">
          <div class="shop-row-title">${escapeHtml(c.name)} — ${escapeHtml(def.label)} Lv${c.level}</div>
          <div class="shop-row-desc">HP ${def.maxHp[c.level - 1]} • Dmg ${def.damage[c.level - 1]} • ${escapeHtml(def.role)}</div>
        </div>
        ${upCost !== null ? `<button class="btn btn-sm btn-gold" data-upg-comp="${c.id}" ${run.gold < upCost ? 'disabled' : ''}>Lv${c.level + 1} (${upCost}g)</button>` : '<span class="green-txt">Max Lv</span>'}
      </div>
    `;
  }

  const stock = getTavernMercenaries(run, town.id);
  rows += `<div class="section-label">Mercenaries at the Hearth</div>`;
  for (const off of stock) {
    const def = COMPANION_CLASSES[off.classId];
    const canHire = !off.hired && run.party.length < MAX_PARTY_SIZE && run.gold >= off.cost;
    rows += `
      <div class="shop-row">
        <div class="shop-row-info">
          <div class="shop-row-title">${escapeHtml(off.name)} (${escapeHtml(def.label)})</div>
          <div class="shop-row-desc">${escapeHtml(def.desc)}</div>
        </div>
        ${off.hired
          ? '<span class="green-txt">Recruited</span>'
          : `<button class="btn btn-sm btn-green" data-hire="${off.offerId}" ${canHire ? '' : 'disabled'}>Hire ${off.cost}g</button>`}
      </div>
    `;
  }

  showModalShell(`${escapeHtml(town.tavern.keeper)} — ${escapeHtml(town.tavern.name)} (${run.gold}g)`, rows);
  document.getElementById('btn-buy-ale')?.addEventListener('click', () => {
    if (run.gold < 25) {
      showToast('Need 25 groats for a tankard of ale.');
      return;
    }
    run.gold -= 25;
    audio.play('coin');
    closeModal();
    switchMode('ale_game');
  });
  modalLayer.querySelectorAll('[data-hire]').forEach((el) => {
    el.addEventListener('click', () => {
      const res = recruitCompanion(run, town.id, el.getAttribute('data-hire'));
      if (res.ok) { audio.play('coin'); showToast(`${res.companion.name} joined your fighting party!`); }
      else showToast(res.reason);
      renderTavernHud();
      openKeeperModal();
    });
  });
  modalLayer.querySelectorAll('[data-upg-comp]').forEach((el) => {
    el.addEventListener('click', () => {
      const res = upgradeCompanion(run, el.getAttribute('data-upg-comp'));
      if (res.ok) { audio.play('coin'); showToast(`${res.companion.name} trained to Lv${res.companion.level}!`); }
      else showToast(res.reason);
      renderTavernHud();
      openKeeperModal();
    });
  });
}

function openPeddlerModal() {
  const town = TOWN_MAP[run.currentTownId] || TOWNS[0];
  const stock = getPeddlerStock(run, town.id);
  let rows = `<p class="kbd-hint">“Rare charms gathered from abbeys, bridges, and burnt churches across Albion. Choose wisely—each relic lasts your whole pilgrimage.”</p>`;
  if (stock.length === 0) {
    rows += `<div class="shop-row"><div class="shop-row-desc">My pack is empty, traveller—you own every curio I carried!</div></div>`;
  }
  for (const s of stock) {
    rows += `
      <div class="shop-row">
        <div class="shop-row-info">
          <div class="shop-row-title" style="color:${s.relic.color};">${escapeHtml(s.relic.name)}</div>
          <div class="shop-row-desc">${escapeHtml(s.relic.desc)}</div>
        </div>
        ${s.sold
          ? '<span class="green-txt">Owned</span>'
          : `<button class="btn btn-sm btn-gold" data-relic="${s.relicId}" ${run.gold < s.cost ? 'disabled' : ''}>${s.cost}g</button>`}
      </div>
    `;
  }
  showModalShell(`Travelling Peddler — Curios & Relics (${run.gold}g)`, rows);
  modalLayer.querySelectorAll('[data-relic]').forEach((el) => {
    el.addEventListener('click', () => {
      const res = buyPeddlerRelic(run, town.id, el.getAttribute('data-relic'));
      if (res.ok) { audio.play('coin'); showToast(`Acquired ${res.relic.name}!`); }
      else showToast(res.reason);
      renderTavernHud();
      openPeddlerModal();
    });
  });
}

function openStrangerModal() {
  const town = TOWN_MAP[run.currentTownId] || TOWNS[0];
  const offer = getTownQuestOffer(run, town.id);
  const rumour = STRANGER_RUMOURS[(run.defeatedBosses.length + town.tier + town.name.length) % STRANGER_RUMOURS.length];

  let body = '';
  let extraBtn = '';

  if (offer.kind === 'turn_in') {
    const q = offer.quest;
    const relic = RELICS[q.rewardRelicId];
    body = `
      <div class="shop-row" style="flex-direction:column;align-items:flex-start;">
        <div class="green-txt" style="font-weight:700;">QUEST COMPLETE: ${escapeHtml(q.title)}</div>
        <p style="margin-top:4px;">“${escapeHtml(q.completeDialogue)}”</p>
        <div class="kbd-hint" style="margin-top:5px;">Reward: <strong class="gold-txt">${q.rewardGold}g</strong>${relic ? ` + Relic: <strong style="color:${relic.color}">${escapeHtml(relic.name)}</strong>` : ''}</div>
      </div>
    `;
    extraBtn = `<button class="btn btn-sm btn-green" id="btn-claim-quest">Claim Reward</button>`;
  } else if (offer.kind === 'offer') {
    const q = offer.quest;
    const relic = RELICS[q.rewardRelicId];
    body = `
      <div class="shop-row" style="flex-direction:column;align-items:flex-start;">
        <div class="gold-txt" style="font-weight:700;">${escapeHtml(q.title)} — ${escapeHtml(q.giverName)}</div>
        <p style="margin-top:4px;">“${escapeHtml(q.introDialogue)}”</p>
        <div class="kbd-hint" style="margin-top:5px;">Objective: <strong>${escapeHtml(q.objectiveText)}</strong></div>
        <div class="kbd-hint">Reward: <strong class="gold-txt">${q.rewardGold}g</strong>${relic ? ` + <strong style="color:${relic.color}">${escapeHtml(relic.name)}</strong>` : ''}</div>
      </div>
      <div class="kbd-hint" style="margin-top:4px;"><em>Rumour:</em> ${escapeHtml(rumour)}</div>
    `;
    extraBtn = `<button class="btn btn-sm btn-gold" id="btn-accept-quest">Accept Quest</button>`;
  } else if (offer.kind === 'in_progress') {
    const q = offer.quest;
    body = `
      <div class="shop-row" style="flex-direction:column;align-items:flex-start;">
        <div class="gold-txt" style="font-weight:700;">Active Quest: ${escapeHtml(q.title)}</div>
        <div class="kbd-hint" style="margin-top:3px;">Objective: ${escapeHtml(q.objectiveText)}</div>
      </div>
      <p style="margin-top:4px;"><em>${escapeHtml(rumour)}</em></p>
    `;
  } else {
    body = `<p><em>${escapeHtml(rumour)}</em></p><div class="kbd-hint">All tavern questlines have been heard. Claim the Crown of Albion in London!</div>`;
  }

  modalLayer.classList.remove('hidden');
  modalLayer.innerHTML = `
    <div class="modal-backdrop">
      <div class="pixel-panel modal-box">
        <h3>Hooded Stranger — ${escapeHtml(town.tavern.name)}</h3>
        <div class="modal-scroll">${body}</div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          ${extraBtn}
          <button class="btn btn-sm" id="btn-close-modal">Farewell</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-accept-quest')?.addEventListener('click', () => {
    const res = acceptQuest(run, offer.quest.id);
    if (res.ok) { audio.play('horn'); showToast(`Quest accepted: ${res.quest.title}`); }
    closeModal();
    renderTavernHud();
  });
  document.getElementById('btn-claim-quest')?.addEventListener('click', () => {
    const res = claimQuestReward(run, offer.quest.id);
    if (res.ok) {
      audio.play('victory');
      showToast(`Claimed ${res.gold}g${res.relic ? ` & ${res.relic.name}` : ''}!`, 2800);
    }
    closeModal();
    renderTavernHud();
  });
  document.getElementById('btn-close-modal')?.addEventListener('click', closeModal);
}

/* -------------------- COMBAT HUD -------------------- */
function renderCombatHud() {
  if (mode !== 'combat') return;
  const relicChips = run.relics.map((rid) => {
    const r = RELICS[rid];
    return r ? `<span class="relic-pip" style="border-color:${r.color};color:${r.color};" title="${escapeHtml(r.name)}: ${escapeHtml(r.desc)}">◆</span>` : '';
  }).join('');

  hudLayer.innerHTML = `
    ${topRightToolsHtml()}
    <div class="pixel-panel combat-player-hud">
      <div class="bar-frame">
        <div class="bar-fill bar-player-hp" id="ui-p-hp" style="width:100%"></div>
        <div class="bar-label" id="ui-p-hp-lbl"></div>
      </div>
      <div class="bar-frame" style="height:8px;margin-top:3px;">
        <div class="bar-fill bar-player-stam" id="ui-p-stam" style="width:100%"></div>
      </div>
      ${relicChips ? `<div class="relic-strip">${relicChips}</div>` : ''}
      <div class="combat-party-list" id="ui-party-list"></div>
    </div>

    <div class="combat-top-bar">
      <div class="boss-name-row">
        <span class="boss-name">${escapeHtml(combatScene.bossDef.name)}</span>
        <span class="boss-phase-tag" id="ui-boss-phase">${escapeHtml(combatScene.bossDef.title)}</span>
      </div>
      <div class="bar-frame">
        <div class="bar-fill bar-boss-hp" id="ui-b-hp" style="width:100%"></div>
        <div class="bar-label" id="ui-b-hp-lbl"></div>
      </div>
      <div class="bar-frame bar-poise-frame">
        <div class="bar-fill bar-poise" id="ui-b-poise" style="width:0%"></div>
      </div>
      <div class="boss-callout" id="ui-boss-callout"></div>
    </div>

    <div class="combat-actions-bar">
      <button class="btn action-btn" id="btn-act-flask">
        <span>[Q] Mead</span>
        <span class="cd-tag" id="ui-flask-tag">3/3</span>
      </button>
      <button class="btn action-btn" id="btn-act-tonic">
        <span>[E] Tonic</span>
        <span class="cd-tag" id="ui-tonic-tag">2/2</span>
      </button>
      <button class="btn action-btn" id="btn-act-charge">
        <span>[F] Charge</span>
        <span class="cd-tag" id="ui-charge-tag">Ready</span>
      </button>
      <button class="btn action-btn" id="btn-act-rally">
        <span>[R] Rally</span>
        <span class="cd-tag" id="ui-rally-tag">Ready</span>
      </button>
    </div>
  `;
  bindTopRightTools();
  document.getElementById('btn-act-flask')?.addEventListener('click', () => combatScene.tryFlask());
  document.getElementById('btn-act-tonic')?.addEventListener('click', () => combatScene.tryStaminaFlask());
  document.getElementById('btn-act-charge')?.addEventListener('click', () => combatScene.tryHorseCharge());
  document.getElementById('btn-act-rally')?.addEventListener('click', () => combatScene.tryRally());
  syncCombatHud();
}

function syncCombatHud() {
  if (mode !== 'combat' || combatScene.ended) return;
  const p = combatScene.player;
  const b = combatScene.boss;
  if (!p || !b) return;

  const pHpEl = document.getElementById('ui-p-hp');
  const pHpLbl = document.getElementById('ui-p-hp-lbl');
  const pStam = document.getElementById('ui-p-stam');
  const bHp = document.getElementById('ui-b-hp');
  const bHpLbl = document.getElementById('ui-b-hp-lbl');
  const bPoise = document.getElementById('ui-b-poise');
  const bPhase = document.getElementById('ui-boss-phase');
  const bCallout = document.getElementById('ui-boss-callout');

  if (pHpEl) pHpEl.style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
  if (pHpLbl) pHpLbl.textContent = `${p.hp}/${p.maxHp}`;
  if (pStam) pStam.style.width = `${Math.max(0, (p.stamina / p.maxStamina) * 100)}%`;
  if (bHp) bHp.style.width = `${Math.max(0, (b.hp / b.maxHp) * 100)}%`;
  if (bHpLbl) bHpLbl.textContent = `${b.hp}/${b.maxHp}`;
  if (bPoise) bPoise.style.width = `${b.state === 'staggered' ? 100 : Math.min(100, (b.poise / b.maxPoise) * 100)}%`;
  if (bPhase) {
    const arenaName = combatScene.arena?.themeName;
    bPhase.textContent = b.phase === 2
      ? `PHASE II — ${combatScene.bossDef.phase2Title}`
      : (arenaName ? arenaName : combatScene.bossDef.title);
  }
  if (bCallout) {
    bCallout.textContent = combatScene.activeCallout || '';
  }

  const flaskTag = document.getElementById('ui-flask-tag');
  const tonicTag = document.getElementById('ui-tonic-tag');
  const chargeTag = document.getElementById('ui-charge-tag');
  const rallyTag = document.getElementById('ui-rally-tag');
  const flaskText = `${p.flasks}/${p.maxFlasks}`;
  const tonicText = combatScene.secondWindTimer > 0 ? `WIND ${combatScene.secondWindTimer.toFixed(1)}s` : `${p.staminaFlasks}/${p.maxStaminaFlasks}`;
  const chargeText = p.chargeCd > 0 ? `${p.chargeCd.toFixed(1)}s` : 'Ready';
  const rallyText = combatScene.partyActiveTimer > 0
    ? `ACTIVE ${combatScene.partyActiveTimer.toFixed(1)}s`
    : (p.rallyCd > 0 ? `${p.rallyCd.toFixed(1)}s` : (combatScene.companions.length > 0 ? 'Summon 10s' : 'Warcry'));
  if (flaskTag) flaskTag.textContent = flaskText;
  if (tonicTag) tonicTag.textContent = tonicText;
  if (chargeTag) chargeTag.textContent = chargeText;
  if (rallyTag) rallyTag.textContent = rallyText;

  mobileControls.syncCombat({
    flaskText,
    flaskReady: p.flasks > 0 && p.flaskCd <= 0 && p.hp < p.maxHp,
    tonicText,
    tonicReady: p.staminaFlasks > 0 && p.staminaFlaskCd <= 0,
    tonicActive: combatScene.secondWindTimer > 0,
    chargeText,
    chargeReady: p.chargeCd <= 0,
    rallyText,
    rallyReady: p.rallyCd <= 0,
    rallyActive: combatScene.partyActiveTimer > 0
  });

  const partyEl = document.getElementById('ui-party-list');
  if (partyEl) {
    partyEl.innerHTML = combatScene.partyActiveTimer <= 0
      ? (combatScene.companions.length > 0 ? `<div class="kbd-hint">${combatScene.companions.length} soldier(s) in reserve — press [R]</div>` : '')
      : combatScene.companions.map((c) => {
      const pct = c.downed ? 0 : Math.max(0, (c.hp / c.maxHp) * 100);
      return `
        <div class="party-mini-row">
          <span>${escapeHtml(c.name.split(' ')[0])}</span>
          <div class="party-mini-bar"><div class="party-mini-fill ${c.downed ? 'down' : ''}" style="width:${pct}%"></div></div>
        </div>
      `;
    }).join('');
  }
}

function renderCombatEndBanner(outcome) {
  const banner = document.createElement('div');
  banner.className = `combat-banner ${outcome}`;
  if (outcome === 'victory') {
    const info = lastVictoryInfo;
    if (info.isFinal) {
      banner.innerHTML = `
        <h2>CROWN CLAIMED!</h2>
        <p>You struck down <strong>${escapeHtml(info.boss.name)}</strong> beneath London’s Guildhall! England stands free of ancient curses.</p>
        <p class="gold-txt">+${info.goldAwarded} Groats • +${info.renownEarned} Chronicle Renown</p>
        <div style="display:flex;gap:10px;margin-top:6px;">
          <button class="btn btn-gold" id="btn-end-tavern">Enter Guildhall Tavern</button>
          <button class="btn" id="btn-end-new">New Pilgrimage</button>
        </div>
      `;
    } else {
      banner.innerHTML = `
        <h2>FOE VANQUISHED</h2>
        <p><strong>${escapeHtml(info.boss.name)}</strong> has fallen, and <strong>${escapeHtml(info.town.name)}</strong> is liberated.</p>
        <p class="gold-txt">+${info.goldAwarded} Groats • +${info.renownEarned} Chronicle Renown • HP & Flasks Restored</p>
        <button class="btn btn-gold" id="btn-end-tavern">Enter ${escapeHtml(info.town.tavern.name)}</button>
      `;
    }
  } else {
    banner.innerHTML = `
      <h2>YOU HAVE FALLEN</h2>
      <p>Your pilgrimage ends in shadow, yet your deeds echo in the chronicle.</p>
      <p class="gold-txt">+${lastVictoryInfo.renownEarned} Chronicle Renown earned for future runs</p>
      <div style="display:flex;gap:10px;margin-top:6px;">
        <button class="btn btn-gold" id="btn-end-new">Rise in Canterbury</button>
        <button class="btn" id="btn-end-title">Title Screen</button>
      </div>
    `;
  }
  hudLayer.appendChild(banner);

  document.getElementById('btn-end-tavern')?.addEventListener('click', () => {
    audio.play('click');
    switchMode('tavern');
  });
  document.getElementById('btn-end-new')?.addEventListener('click', startNewRun);
  document.getElementById('btn-end-title')?.addEventListener('click', () => {
    audio.play('click');
    switchMode('title');
  });
}

/* -------------------- SHARED MODALS -------------------- */
function pauseForModal() {
  mobileControls.resetInputs();
  if (mode === 'tavern') tavernScene.setModalOpen(true);
  if (mode === 'town') townScene.setModalOpen(true);
  if (mode === 'interior') interiorScene.setModalOpen(true);
}

function showModalShell(title, innerHtml) {
  pauseForModal();
  modalLayer.classList.remove('hidden');
  modalLayer.innerHTML = `
    <div class="modal-backdrop">
      <div class="pixel-panel modal-box">
        <h3>${title}</h3>
        <div class="modal-scroll">${innerHtml}</div>
        <div style="display:flex;justify-content:flex-end;">
          <button class="btn btn-sm btn-gold" id="btn-close-modal">Done</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('btn-close-modal')?.addEventListener('click', closeModal);
}

function closeModal() {
  modalLayer.classList.add('hidden');
  modalLayer.innerHTML = '';
  if (mode === 'tavern') tavernScene.setModalOpen(false);
  if (mode === 'town') townScene.setModalOpen(false);
  if (mode === 'interior') interiorScene.setModalOpen(false);
}

/* -------------------- WAYSIDE BONFIRE LEVELING -------------------- */
function openBonfireModal(town) {
  const ps = getPlayerStats(run);
  const cost = getLevelUpCost(run);
  const attrs = run.attributes || { health: 0, stamina: 0, strength: 0 };
  const kindled = run.kindledTowns?.includes(town.id);

  const html = `
    <div class="kbd-hint">HP & flasks restored at the coiled-sword fire. Level up your knight with groats (current Level: <strong>${ps.totalLevel}</strong>).</div>
    <div class="shop-row">
      <div class="shop-row-info">
        <div class="shop-row-title">Health (Vigour) — Lv ${attrs.health}</div>
        <div class="shop-row-desc">Max HP ${ps.maxHp} → ${ps.maxHp + 18} (+18 HP)</div>
      </div>
      <button class="btn btn-sm btn-gold" data-stat="health" ${run.gold < cost ? 'disabled' : ''}>${cost}g</button>
    </div>
    <div class="shop-row">
      <div class="shop-row-info">
        <div class="shop-row-title">Stamina (Endurance) — Lv ${attrs.stamina}</div>
        <div class="shop-row-desc">Max Stamina ${ps.maxStamina} → ${ps.maxStamina + 14} & +10% Regen</div>
      </div>
      <button class="btn btn-sm btn-gold" data-stat="stamina" ${run.gold < cost ? 'disabled' : ''}>${cost}g</button>
    </div>
    <div class="shop-row">
      <div class="shop-row-info">
        <div class="shop-row-title">Strength (Might) — Lv ${attrs.strength}</div>
        <div class="shop-row-desc">Damage ${ps.damage} → ~${ps.damage + 4} & +4 Poise break</div>
      </div>
      <button class="btn btn-sm btn-gold" data-stat="strength" ${run.gold < cost ? 'disabled' : ''}>${cost}g</button>
    </div>
    <div class="section-label">Flame Rite</div>
    <div class="shop-row">
      <div class="shop-row-info">
        <div class="shop-row-title">Kindle Bonfire (${escapeHtml(town.name)})</div>
        <div class="shop-row-desc">Grants +1 bonus Mead Flask for this town’s battle and refills all flasks.</div>
      </div>
      ${kindled
        ? '<span class="green-txt">Kindled</span>'
        : `<button class="btn btn-sm btn-crimson" id="btn-kindle" ${run.gold < 40 ? 'disabled' : ''}>40g</button>`}
    </div>
  `;

  showModalShell(`Wayside Bonfire — ${escapeHtml(town.name)} (${run.gold}g)`, html);
  modalLayer.querySelectorAll('[data-stat]').forEach((el) => {
    el.addEventListener('click', () => {
      const res = buyStatLevel(run, el.getAttribute('data-stat'));
      if (res.ok) { audio.play('coin'); showToast(`${res.statKey.toUpperCase()} increased to Lv ${res.level}!`); }
      else showToast(res.reason);
      renderTownHud();
      openBonfireModal(town);
    });
  });
  document.getElementById('btn-kindle')?.addEventListener('click', () => {
    const res = kindleBonfire(run, town.id);
    if (res.ok) { audio.play('horn'); showToast(`Bonfire Kindled! Mead Flasks: ${res.flasks}`); }
    else showToast(res.reason);
    renderTownHud();
    openBonfireModal(town);
  });
}

/* -------------------- TRAVEL & REAL HISTORY MODALS -------------------- */
function openTravelModal(town) {
  const hs = getHorseStats(run);
  const cards = TRAVEL_MODES.map((tm) => {
    const check = canUseTravelMode(run, tm.id);
    const buffsHtml = tm.buffs.map((b) => `<div class="green-txt">+ ${escapeHtml(b)}</div>`).join('');
    const nerfsHtml = tm.nerfs.map((n) => `<div class="hp-txt">- ${escapeHtml(n)}</div>`).join('');
    return `
      <div class="shop-row travel-mode-card">
        <div class="shop-row-info">
          <div class="shop-row-title">${escapeHtml(tm.name)} <span class="town-tier">${escapeHtml(tm.badge)}</span></div>
          <div class="shop-row-desc" style="margin-top:3px;">${buffsHtml}${nerfsHtml}</div>
          ${!check.ok ? `<div class="kbd-hint" style="color:#ff9c7a;margin-top:2px;">${escapeHtml(check.reason)}</div>` : ''}
        </div>
        <button class="btn btn-sm ${check.ok ? 'btn-gold' : ''}" data-travel="${tm.id}" ${check.ok ? '' : 'disabled'}>
          ${tm.cost > 0 ? `${tm.cost}g • Go` : 'Free • Go'}
        </button>
      </div>
    `;
  }).join('');

  showModalShell(`Journey to ${escapeHtml(town.name)} — Choose Travel Mode`, `
    <div class="kbd-hint">Current Mount: <strong>${escapeHtml(hs.name)}</strong> • Party: <strong>${run.party.length}/${MAX_PARTY_SIZE}</strong> • Groats: <strong class="gold-txt">${run.gold}g</strong></div>
    ${cards}
  `);

  modalLayer.querySelectorAll('[data-travel]').forEach((el) => {
    el.addEventListener('click', () => {
      const modeId = el.getAttribute('data-travel');
      const res = applyTravelModeDepart(run, modeId);
      if (!res.ok) {
        showToast(res.reason);
        return;
      }
      audio.play('horn');
      closeModal();
      renderMapHud();
      showToast(`${res.mode.name} to ${town.name}...`);
      mapScene.beginJourney(town.id, res.mode);
    });
  });
}

function openTownHistoryModal(town, isArrival = false) {
  pauseForModal();
  const hist = TOWN_HISTORY[town.id] || TOWN_HISTORY.canterbury;
  const lmHtml = hist.landmarks.map((l) => `<li>${escapeHtml(l)}</li>`).join('');
  modalLayer.classList.remove('hidden');
  modalLayer.innerHTML = `
    <div class="modal-backdrop">
      <div class="parchment-panel modal-box history-modal">
        <h3>${escapeHtml(town.name)} — <span style="font-size:0.75em;font-weight:400;">${escapeHtml(hist.era)}</span></h3>
        <div class="modal-scroll" style="color:#2a1d17;">
          <div style="font-weight:700;color:#6e3a1a;">${escapeHtml(hist.districtName)} • ${escapeHtml(hist.subtitle)}</div>
          <p>${escapeHtml(hist.realHistory)}</p>
          <div>
            <strong>Historical Landmarks:</strong>
            <ul style="margin:4px 0 0 18px;">${lmHtml}</ul>
          </div>
          <div class="history-quote">“${escapeHtml(hist.watchmanQuote.replace(/^“|”$/g, ''))}” — <strong>${escapeHtml(hist.watchmanName)}</strong></div>
        </div>
        <div style="display:flex;justify-content:flex-end;">
          <button class="btn btn-sm btn-gold" id="btn-close-modal">${isArrival ? `Enter ${escapeHtml(town.name)}` : 'Close Chronicle'}</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('btn-close-modal')?.addEventListener('click', closeModal);
}

function openBossHistoryModal(town) {
  pauseForModal();
  const boss = getBossById(town.bossId);
  if (!boss) return;
  const bh = BOSS_HISTORY[boss.id] || {};
  modalLayer.classList.remove('hidden');
  modalLayer.innerHTML = `
    <div class="modal-backdrop">
      <div class="parchment-panel modal-box history-modal">
        <h3 style="color:#8f1f1f;border-color:#8d683b;">${escapeHtml(boss.name)} — <span style="font-size:0.72em;">${escapeHtml(bh.recordedEra || 'Folklore')}</span></h3>
        <div class="modal-scroll" style="color:#2a1d17;">
          <div style="font-weight:700;color:#6e2420;">${escapeHtml(boss.title)} • Source: ${escapeHtml(bh.sourceLegend || 'English Chronicle')}</div>
          <p>${escapeHtml(bh.realFolklore || boss.lore)}</p>
          <div class="history-warning"><strong>Watchman’s Warning:</strong> ${escapeHtml(bh.combatWarning || 'Watch for delayed swings!')}</div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn btn-sm" id="btn-close-modal">Step Back</button>
          <button class="btn btn-sm btn-crimson" id="btn-enter-arena">Draw Steel — Enter Arena</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('btn-close-modal')?.addEventListener('click', closeModal);
  document.getElementById('btn-enter-arena')?.addEventListener('click', () => {
    audio.play('bossRoar');
    closeModal();
    enterBossFight(town);
  });
}

function openQuestsModal() {
  pauseForModal();
  let html = `<div class="section-label">Active & Completed Questlines</div>`;
  if (!run.quests || run.quests.length === 0) {
    html += `<div class="shop-row"><div class="shop-row-desc">No quests taken yet. Speak with the hooded <strong>Stranger</strong> inside any local tavern!</div></div>`;
  } else {
    for (const entry of run.quests) {
      const def = getQuestById(entry.id);
      if (!def) continue;
      const done = def.isComplete(run);
      const relic = RELICS[def.rewardRelicId];
      html += `
        <div class="shop-row">
          <div class="shop-row-info">
            <div class="shop-row-title">${escapeHtml(def.title)} ${entry.status === 'claimed' ? '<span class="green-txt">[Claimed]</span>' : done ? '<span class="gold-txt">[Ready to Claim!]</span>' : ''}</div>
            <div class="shop-row-desc">${escapeHtml(def.objectiveText)} • Reward: ${def.rewardGold}g${relic ? ` + ${escapeHtml(relic.name)}` : ''}</div>
          </div>
          ${entry.status === 'active' && done ? `<button class="btn btn-sm btn-green" data-claim-q="${def.id}">Claim</button>` : ''}
        </div>
      `;
    }
  }

  html += `<div class="section-label">Collected Relics (${run.relics.length})</div>`;
  if (run.relics.length === 0) {
    html += `<div class="shop-row"><div class="shop-row-desc">No relics yet. Visit the <strong>Peddler</strong> inside taverns or complete Stranger quests!</div></div>`;
  } else {
    for (const rid of run.relics) {
      const r = RELICS[rid];
      if (!r) continue;
      html += `
        <div class="shop-row">
          <div class="shop-row-info">
            <div class="shop-row-title" style="color:${r.color};">◆ ${escapeHtml(r.name)}</div>
            <div class="shop-row-desc">${escapeHtml(r.desc)}</div>
          </div>
        </div>
      `;
    }
  }

  showModalShell(`Quest Journal & Relics — Staggers: ${run.stats.totalStaggers || 0} • Perfect Dodges: ${run.stats.perfectDodges || 0}`, html);
  modalLayer.querySelectorAll('[data-claim-q]').forEach((el) => {
    el.addEventListener('click', () => {
      const res = claimQuestReward(run, el.getAttribute('data-claim-q'));
      if (res.ok) {
        audio.play('victory');
        showToast(`Claimed ${res.gold}g${res.relic ? ` & ${res.relic.name}` : ''}!`, 2600);
      }
      if (mode === 'tavern') renderTavernHud();
      if (mode === 'map') renderMapHud();
      openQuestsModal();
    });
  });
}

function openBestiaryModal() {
  pauseForModal();
  const cards = BOSS_LIST.map((b) => {
    const unlocked = meta.bestiary.includes(b.id);
    const town = TOWN_MAP[b.townId];
    return `
      <div class="bestiary-card ${unlocked ? '' : 'locked'}">
        <div class="gold-txt" style="font-weight:700;">${unlocked ? escapeHtml(b.name) : '???'} <span class="kbd-hint">(${escapeHtml(town?.name || b.townId)})</span></div>
        <div class="kbd-hint">${unlocked ? escapeHtml(b.title) : `Tier ${b.tier} Legend — Defeat to record`}</div>
        <div style="margin-top:4px;font-size:0.9em;">${unlocked ? escapeHtml(b.lore) : 'Rumours whisper in the local tavern.'}</div>
      </div>
    `;
  }).join('');

  modalLayer.classList.remove('hidden');
  modalLayer.innerHTML = `
    <div class="modal-backdrop">
      <div class="pixel-panel modal-box">
        <h3>Folklore Chronicle (${meta.bestiary.length}/${BOSS_LIST.length})</h3>
        <div class="modal-scroll">
          <div class="bestiary-grid">${cards}</div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="kbd-hint">Runs: ${meta.runs} • Crowns Claimed: ${meta.wins} • Renown: ${meta.renown}</span>
          <button class="btn btn-sm btn-gold" id="btn-close-modal">Close</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('btn-close-modal')?.addEventListener('click', closeModal);
}

function openRenownModal() {
  const rows = META_UPGRADES.map((u) => {
    const rank = meta.upgrades[u.id] || 0;
    const canBuy = rank < u.maxRank && meta.renown >= u.cost;
    return `
      <div class="shop-row">
        <div class="shop-row-info">
          <div class="shop-row-title">${escapeHtml(u.name)} (Rank ${rank}/${u.maxRank})</div>
          <div class="shop-row-desc">${escapeHtml(u.desc)}</div>
        </div>
        ${rank < u.maxRank
          ? `<button class="btn btn-sm btn-gold" data-meta="${u.id}" ${canBuy ? '' : 'disabled'}>${u.cost} Renown</button>`
          : '<span class="green-txt">Max</span>'}
      </div>
    `;
  }).join('');

  showModalShell(`Chronicle Renown Blessings (Available: ${meta.renown})`, rows);
  modalLayer.querySelectorAll('[data-meta]').forEach((el) => {
    el.addEventListener('click', () => {
      const res = buyMetaUpgrade(meta, el.getAttribute('data-meta'));
      if (res.ok) {
        audio.play('coin');
        openRenownModal();
        if (mode === 'title') renderTitleHud();
      } else showToast(res.reason);
    });
  });
}

function openRoadEventModal(ev, town, travelMode = null, onDone = null) {
  pauseForModal();
  modalLayer.classList.remove('hidden');
  const visibleChoices = ev.choices.filter((ch) => !ch.onlyModes || (travelMode && ch.onlyModes.includes(travelMode.id)));
  const choices = visibleChoices.map((ch, idx) => {
    const locked = ch.requiresGold && run.gold < ch.requiresGold;
    return `
      <button class="btn event-choice-btn" data-choice="${idx}" ${locked ? 'disabled' : ''}>
        <span class="gold-txt">${escapeHtml(ch.label)}</span>
        <span class="kbd-hint">${escapeHtml(ch.desc)}</span>
      </button>
    `;
  }).join('');

  modalLayer.innerHTML = `
    <div class="modal-backdrop">
      <div class="pixel-panel modal-box">
        <h3>Road to ${escapeHtml(town.name)}: ${escapeHtml(ev.title)}</h3>
        <div class="modal-scroll">
          <p>${escapeHtml(ev.text)}</p>
          <div class="event-choices">${choices}</div>
        </div>
      </div>
    </div>
  `;

  modalLayer.querySelectorAll('[data-choice]').forEach((el) => {
    el.addEventListener('click', () => {
      const ch = visibleChoices[Number(el.getAttribute('data-choice'))];
      const ef = ch.effect || {};
      const ps = getPlayerStats(run);
      if (ef.gold) run.gold = Math.max(0, run.gold + ef.gold);
      if (ef.gambleGold) {
        run.gold -= ef.gambleGold.stake;
        if (Math.random() < 0.55) {
          run.gold += ef.gambleGold.win;
          showToast(`Won at dice! +${ef.gambleGold.win - ef.gambleGold.stake}g`);
        } else {
          showToast(`Lost the dice wager (-${ef.gambleGold.stake}g).`);
        }
      }
      if (ef.maxHpBonus) {
        run.maxHpBonus += ef.maxHpBonus;
        run.hp += ef.maxHpBonus;
      }
      if (ef.healPct) run.hp = Math.min(ps.maxHp + (ef.maxHpBonus || 0), Math.round(run.hp + ps.maxHp * ef.healPct));
      if (ef.hpDelta) run.hp = Math.max(1, run.hp + ef.hpDelta);
      if (ef.refillFlasks) run.flasks = Math.min(ps.maxFlasks, run.flasks + ef.refillFlasks);
      if (ef.refillTonics) run.staminaFlasks = Math.min(ps.maxStaminaFlasks, (run.staminaFlasks || 0) + ef.refillTonics);
      if (ef.roadBuffDmg) run.roadBuffDmg += ef.roadBuffDmg;
      if (ef.roadBuffPoise) run.roadBuffPoise += ef.roadBuffPoise;
      audio.play('coin');
      closeModal();
      renderMapHud();
      if (onDone) onDone();
      else enterBossFight(town);
    });
  });
}

/* -------------------- INPUT & MAIN LOOP -------------------- */
window.addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) {
    e.preventDefault();
  }
  audio.unlock();
  if (e.code === 'KeyM') {
    const muted = audio.toggleMute();
    meta.muted = muted;
    saveMeta(meta);
    const btn = document.getElementById('btn-mute');
    if (btn) btn.textContent = muted ? 'Sound: Off' : 'Sound: On';
    return;
  }
  if (e.code === 'Tab') {
    if (isModalOpen()) closeModal();
    else openQuestsModal();
    return;
  }
  if (e.code === 'Escape' && isModalOpen()) {
    closeModal();
    return;
  }
  if (isModalOpen()) return;
  if (mode === 'combat') combatScene.onKeyDown(e.code);
  else if (mode === 'ale_game') aleMiniGame.onKeyDown(e.code);
  else if (mode === 'town') townScene.onKeyDown(e.code);
  else if (mode === 'interior') interiorScene.onKeyDown(e.code);
  else if (mode === 'tavern') tavernScene.onKeyDown(e.code);
});

window.addEventListener('keyup', (e) => {
  if (mode === 'combat') combatScene.onKeyUp(e.code);
  else if (mode === 'ale_game') aleMiniGame.onKeyUp(e.code);
  else if (mode === 'town') townScene.onKeyUp(e.code);
  else if (mode === 'interior') interiorScene.onKeyUp(e.code);
  else if (mode === 'tavern') tavernScene.onKeyUp(e.code);
});

canvas.addEventListener('pointermove', (e) => {
  if (isModalOpen()) return;
  const { x, y } = getCanvasCoords(e);
  if (mode === 'map') mapScene.onMouseMove(x, y);
  else if (mode === 'ale_game') aleMiniGame.onMouseMove(x);
  else if (mode === 'town') townScene.onMouseMove(x, y);
  else if (mode === 'interior') interiorScene.onMouseMove(x, y);
  else if (mode === 'combat') combatScene.onMouseMove(x, y);
  else if (mode === 'tavern') tavernScene.onMouseMove(x, y);
});

canvas.addEventListener('pointerdown', (e) => {
  if (isModalOpen()) return;
  audio.unlock();
  if (mode === 'combat' && mobileControls.enabled && e.pointerType === 'touch') return;
  const { x, y } = getCanvasCoords(e);
  const btn = e.button ?? 0;
  if (mode === 'map') mapScene.onMouseDown(x, y, btn);
  else if (mode === 'ale_game') aleMiniGame.onMouseDown(btn);
  else if (mode === 'town') townScene.onMouseDown(x, y, btn);
  else if (mode === 'interior') interiorScene.onMouseDown(x, y, btn);
  else if (mode === 'combat') combatScene.onMouseDown(x, y, btn, e.shiftKey);
  else if (mode === 'tavern') tavernScene.onMouseDown(x, y, btn);
});

window.addEventListener('pointerup', () => {
  if (mode === 'ale_game') aleMiniGame.onMouseUp();
});

window.addEventListener('pointercancel', () => {
  if (mode === 'ale_game') aleMiniGame.onMouseUp();
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

function syncExploreInteractButton() {
  if (!mobileControls.enabled) return;
  if (mode === 'town') {
    const it = townScene.getNearestInteractable();
    mobileControls.syncInteract(it ? (it.label || it.sub || 'Interact') : '');
  } else if (mode === 'interior') {
    const it = interiorScene.getNearestInteractable();
    mobileControls.syncInteract(it ? (it.label || 'Interact') : '');
  } else if (mode === 'tavern') {
    const it = tavernScene.getNearestInteractable();
    mobileControls.syncInteract(it ? (it.name || 'Talk') : '');
  }
}

let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
  lastTs = ts;

  ctx.setTransform(2, 0, 0, 2, 0, 0);
  if (mode === 'title') {
    titleScene.update(dt);
    titleScene.render(ctx);
  } else if (mode === 'map') {
    mapScene.update(dt);
    mapScene.render(ctx);
  } else if (mode === 'town') {
    townScene.update(dt);
    townScene.render(ctx);
    syncExploreInteractButton();
  } else if (mode === 'interior') {
    interiorScene.update(dt);
    interiorScene.render(ctx);
    syncExploreInteractButton();
  } else if (mode === 'tavern') {
    tavernScene.update(dt);
    tavernScene.render(ctx);
    syncExploreInteractButton();
  } else if (mode === 'combat') {
    combatScene.update(dt);
    combatScene.render(ctx);
    syncCombatHud();
  } else if (mode === 'ale_game') {
    aleMiniGame.update(dt);
    aleMiniGame.render(ctx);
  }

  requestAnimationFrame(frame);
}

switchMode('title');
requestAnimationFrame(frame);
