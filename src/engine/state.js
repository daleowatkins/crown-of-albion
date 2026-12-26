import { LONDON_REQUIRED_TROPHIES, TOWNS, TOWN_MAP } from '../data/towns.js';
import {
  WEAPONS,
  ARMOURS,
  PROVISIONS,
  HORSES,
  TACK_UPGRADES,
  COMPANION_CLASSES,
  COMPANION_NAMES,
  META_UPGRADES,
  MAX_PARTY_SIZE
} from '../data/upgrades.js';
import { RELICS, RELIC_LIST, QUESTS, getQuestById } from '../data/quests.js';
import { TRAVEL_MODE_MAP } from '../data/history.js';

const META_KEY = 'crown_of_albion_meta_v1';

export function createDefaultMeta() {
  return {
    renown: 0,
    runs: 0,
    wins: 0,
    bestiary: [],
    upgrades: {
      hp: 0,
      gold: 0,
      flask: 0,
      poise: 0
    },
    muted: false
  };
}

export function loadMeta() {
  try {
    if (typeof localStorage === 'undefined') return createDefaultMeta();
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return createDefaultMeta();
    const parsed = JSON.parse(raw);
    return {
      renown: Number(parsed.renown) || 0,
      runs: Number(parsed.runs) || 0,
      wins: Number(parsed.wins) || 0,
      bestiary: Array.isArray(parsed.bestiary) ? [...new Set(parsed.bestiary)] : [],
      upgrades: {
        hp: Number(parsed.upgrades?.hp) || 0,
        gold: Number(parsed.upgrades?.gold) || 0,
        flask: Number(parsed.upgrades?.flask) || 0,
        poise: Number(parsed.upgrades?.poise) || 0
      },
      muted: Boolean(parsed.muted)
    };
  } catch {
    return createDefaultMeta();
  }
}

export function saveMeta(meta) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

export function buyMetaUpgrade(meta, id) {
  const def = META_UPGRADES.find((u) => u.id === id);
  if (!def) return { ok: false, reason: 'Unknown blessing.' };
  const rank = meta.upgrades[id] || 0;
  if (rank >= def.maxRank) return { ok: false, reason: 'Already at max rank.' };
  if (meta.renown < def.cost) return { ok: false, reason: 'Not enough Renown.' };
  meta.renown -= def.cost;
  meta.upgrades[id] = rank + 1;
  saveMeta(meta);
  return { ok: true, rank: rank + 1 };
}

export function createInitialRunState(meta = createDefaultMeta()) {
  const up = meta.upgrades || {};
  const baseMaxHp = ARMOURS[0].maxHp + (up.hp || 0) * 15;
  const startGold = 85 + (up.gold || 0) * 25;
  const startFlasks = 3 + (up.flask || 0);

  return {
    currentTownId: 'canterbury',
    visitedTowns: ['canterbury'],
    defeatedBosses: [],
    gold: startGold,
    weaponTier: 0,
    armourTier: 0,
    horseTier: 0,
    provisions: {
      extra_flask: 0,
      extra_tonic: 0,
      stronger_mead: 0,
      whetstone: 0,
      signet: 0
    },
    tack: {
      spurs: 0,
      barding: 0,
      saddlebags: 0
    },
    relics: [],
    quests: [], // { id, status: 'active' | 'claimed' }
    peddlerStock: {},
    aleBuffTowns: [],
    aleBuffActive: false,
    maxHpBonus: (up.hp || 0) * 15,
    metaPoiseBonus: (up.poise || 0) * 0.1,
    metaFlaskBonus: up.flask || 0,
    roadBuffDmg: 0,
    roadBuffPoise: 0,
    travelMod: null,
    attributes: {
      health: 0,
      stamina: 0,
      strength: 0
    },
    kindledTowns: [],
    seenTownHistory: [],
    seenBossHistory: [],
    collectedLoot: [],
    hp: baseMaxHp,
    flasks: startFlasks,
    staminaFlasks: 2,
    party: [],
    tavernStock: {},
    triggeredEvents: [],
    nextCompanionId: 1,
    stats: {
      bossesSlain: 0,
      damageDealt: 0,
      perfectDodges: 0,
      totalStaggers: 0,
      goldEarned: 0
    }
  };
}

export function hasRelic(run, relicId) {
  return Array.isArray(run.relics) && run.relics.includes(relicId);
}

export function grantRelic(run, relicId) {
  if (!RELICS[relicId] || hasRelic(run, relicId)) return false;
  run.relics.push(relicId);
  if (relicId === 'royal_signet') {
    run.maxHpBonus = (run.maxHpBonus || 0) + 15;
    const ps = getPlayerStats(run);
    run.hp = Math.min(ps.maxHp, run.hp + 15);
  }
  return true;
}

export function getPlayerStats(run) {
  const weapon = WEAPONS[run.weaponTier] || WEAPONS[0];
  const armour = ARMOURS[run.armourTier] || ARMOURS[0];
  const whet = run.provisions.whetstone || 0;
  const mead = run.provisions.stronger_mead || 0;
  const signet = run.provisions.signet || 0;
  const extraFlask = run.provisions.extra_flask || 0;

  const aleDmg = run.aleBuffActive ? 0.1 : 0;
  const aleStam = run.aleBuffActive ? 0.15 : 0;
  const relicPoise = (hasRelic(run, 'masons_hammer') ? 0.3 : 0) + (hasRelic(run, 'ash_censer') ? 0.18 : 0);
  const relicDmg = hasRelic(run, 'ash_censer') ? 0.08 : 0;
  const tm = run.travelMod || {};
  const extraTonic = run.provisions.extra_tonic || 0;
  const attrs = run.attributes || { health: 0, stamina: 0, strength: 0 };
  const totalLevel = (attrs.health || 0) + (attrs.stamina || 0) + (attrs.strength || 0);
  const kindledBonus = run.kindledTowns?.includes(run.currentTownId) ? 1 : 0;

  const maxHp = armour.maxHp + (run.maxHpBonus || 0) + (tm.bonusHp || 0) + (attrs.health || 0) * 18;
  const baseDmg = weapon.damage + (attrs.strength || 0) * 4;
  const basePoise = weapon.poise + (attrs.strength || 0) * 4;
  const damageMult = 1 + whet * 0.12 + (run.roadBuffDmg || 0) + aleDmg + relicDmg + (tm.bonusDmg || 0);
  const poiseMult = 1 + whet * 0.12 + (run.metaPoiseBonus || 0) + (run.roadBuffPoise || 0) + relicPoise + (tm.bonusPoise || 0);

  return {
    maxHp,
    defense: armour.defense,
    damage: Math.round(baseDmg * damageMult),
    heavyDamage: Math.round(baseDmg * 1.58 * damageMult),
    poise: Math.round(basePoise * poiseMult),
    heavyPoise: Math.round(basePoise * 1.9 * poiseMult),
    reach: weapon.reach,
    maxStamina: 100 + (attrs.stamina || 0) * 14,
    staminaRegen: 30 * (1 + signet * 0.25 + aleStam + (tm.bonusStamRegen || 0) + (attrs.stamina || 0) * 0.1),
    dodgeCost: hasRelic(run, 'pilgrim_cloak') ? 20 : 24,
    dodgeSpeedMult: hasRelic(run, 'pilgrim_cloak') ? 1.18 : 1.0,
    maxFlasks: Math.min(7, 3 + (run.metaFlaskBonus || 0) + extraFlask + kindledBonus),
    maxStaminaFlasks: Math.min(5, 2 + extraTonic),
    flaskHealPct: Math.min(0.95, 0.45 + mead * 0.15),
    moveSpeed: 3.18,
    staggerBonusDur: hasRelic(run, 'masons_hammer') ? 0.8 : 0,
    partyMult: (hasRelic(run, 'company_oath') ? 1.25 : 1.0) * (tm.partyBonus || 1.0),
    totalLevel,
    attributes: attrs,
    weapon,
    armour
  };
}

export function getHorseStats(run) {
  const horse = HORSES[run.horseTier] || HORSES[0];
  const spurs = run.tack.spurs || 0;
  const barding = run.tack.barding || 0;
  const saddlebags = run.tack.saddlebags || 0;
  const signetGold = hasRelic(run, 'royal_signet') ? 0.25 : 0;
  return {
    ...horse,
    chargeCooldown: Math.max(3.0, horse.chargeCooldown - spurs * 2.0),
    chargeShield: horse.chargeShield + barding * 25,
    goldBonusPct: saddlebags * 0.2 + signetGold,
    extraRoadFlask: saddlebags
  };
}

export function getAvailableTowns(run) {
  const frontier = new Set(run.visitedTowns);
  const available = new Set(run.visitedTowns);

  for (const tid of frontier) {
    const t = TOWN_MAP[tid];
    if (!t) continue;
    const liberated = t.isHub || run.defeatedBosses.includes(t.bossId);
    if (!liberated) continue;
    for (const nb of t.neighbors) {
      const target = TOWN_MAP[nb];
      if (!target) continue;
      if (target.isFinal && run.defeatedBosses.length < LONDON_REQUIRED_TROPHIES) {
        continue;
      }
      available.add(nb);
    }
  }
  return [...available];
}

export function canTravelTo(run, townId) {
  const town = TOWN_MAP[townId];
  if (!town) return false;
  if (town.isFinal && run.defeatedBosses.length < LONDON_REQUIRED_TROPHIES) return false;
  return getAvailableTowns(run).includes(townId);
}

export function getTravelPath(run, targetTownId) {
  if (run.currentTownId === targetTownId) return [targetTownId];
  const from = TOWN_MAP[run.currentTownId];
  const to = TOWN_MAP[targetTownId];
  if (from && from.neighbors.includes(targetTownId)) {
    return [run.currentTownId, targetTownId];
  }
  const allowed = new Set(getAvailableTowns(run));
  const queue = [[run.currentTownId]];
  const seen = new Set([run.currentTownId]);
  while (queue.length > 0) {
    const path = queue.shift();
    const last = path[path.length - 1];
    if (last === targetTownId) return path;
    const node = TOWN_MAP[last];
    if (!node) continue;
    for (const nb of node.neighbors) {
      if (seen.has(nb)) continue;
      if (!allowed.has(nb) && nb !== targetTownId) continue;
      seen.add(nb);
      queue.push([...path, nb]);
    }
  }
  return from && to ? [run.currentTownId, targetTownId] : [run.currentTownId];
}

export function isTownLiberated(run, townId) {
  const town = TOWN_MAP[townId];
  if (!town) return false;
  if (town.isHub) return true;
  return run.defeatedBosses.includes(town.bossId);
}

export function markTownLiberated(run, townId, baseRewardGold = 0) {
  const town = TOWN_MAP[townId];
  if (!town) return { goldAwarded: 0, firstClear: false };
  if (!run.visitedTowns.includes(townId)) {
    run.visitedTowns.push(townId);
  }
  run.currentTownId = townId;
  run.roadBuffDmg = 0;
  run.roadBuffPoise = 0;
  run.aleBuffActive = false;

  let firstClear = false;
  let goldAwarded = 0;
  if (town.bossId && !run.defeatedBosses.includes(town.bossId)) {
    run.defeatedBosses.push(town.bossId);
    run.stats.bossesSlain += 1;
    firstClear = true;
    const hs = getHorseStats(run);
    const travelGoldMult = run.travelMod?.goldMult ?? 1.0;
    goldAwarded = Math.round(baseRewardGold * (1 + hs.goldBonusPct) * travelGoldMult);
    run.gold += goldAwarded;
    run.stats.goldEarned += goldAwarded;
  }

  run.travelMod = null;
  const ps = getPlayerStats(run);
  run.hp = ps.maxHp;
  run.flasks = ps.maxFlasks;
  run.staminaFlasks = ps.maxStaminaFlasks;
  return { goldAwarded, firstClear };
}

export function applyRoadTravelRecovery(run) {
  const ps = getPlayerStats(run);
  const hs = getHorseStats(run);
  run.hp = Math.min(ps.maxHp, Math.round(run.hp + ps.maxHp * hs.roadHealPct));
  run.flasks = Math.min(ps.maxFlasks, run.flasks + hs.extraRoadFlask);
}

export function getProvisionCost(run, provId) {
  const def = PROVISIONS.find((p) => p.id === provId);
  if (!def) return null;
  const lvl = run.provisions[provId] || 0;
  if (lvl >= def.maxLevel) return null;
  return def.baseCost + lvl * def.stepCost;
}

export function getTackCost(run, tackId) {
  const def = TACK_UPGRADES.find((t) => t.id === tackId);
  if (!def) return null;
  const lvl = run.tack[tackId] || 0;
  if (lvl >= def.maxLevel) return null;
  return def.baseCost + lvl * def.stepCost;
}

export function buyWeaponUpgrade(run) {
  const nextTier = run.weaponTier + 1;
  if (nextTier >= WEAPONS.length) return { ok: false, reason: 'Best blade already forged.' };
  const next = WEAPONS[nextTier];
  if (run.gold < next.cost) return { ok: false, reason: `Need ${next.cost} groats.` };
  run.gold -= next.cost;
  run.weaponTier = nextTier;
  return { ok: true, item: next };
}

export function buyArmourUpgrade(run) {
  const nextTier = run.armourTier + 1;
  if (nextTier >= ARMOURS.length) return { ok: false, reason: 'Finest armour already worn.' };
  const prevMax = getPlayerStats(run).maxHp;
  const next = ARMOURS[nextTier];
  if (run.gold < next.cost) return { ok: false, reason: `Need ${next.cost} groats.` };
  run.gold -= next.cost;
  run.armourTier = nextTier;
  const newMax = getPlayerStats(run).maxHp;
  run.hp = Math.min(newMax, run.hp + (newMax - prevMax));
  return { ok: true, item: next };
}

export function buyProvision(run, provId) {
  const def = PROVISIONS.find((p) => p.id === provId);
  if (!def) return { ok: false, reason: 'Unknown provision.' };
  const cost = getProvisionCost(run, provId);
  if (cost === null) return { ok: false, reason: 'Max level reached.' };
  if (run.gold < cost) return { ok: false, reason: `Need ${cost} groats.` };
  run.gold -= cost;
  run.provisions[provId] = (run.provisions[provId] || 0) + 1;
  if (provId === 'extra_flask') {
    const ps = getPlayerStats(run);
    run.flasks = Math.min(ps.maxFlasks, run.flasks + 1);
  } else if (provId === 'extra_tonic') {
    const ps = getPlayerStats(run);
    run.staminaFlasks = Math.min(ps.maxStaminaFlasks, run.staminaFlasks + 1);
  }
  return { ok: true, item: def, level: run.provisions[provId] };
}

export function buyHorseUpgrade(run) {
  const nextTier = run.horseTier + 1;
  if (nextTier >= HORSES.length) return { ok: false, reason: 'Already riding the royal steed.' };
  const next = HORSES[nextTier];
  if (run.gold < next.cost) return { ok: false, reason: `Need ${next.cost} groats.` };
  run.gold -= next.cost;
  run.horseTier = nextTier;
  return { ok: true, item: next };
}

export function buyTackUpgrade(run, tackId) {
  const def = TACK_UPGRADES.find((t) => t.id === tackId);
  if (!def) return { ok: false, reason: 'Unknown tack upgrade.' };
  const cost = getTackCost(run, tackId);
  if (cost === null) return { ok: false, reason: 'Max level reached.' };
  if (run.gold < cost) return { ok: false, reason: `Need ${cost} groats.` };
  run.gold -= cost;
  run.tack[tackId] = (run.tack[tackId] || 0) + 1;
  return { ok: true, item: def, level: run.tack[tackId] };
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getTavernMercenaries(run, townId) {
  if (run.tavernStock[townId]) return run.tavernStock[townId];
  const classKeys = Object.keys(COMPANION_CLASSES);
  let seed = hashSeed(`${townId}_${run.defeatedBosses.length}_${run.party.length}`);
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const shuffled = [...classKeys].sort(() => nextRand() - 0.5).slice(0, 3);
  const stock = shuffled.map((clsKey, idx) => {
    const names = COMPANION_NAMES[clsKey];
    const name = names[Math.floor(nextRand() * names.length)];
    const def = COMPANION_CLASSES[clsKey];
    return {
      offerId: `${townId}_${clsKey}_${idx}`,
      classId: clsKey,
      name,
      cost: def.cost,
      hired: false
    };
  });
  run.tavernStock[townId] = stock;
  return stock;
}

export function recruitCompanion(run, townId, offerId) {
  if (run.party.length >= MAX_PARTY_SIZE) {
    return { ok: false, reason: `Party is full (${MAX_PARTY_SIZE}/${MAX_PARTY_SIZE}).` };
  }
  const stock = getTavernMercenaries(run, townId);
  const offer = stock.find((o) => o.offerId === offerId);
  if (!offer) return { ok: false, reason: 'Mercenary not found.' };
  if (offer.hired) return { ok: false, reason: 'Already recruited.' };
  if (run.gold < offer.cost) return { ok: false, reason: `Need ${offer.cost} groats.` };
  run.gold -= offer.cost;
  offer.hired = true;
  const companion = {
    id: `c_${run.nextCompanionId++}`,
    classId: offer.classId,
    name: offer.name,
    level: 1
  };
  run.party.push(companion);
  return { ok: true, companion };
}

export function upgradeCompanion(run, companionId) {
  const comp = run.party.find((c) => c.id === companionId);
  if (!comp) return { ok: false, reason: 'Companion not found.' };
  if (comp.level >= 3) return { ok: false, reason: 'Already max level (Lv 3).' };
  const def = COMPANION_CLASSES[comp.classId];
  const cost = def.upgradeCosts[comp.level];
  if (run.gold < cost) return { ok: false, reason: `Need ${cost} groats.` };
  run.gold -= cost;
  comp.level += 1;
  return { ok: true, companion: comp };
}

export function dismissCompanion(run, companionId) {
  const idx = run.party.findIndex((c) => c.id === companionId);
  if (idx === -1) return { ok: false, reason: 'Companion not found.' };
  run.party.splice(idx, 1);
  return { ok: true };
}

/* -------------------- PEDDLER RELICS & ALE -------------------- */
export function getPeddlerStock(run, townId) {
  if (!run.peddlerStock[townId]) {
    const candidates = RELIC_LIST.filter((r) => !hasRelic(run, r.id));
    let seed = hashSeed(`peddler_${townId}`);
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const picked = [...candidates].sort(() => nextRand() - 0.5).slice(0, 3);
    run.peddlerStock[townId] = picked.map((r) => ({
      relicId: r.id,
      cost: r.cost,
      sold: false
    }));
  }
  return run.peddlerStock[townId].map((entry) => ({
    ...entry,
    sold: entry.sold || hasRelic(run, entry.relicId),
    relic: RELICS[entry.relicId]
  }));
}

export function buyPeddlerRelic(run, townId, relicId) {
  const stock = getPeddlerStock(run, townId);
  const entry = stock.find((s) => s.relicId === relicId);
  if (!entry) return { ok: false, reason: 'Relic not stocked here.' };
  if (entry.sold || hasRelic(run, relicId)) return { ok: false, reason: 'Already owned.' };
  if (run.gold < entry.cost) return { ok: false, reason: `Need ${entry.cost} groats.` };
  run.gold -= entry.cost;
  const raw = run.peddlerStock[townId].find((s) => s.relicId === relicId);
  if (raw) raw.sold = true;
  grantRelic(run, relicId);
  return { ok: true, relic: RELICS[relicId] };
}

export function buyTavernAle(run, townId) {
  const ALE_COST = 25;
  if (run.aleBuffActive && run.aleBuffTowns.includes(townId)) {
    return { ok: false, reason: 'Your tankard is already brimming!' };
  }
  if (run.gold < ALE_COST) return { ok: false, reason: `Need ${ALE_COST} groats.` };
  run.gold -= ALE_COST;
  run.aleBuffActive = true;
  if (!run.aleBuffTowns.includes(townId)) run.aleBuffTowns.push(townId);
  const ps = getPlayerStats(run);
  run.hp = ps.maxHp;
  run.flasks = ps.maxFlasks;
  run.staminaFlasks = ps.maxStaminaFlasks;
  return { ok: true };
}

/* -------------------- TRAVEL MODES -------------------- */
export function canUseTravelMode(run, modeId) {
  const mode = TRAVEL_MODE_MAP[modeId];
  if (!mode) return { ok: false, reason: 'Unknown travel mode.' };
  if (mode.requiresParty && run.party.length === 0) {
    return { ok: false, reason: 'Hire at least 1 companion first.' };
  }
  if (run.gold < mode.cost) {
    return { ok: false, reason: `Need ${mode.cost} groats.` };
  }
  return { ok: true, mode };
}

export function applyTravelModeDepart(run, modeId) {
  const check = canUseTravelMode(run, modeId);
  if (!check.ok) return check;
  const mode = check.mode;
  run.gold -= mode.cost;

  if (modeId === 'stagecoach') {
    run.travelMod = {
      modeId,
      label: 'Well-Rested (Coach)',
      bonusHp: 15,
      bonusDmg: 0,
      bonusPoise: 0,
      bonusStamRegen: 0.12,
      partyBonus: 1.0,
      soloLockout: false,
      goldMult: 0.85
    };
    const ps = getPlayerStats(run);
    run.hp = ps.maxHp;
    run.flasks = Math.min(ps.maxFlasks, run.flasks + 1);
    run.staminaFlasks = Math.min(ps.maxStaminaFlasks, run.staminaFlasks + 1);
  } else if (modeId === 'party_march') {
    run.travelMod = {
      modeId,
      label: 'Company Rallied',
      bonusHp: 0,
      bonusDmg: 0,
      bonusPoise: 0,
      bonusStamRegen: 0,
      partyBonus: 1.2,
      soloLockout: false,
      goldMult: 0.9
    };
    applyRoadTravelRecovery(run);
  } else if (modeId === 'solo_scout') {
    run.travelMod = {
      modeId,
      label: 'Scout’s Edge (Solo)',
      bonusHp: 0,
      bonusDmg: 0.15,
      bonusPoise: 0.2,
      bonusStamRegen: 0.08,
      partyBonus: 1.0,
      soloLockout: true,
      goldMult: 1.25
    };
  } else {
    // Horseback (default)
    run.travelMod = {
      modeId: 'horse',
      label: 'Horseback',
      bonusHp: 0,
      bonusDmg: 0,
      bonusPoise: 0,
      bonusStamRegen: 0,
      partyBonus: 1.0,
      soloLockout: false,
      goldMult: 1.0
    };
    applyRoadTravelRecovery(run);
  }
  return { ok: true, mode };
}

/* -------------------- STRANGER QUESTLINES -------------------- */
export function getQuestEntry(run, questId) {
  return run.quests.find((q) => q.id === questId) || null;
}

export function getTownQuestOffer(run, townId) {
  // Priority 1: any active quest ready to claim
  for (const entry of run.quests) {
    if (entry.status !== 'active') continue;
    const def = getQuestById(entry.id);
    if (def && def.isComplete(run)) {
      return { kind: 'turn_in', quest: def };
    }
  }
  // Priority 2: unaccepted quest anchored to this town
  for (const q of QUESTS) {
    if (getQuestEntry(run, q.id)) continue;
    if (q.giverTowns.includes(townId)) {
      return { kind: 'offer', quest: q };
    }
  }
  // Priority 3: any remaining unaccepted quest whose boss isn't already skipped
  for (const q of QUESTS) {
    if (getQuestEntry(run, q.id)) continue;
    return { kind: 'offer', quest: q };
  }
  // Priority 4: remind player about an active quest
  const active = run.quests.find((q) => q.status === 'active');
  if (active) {
    return { kind: 'in_progress', quest: getQuestById(active.id) };
  }
  return { kind: 'none', quest: null };
}

export function acceptQuest(run, questId) {
  const def = getQuestById(questId);
  if (!def) return { ok: false, reason: 'Unknown quest.' };
  if (getQuestEntry(run, questId)) return { ok: false, reason: 'Quest already taken.' };
  run.quests.push({ id: questId, status: 'active' });
  return { ok: true, quest: def };
}

export function claimQuestReward(run, questId) {
  const def = getQuestById(questId);
  if (!def) return { ok: false, reason: 'Unknown quest.' };
  const entry = getQuestEntry(run, questId);
  if (!entry) return { ok: false, reason: 'Quest not accepted.' };
  if (entry.status === 'claimed') return { ok: false, reason: 'Reward already claimed.' };
  if (!def.isComplete(run)) return { ok: false, reason: 'Objective not yet complete.' };

  entry.status = 'claimed';
  run.gold += def.rewardGold;
  run.stats.goldEarned += def.rewardGold;
  const relicGranted = def.rewardRelicId ? grantRelic(run, def.rewardRelicId) : false;
  return {
    ok: true,
    quest: def,
    gold: def.rewardGold,
    relic: def.rewardRelicId ? RELICS[def.rewardRelicId] : null,
    relicGranted
  };
}

export function getTownCount() {
  return TOWNS.length;
}

/* -------------------- LOOT ORBS & BONFIRE -------------------- */
export function collectLootOrb(run, orbId, reward = {}) {
  if (!Array.isArray(run.collectedLoot)) run.collectedLoot = [];
  if (run.collectedLoot.includes(orbId)) {
    return { ok: false, reason: 'Already looted.' };
  }
  run.collectedLoot.push(orbId);
  const ps = getPlayerStats(run);
  const parts = [];
  if (reward.gold) {
    run.gold += reward.gold;
    run.stats.goldEarned += reward.gold;
    parts.push(`+${reward.gold}g`);
  }
  if (reward.flasks) {
    run.flasks = Math.min(ps.maxFlasks, run.flasks + reward.flasks);
    parts.push(`+${reward.flasks} Mead`);
  }
  if (reward.tonics) {
    run.staminaFlasks = Math.min(ps.maxStaminaFlasks, (run.staminaFlasks || 0) + reward.tonics);
    parts.push(`+${reward.tonics} Tonic`);
  }
  if (reward.relicId && grantRelic(run, reward.relicId)) {
    parts.push(`Relic: ${RELICS[reward.relicId].name}`);
  }
  if (reward.roadBuffDmg) {
    run.roadBuffDmg += reward.roadBuffDmg;
    parts.push(`+${Math.round(reward.roadBuffDmg * 100)}% Dmg`);
  }
  return { ok: true, summary: parts.join(' • ') || 'Found tattered scraps.' };
}

export function restAtBonfire(run) {
  const ps = getPlayerStats(run);
  run.hp = ps.maxHp;
  run.flasks = ps.maxFlasks;
  run.staminaFlasks = ps.maxStaminaFlasks;
  return { ok: true, hp: run.hp, flasks: run.flasks, tonics: run.staminaFlasks };
}

/* -------------------- BONFIRE LEVELING & BOSS SCALING -------------------- */
export function getLevelUpCost(run) {
  const a = run.attributes || { health: 0, stamina: 0, strength: 0 };
  const lvl = (a.health || 0) + (a.stamina || 0) + (a.strength || 0);
  return 45 + lvl * 20;
}

export function buyStatLevel(run, statKey) {
  if (!['health', 'stamina', 'strength'].includes(statKey)) {
    return { ok: false, reason: 'Unknown attribute.' };
  }
  const cost = getLevelUpCost(run);
  if (run.gold < cost) return { ok: false, reason: `Need ${cost} groats.` };
  if (!run.attributes) run.attributes = { health: 0, stamina: 0, strength: 0 };
  run.gold -= cost;
  run.attributes[statKey] = (run.attributes[statKey] || 0) + 1;
  if (statKey === 'health') {
    const ps = getPlayerStats(run);
    run.hp = Math.min(ps.maxHp, run.hp + 18);
  }
  return { ok: true, statKey, level: run.attributes[statKey], cost };
}

export function kindleBonfire(run, townId) {
  const COST = 40;
  if (!Array.isArray(run.kindledTowns)) run.kindledTowns = [];
  if (run.kindledTowns.includes(townId)) {
    return { ok: false, reason: 'This bonfire is already kindled.' };
  }
  if (run.gold < COST) return { ok: false, reason: `Need ${COST} groats.` };
  run.gold -= COST;
  run.kindledTowns.push(townId);
  const ps = getPlayerStats(run);
  run.hp = ps.maxHp;
  run.flasks = ps.maxFlasks;
  run.staminaFlasks = ps.maxStaminaFlasks;
  return { ok: true, flasks: run.flasks };
}

export function getScaledBossStats(bossDef, run) {
  const slain = run.defeatedBosses?.length || 0;
  return {
    maxHp: Math.round(bossDef.maxHp * (1 + slain * 0.16)),
    maxPoise: Math.round(bossDef.maxPoise * (1 + slain * 0.12)),
    dmgMult: 1 + slain * 0.07
  };
}
