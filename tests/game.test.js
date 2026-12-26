import test from 'node:test';
import assert from 'node:assert/strict';

import {
  worldToScreen,
  screenToWorld,
  screenDirToWorld,
  pointInCone,
  pointInSegment
} from '../src/engine/iso.js';
import { TOWNS, TOWN_MAP, LONDON_REQUIRED_TROPHIES } from '../src/data/towns.js';
import { BOSSES, BOSS_LIST } from '../src/data/bosses.js';
import { MAX_PARTY_SIZE } from '../src/data/upgrades.js';
import { QUESTS, RELIC_LIST } from '../src/data/quests.js';
import { GoreSystem, isInsideArena } from '../src/graphics/gore.js';
import { ARENAS, getArenaForTown } from '../src/data/arenas.js';
import { TOWN_HISTORY, BOSS_HISTORY, TRAVEL_MODES, TRAVEL_EVENTS } from '../src/data/history.js';
import { computeStickVector } from '../src/engine/mobile.js';
import { CombatScene } from '../src/scenes/combatScene.js';
import { AleMiniGame } from '../src/scenes/aleMiniGame.js';
import {
  createDefaultMeta,
  createInitialRunState,
  getAvailableTowns,
  canTravelTo,
  markTownLiberated,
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
  hasRelic,
  grantRelic,
  getPlayerStats,
  getHorseStats,
  canUseTravelMode,
  applyTravelModeDepart,
  collectLootOrb,
  restAtBonfire,
  getLevelUpCost,
  buyStatLevel,
  kindleBonfire,
  getScaledBossStats
} from '../src/engine/state.js';

test('isometric projection round-trips accurately', () => {
  const ox = 320;
  const oy = 86;
  const points = [
    [0, 0],
    [6.5, 4.25],
    [13, 13],
    [2.2, 11.8]
  ];
  for (const [wx, wy] of points) {
    const s = worldToScreen(wx, wy, ox, oy);
    const back = screenToWorld(s.x, s.y, ox, oy);
    assert.ok(Math.abs(back.wx - wx) < 1e-6, `wx mismatch: ${back.wx} vs ${wx}`);
    assert.ok(Math.abs(back.wy - wy) < 1e-6, `wy mismatch: ${back.wy} vs ${wy}`);
  }
});

test('screenDirToWorld normalizes and aligns WASD directions', () => {
  const up = screenDirToWorld(0, -1);
  assert.ok(Math.abs(Math.hypot(up.x, up.y) - 1) < 1e-6);
  const sUp = worldToScreen(up.x, up.y, 0, 0);
  assert.ok(sUp.y < 0, 'Up should decrease screen Y');
  assert.ok(Math.abs(sUp.x) < 1e-6, 'Up should keep screen X centered');

  const right = screenDirToWorld(1, 0);
  const sRight = worldToScreen(right.x, right.y, 0, 0);
  assert.ok(sRight.x > 0, 'Right should increase screen X');
  assert.ok(Math.abs(sRight.y) < 1e-6, 'Right should keep screen Y flat');
});

test('geometry hit helpers work as expected', () => {
  assert.equal(pointInCone(2, 0, 0, 0, 0, 3, 0.8), true);
  assert.equal(pointInCone(-2, 0, 0, 0, 0, 3, 0.8), false);
  assert.equal(pointInSegment(5, 0.4, 0, 0, 10, 0, 0.6), true);
  assert.equal(pointInSegment(5, 1.5, 0, 0, 10, 0, 0.6), false);
});

test('town graph contains 10 real towns, 9 valid bosses, rich layouts, and is reachable from Canterbury', () => {
  assert.equal(TOWNS.length, 10);
  assert.equal(BOSS_LIST.length, 9);
  assert.ok(TOWN_MAP.northampton, 'Northampton must exist');
  assert.ok(BOSSES.delapre_crusader, 'The Weeping Crusader must exist');
  assert.equal(TOWN_MAP.canterbury.isHub, true);
  assert.equal(TOWN_MAP.london.isFinal, true);

  for (const t of TOWNS) {
    assert.ok(t.tavern && t.tavern.name, `Town ${t.id} missing tavern`);
    assert.ok(t.layout && Array.isArray(t.layout.skyline) && t.layout.skyline.length >= 6, `Town ${t.id} missing skyline`);
    if (!t.isHub) {
      assert.ok(BOSSES[t.bossId], `Town ${t.id} missing boss ${t.bossId}`);
    }
    for (const nb of t.neighbors) {
      assert.ok(TOWN_MAP[nb], `Town ${t.id} has unknown neighbor ${nb}`);
    }
  }

  const visited = new Set(['canterbury']);
  const q = ['canterbury'];
  while (q.length > 0) {
    const cur = TOWN_MAP[q.shift()];
    for (const nb of cur.neighbors) {
      if (!visited.has(nb)) {
        visited.add(nb);
        q.push(nb);
      }
    }
  }
  assert.equal(visited.size, TOWNS.length);
});

test('all 9 bosses feature delayed roll-catch attacks and combo chains', () => {
  assert.equal(BOSS_LIST.length, 9);
  for (const b of BOSS_LIST) {
    const hasDelayed = b.attacks.some((a) => a.delayed && a.holdTime > 0);
    const hasCombo = b.attacks.some((a) => Boolean(a.comboNext));
    assert.equal(hasDelayed, true, `${b.id} missing delayed hold attack`);
    assert.equal(hasCombo, true, `${b.id} missing combo chain attack`);
    for (const a of b.attacks) {
      if (a.comboNext) {
        assert.ok(b.attacks.some((x) => x.id === a.comboNext), `${b.id} invalid comboNext ${a.comboNext}`);
      }
    }
  }
});

test('London unlocks only after defeating required number of regional bosses', () => {
  const run = createInitialRunState(createDefaultMeta());
  assert.equal(canTravelTo(run, 'london'), false);

  markTownLiberated(run, 'bungay', 125);
  assert.equal(canTravelTo(run, 'london'), false);

  markTownLiberated(run, 'glastonbury', 130);
  assert.equal(canTravelTo(run, 'london'), false);

  markTownLiberated(run, 'windsor', 180);
  assert.equal(run.defeatedBosses.length, LONDON_REQUIRED_TROPHIES);
  assert.equal(canTravelTo(run, 'london'), true);
  assert.ok(getAvailableTowns(run).includes('london'));
});

test('tavern purchases upgrade gear, horse, tack, ale, and party cleanly with caps', () => {
  const run = createInitialRunState(createDefaultMeta());
  run.gold = 900;

  const beforeDmg = getPlayerStats(run).damage;
  assert.equal(buyWeaponUpgrade(run).ok, true);
  assert.ok(getPlayerStats(run).damage > beforeDmg);

  const beforeHp = getPlayerStats(run).maxHp;
  assert.equal(buyArmourUpgrade(run).ok, true);
  assert.ok(getPlayerStats(run).maxHp > beforeHp);

  assert.equal(buyProvision(run, 'extra_flask').ok, true);
  assert.equal(getPlayerStats(run).maxFlasks, 4);

  const beforeAleDmg = getPlayerStats(run).damage;
  assert.equal(buyTavernAle(run, 'canterbury').ok, true);
  assert.equal(run.aleBuffActive, true);
  assert.ok(getPlayerStats(run).damage > beforeAleDmg);
  assert.equal(buyTavernAle(run, 'canterbury').ok, false);

  const beforeCharge = getHorseStats(run).chargeDamage;
  assert.equal(buyHorseUpgrade(run).ok, true);
  assert.ok(getHorseStats(run).chargeDamage > beforeCharge);

  const beforeCd = getHorseStats(run).chargeCooldown;
  assert.equal(buyTackUpgrade(run, 'spurs').ok, true);
  assert.ok(getHorseStats(run).chargeCooldown < beforeCd);

  const canStock = getTavernMercenaries(run, 'canterbury');
  assert.equal(canStock.length, 3);
  assert.equal(recruitCompanion(run, 'canterbury', canStock[0].offerId).ok, true);
  assert.equal(recruitCompanion(run, 'canterbury', canStock[1].offerId).ok, true);
  assert.equal(recruitCompanion(run, 'canterbury', canStock[2].offerId).ok, true);
  assert.equal(run.party.length, MAX_PARTY_SIZE);

  const bunStock = getTavernMercenaries(run, 'bungay');
  assert.equal(recruitCompanion(run, 'bungay', bunStock[0].offerId).ok, false);

  const compId = run.party[0].id;
  assert.equal(upgradeCompanion(run, compId).ok, true);
  assert.equal(upgradeCompanion(run, compId).ok, true);
  assert.equal(upgradeCompanion(run, compId).ok, false);

  run.gold = 0;
  assert.equal(buyWeaponUpgrade(run).ok, false);
  assert.equal(buyHorseUpgrade(run).ok, false);
});

test('peddler relics and stranger questline lifecycle work end-to-end', () => {
  assert.ok(RELIC_LIST.length >= 10);
  assert.ok(QUESTS.length >= 5);

  const run = createInitialRunState(createDefaultMeta());
  run.gold = 500;

  // Peddler stock & purchase + duplicate rejection
  const stock = getPeddlerStock(run, 'canterbury');
  assert.equal(stock.length, 3);
  const firstRelic = stock[0].relicId;
  assert.equal(buyPeddlerRelic(run, 'canterbury', firstRelic).ok, true);
  assert.equal(hasRelic(run, firstRelic), true);
  assert.equal(buyPeddlerRelic(run, 'canterbury', firstRelic).ok, false);

  // Relic stat scaling check
  const basePoise = getPlayerStats(run).poise;
  grantRelic(run, 'masons_hammer');
  assert.ok(getPlayerStats(run).poise > basePoise);

  // Quest lifecycle: offer -> accept -> cannot claim yet -> defeat Black Shuck -> claim -> no double claim
  const offer = getTownQuestOffer(run, 'canterbury');
  assert.equal(offer.kind, 'offer');
  assert.equal(offer.quest.id, 'scorched_cross');

  assert.equal(acceptQuest(run, 'scorched_cross').ok, true);
  assert.equal(claimQuestReward(run, 'scorched_cross').ok, false);

  markTownLiberated(run, 'bungay', 125);
  const turnIn = getTownQuestOffer(run, 'bungay');
  assert.equal(turnIn.kind, 'turn_in');
  assert.equal(turnIn.quest.id, 'scorched_cross');

  const goldBefore = run.gold;
  const claim = claimQuestReward(run, 'scorched_cross');
  assert.equal(claim.ok, true);
  assert.ok(run.gold > goldBefore);
  assert.equal(hasRelic(run, 'bell_ward'), true);
  assert.equal(claimQuestReward(run, 'scorched_cross').ok, false);
});

test('GoreSystem spawns excessive directional sprays, death cataclysm, secondary splashes, and respects caps headlessly', () => {
  assert.equal(isInsideArena(7, 7, 14), true);
  assert.equal(isInsideArena(-1, 5, 14), false);
  assert.equal(isInsideArena(14.5, 2, 14), false);

  const gore = new GoreSystem(320, 86, 14);
  gore.spawnHitSpray(6.8, 4.0, 1, 0, 'heavy');
  assert.ok(gore.droplets.length >= 40, 'heavy hit should spawn 40+ droplets and globs');
  assert.ok(gore.gibs.length >= 5, 'heavy hit should launch bouncing flesh/guts/bone gibs');

  gore.spawnDeathCataclysm(6.8, 4.0);
  assert.equal(gore.scheduledBursts.length, 2, 'death cataclysm should queue 2 after-waves');

  for (let i = 0; i < 260; i++) {
    gore.update(1 / 60);
    assert.ok(gore.droplets.length <= 700, 'droplets cap respected');
    assert.ok(gore.gibs.length <= 120, 'gibs cap respected');
  }
  assert.equal(gore.scheduledBursts.length, 0, 'all scheduled death waves should have erupted');
  assert.equal(gore.gibs.length, 0, 'all gibs should eventually bounce and settle');

  gore.reset();
  assert.equal(gore.droplets.length, 0);
  assert.equal(gore.gibs.length, 0);
  assert.equal(gore.splashCrowns.length, 0);
});

test('all 9 boss towns have distinct heavily-decorated medieval arena blueprints', () => {
  const bossTowns = TOWNS.filter((t) => !t.isHub);
  assert.equal(bossTowns.length, 9);
  const settingTypes = new Set();

  for (const t of bossTowns) {
    const arena = ARENAS[t.id];
    assert.ok(arena, `Missing bespoke arena for ${t.id}`);
    assert.equal(getArenaForTown(t.id).id, t.id);
    assert.ok(arena.themeName && arena.themeName.length > 6, `${t.id} missing themeName`);
    assert.ok(arena.props.length >= 22, `${t.id} arena needs 22+ decorations, got ${arena.props.length}`);
    settingTypes.add(arena.settingType);

    for (let wy = 2; wy <= 11; wy++) {
      for (let wx = 2; wx <= 11; wx++) {
        const tile = arena.floorRule(wx, wy);
        assert.ok(typeof tile === 'string' && tile.length > 0, `${t.id} missing floor tile at ${wx},${wy}`);
      }
    }
  }
  assert.equal(settingTypes.size, 9, 'Every boss arena must have a distinct settingType');
});

test('all 10 towns and 9 bosses have real history data, and travel modes + stamina tonics work', () => {
  for (const t of TOWNS) {
    const h = TOWN_HISTORY[t.id];
    assert.ok(h, `Missing TOWN_HISTORY for ${t.id}`);
    assert.ok(h.realHistory.length > 80, `${t.id} history too short`);
    assert.ok(h.landmarks.length >= 2, `${t.id} needs landmarks`);
    assert.ok(h.streetLayout && h.streetLayout.props.length >= 8, `${t.id} needs streetLayout props`);
  }
  for (const b of BOSS_LIST) {
    const bh = BOSS_HISTORY[b.id];
    assert.ok(bh, `Missing BOSS_HISTORY for ${b.id}`);
    assert.ok(bh.realFolklore.length > 80, `${b.id} folklore too short`);
  }
  assert.equal(TRAVEL_MODES.length, 4);
  assert.ok(TRAVEL_EVENTS.length >= 6);

  const run = createInitialRunState(createDefaultMeta());
  run.gold = 200;

  // Stamina Tonic starting count & Blacksmith upgrade
  assert.equal(run.staminaFlasks, 2);
  assert.equal(getPlayerStats(run).maxStaminaFlasks, 2);
  assert.equal(buyProvision(run, 'extra_tonic').ok, true);
  assert.equal(getPlayerStats(run).maxStaminaFlasks, 3);
  assert.equal(run.staminaFlasks, 3);

  // Whole party travel requires at least 1 companion
  assert.equal(canUseTravelMode(run, 'party_march').ok, false);

  // Stagecoach charges 35g, grants +15 Max HP & well-rested regen & refills flasks
  const hpBefore = getPlayerStats(run).maxHp;
  const gBefore = run.gold;
  assert.equal(applyTravelModeDepart(run, 'stagecoach').ok, true);
  assert.equal(run.gold, gBefore - 35);
  assert.equal(getPlayerStats(run).maxHp, hpBefore + 15);
  assert.equal(run.travelMod.goldMult, 0.85);

  // Solo scout grants damage/poise/gold bonuses & locks out party
  const dmgBefore = getPlayerStats(run).damage;
  assert.equal(applyTravelModeDepart(run, 'solo_scout').ok, true);
  assert.equal(run.travelMod.soloLockout, true);
  assert.ok(getPlayerStats(run).damage > dmgBefore);
  assert.equal(run.travelMod.goldMult, 1.25);

  // Recruit companion -> Whole party march now allowed and boosts partyMult
  const stock = getTavernMercenaries(run, 'canterbury');
  assert.equal(recruitCompanion(run, 'canterbury', stock[0].offerId).ok, true);
  assert.equal(canUseTravelMode(run, 'party_march').ok, true);
  assert.equal(applyTravelModeDepart(run, 'party_march').ok, true);
  assert.ok(getPlayerStats(run).partyMult >= 1.2);
});

test('dark relics, loot orbs, bonfires, and expanded questlines work cleanly', () => {
  assert.ok(RELIC_LIST.length >= 13, `Expected 13+ relics, got ${RELIC_LIST.length}`);
  assert.ok(QUESTS.length >= 8, `Expected 8+ quests, got ${QUESTS.length}`);

  const run = createInitialRunState(createDefaultMeta());
  const g0 = run.gold;
  const r1 = collectLootOrb(run, 'cant_in_1', { gold: 45, tonics: 1, relicId: 'ash_censer' });
  assert.equal(r1.ok, true);
  assert.equal(run.gold, g0 + 45);
  assert.equal(hasRelic(run, 'ash_censer'), true);
  // Cannot double-loot same orb
  assert.equal(collectLootOrb(run, 'cant_in_1', { gold: 45 }).ok, false);

  // Rest at bonfire restores HP, Mead Flasks, and Stamina Tonics
  run.hp = 12;
  run.flasks = 0;
  run.staminaFlasks = 0;
  const rest = restAtBonfire(run);
  assert.equal(rest.ok, true);
  assert.equal(run.hp, getPlayerStats(run).maxHp);
  assert.equal(run.flasks, getPlayerStats(run).maxFlasks);
  assert.equal(run.staminaFlasks, getPlayerStats(run).maxStaminaFlasks);
});

test('bonfire stat leveling, kindling, and dynamic boss scaling work accurately', () => {
  const run = createInitialRunState(createDefaultMeta());
  run.gold = 350;

  const baseHp = getPlayerStats(run).maxHp;
  const baseStam = getPlayerStats(run).maxStamina;
  const baseDmg = getPlayerStats(run).damage;
  const c0 = getLevelUpCost(run);

  assert.equal(buyStatLevel(run, 'health').ok, true);
  assert.equal(getPlayerStats(run).maxHp, baseHp + 18);
  assert.ok(getLevelUpCost(run) > c0);

  assert.equal(buyStatLevel(run, 'stamina').ok, true);
  assert.equal(getPlayerStats(run).maxStamina, baseStam + 14);

  assert.equal(buyStatLevel(run, 'strength').ok, true);
  assert.ok(getPlayerStats(run).damage >= baseDmg + 4);

  // Kindling bonfire adds +1 flask for that town
  const fl0 = getPlayerStats(run).maxFlasks;
  assert.equal(kindleBonfire(run, 'canterbury').ok, true);
  assert.equal(getPlayerStats(run).maxFlasks, fl0 + 1);
  assert.equal(kindleBonfire(run, 'canterbury').ok, false);

  // Boss scaling increases with defeated bosses
  const s0 = getScaledBossStats(BOSSES.delapre_crusader, run);
  run.defeatedBosses.push('black_shuck', 'gwyn_ap_nudd');
  const s2 = getScaledBossStats(BOSSES.delapre_crusader, run);
  assert.ok(s2.maxHp > s0.maxHp);
  assert.ok(s2.maxPoise > s0.maxPoise);
  assert.ok(s2.dmgMult > s0.dmgMult);
});

test('computeStickVector handles deadzone, unit-circle clamping, and axis direction', () => {
  const dead = computeStickVector(3, 4, 50, 0.14);
  assert.equal(dead.x, 0);
  assert.equal(dead.y, 0);
  assert.equal(dead.clampedDx, 0);
  assert.equal(dead.clampedDy, 0);

  const right = computeStickVector(100, 0, 50, 0.14);
  assert.ok(Math.abs(right.x - 1) < 1e-6);
  assert.ok(Math.abs(right.y) < 1e-6);
  assert.ok(Math.abs(right.clampedDx - 50) < 1e-6);

  const diag = computeStickVector(100, 100, 50, 0.14);
  assert.ok(Math.abs(Math.hypot(diag.x, diag.y) - 1) < 1e-6);
  assert.ok(Math.abs(Math.hypot(diag.clampedDx, diag.clampedDy) - 50) < 1e-6);
  assert.ok(diag.x > 0 && diag.y > 0);
});

test('CombatScene virtual thumbstick produces aligned movement input', () => {
  const scene = new CombatScene(null, { play() {} }, {});
  scene.resetInternal();
  scene.setVirtualMove(1, 0);
  const v = scene.getMoveInput();
  const expected = screenDirToWorld(1, 0);
  assert.ok(Math.abs(v.x - expected.x) < 1e-6);
  assert.ok(Math.abs(v.y - expected.y) < 1e-6);

  scene.setVirtualMove(0, 0);
  const idle = scene.getMoveInput();
  assert.equal(idle.x, 0);
  assert.equal(idle.y, 0);
});

test('AleMiniGame touch steer and hold-to-drink update state accurately', () => {
  const game = new AleMiniGame({});
  game.enter({}, { id: 'canterbury' });
  const initialAle = game.aleLeft;
  game.setTouchSteer(1);
  game.setTouchDrinking(true);
  for (let i = 0; i < 30; i++) game.update(1 / 60);
  assert.ok(game.aleLeft < initialAle, 'holding touch drink should drain ale');
  assert.ok(game.angle > 0, 'positive touch steer should tilt right');

  game.setTouchDrinking(false);
  const pausedAle = game.aleLeft;
  game.update(1 / 60);
  assert.equal(game.aleLeft, pausedAle, 'releasing touch drink should stop draining ale');
});
