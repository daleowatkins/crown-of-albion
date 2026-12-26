export const WEAPONS = [
  { tier: 0, name: 'Iron Arming Sword', cost: 0, damage: 20, poise: 14, reach: 2.05, bladeColor: '#b7c2cc', hiltColor: '#7a5230' },
  { tier: 1, name: 'Steel Broadsword', cost: 75, damage: 28, poise: 20, reach: 2.25, bladeColor: '#d8e3ec', hiltColor: '#9c6e2f' },
  { tier: 2, name: 'Knight’s Claymore', cost: 145, damage: 37, poise: 27, reach: 2.5, bladeColor: '#edf3f7', hiltColor: '#c9982c' },
  { tier: 3, name: 'Blessed Flamberge', cost: 225, damage: 47, poise: 34, reach: 2.7, bladeColor: '#9be7ff', hiltColor: '#e5b842' },
  { tier: 4, name: 'Albion Relic Blade', cost: 330, damage: 60, poise: 44, reach: 2.9, bladeColor: '#ffe078', hiltColor: '#f5f2e6' }
];

export const ARMOURS = [
  { tier: 0, name: 'Linen Tunic', cost: 0, maxHp: 110, defense: 0, primary: '#5e768f', trim: '#c7b287', helm: '#8d959e' },
  { tier: 1, name: 'Padded Gambeson', cost: 70, maxHp: 138, defense: 2, primary: '#8f4337', trim: '#d9bc7a', helm: '#a6aeb8' },
  { tier: 2, name: 'Mail Hauberk', cost: 140, maxHp: 170, defense: 4, primary: '#6c7a8a', trim: '#e0be59', helm: '#c4cdd6' },
  { tier: 3, name: 'Half-Plate Harness', cost: 215, maxHp: 206, defense: 6, primary: '#95a5b8', trim: '#f0be4a', helm: '#e2ebf2' },
  { tier: 4, name: 'Royal Plate of Kent', cost: 315, maxHp: 248, defense: 9, primary: '#d9e3eb', trim: '#f8cb46', helm: '#fff0ad' }
];

export const PROVISIONS = [
  {
    id: 'extra_flask',
    name: 'Extra Mead Flask',
    desc: '+1 max healing flask charge (up to 6).',
    baseCost: 55,
    stepCost: 35,
    maxLevel: 3
  },
  {
    id: 'extra_tonic',
    name: 'Extra Stamina Tonic',
    desc: '+1 max stamina-recharge tonic charge (up to 5).',
    baseCost: 50,
    stepCost: 35,
    maxLevel: 3
  },
  {
    id: 'stronger_mead',
    name: 'Spiced Honey Mead',
    desc: '+15% HP restored per flask drink.',
    baseCost: 50,
    stepCost: 30,
    maxLevel: 3
  },
  {
    id: 'whetstone',
    name: 'Sheffield Whetstone',
    desc: '+12% weapon damage & poise stagger.',
    baseCost: 65,
    stepCost: 45,
    maxLevel: 3
  },
  {
    id: 'signet',
    name: 'Pilgrim’s Signet',
    desc: '+25% stamina regeneration speed.',
    baseCost: 55,
    stepCost: 40,
    maxLevel: 3
  }
];

export const HORSES = [
  {
    tier: 0,
    name: 'Pack Mule',
    cost: 0,
    chargeDamage: 26,
    chargePoise: 24,
    chargeCooldown: 13.5,
    chargeShield: 10,
    travelSpeed: 105,
    roadHealPct: 0.15,
    coat: '#8b735f',
    mane: '#3c2e24',
    barding: null
  },
  {
    tier: 1,
    name: 'Moorland Pony',
    cost: 70,
    chargeDamage: 38,
    chargePoise: 34,
    chargeCooldown: 12.0,
    chargeShield: 16,
    travelSpeed: 132,
    roadHealPct: 0.22,
    coat: '#9e6238',
    mane: '#2b1b12',
    barding: '#4f6e49'
  },
  {
    tier: 2,
    name: 'Shire Courser',
    cost: 140,
    chargeDamage: 52,
    chargePoise: 46,
    chargeCooldown: 10.5,
    chargeShield: 24,
    travelSpeed: 162,
    roadHealPct: 0.3,
    coat: '#423632',
    mane: '#171211',
    barding: '#8f302c'
  },
  {
    tier: 3,
    name: 'Ironclad Destrier',
    cost: 220,
    chargeDamage: 68,
    chargePoise: 60,
    chargeCooldown: 9.0,
    chargeShield: 34,
    travelSpeed: 192,
    roadHealPct: 0.4,
    coat: '#d4d0c7',
    mane: '#69645d',
    barding: '#39557a'
  },
  {
    tier: 4,
    name: 'Royal Barded Charger',
    cost: 320,
    chargeDamage: 84,
    chargePoise: 76,
    chargeCooldown: 7.5,
    chargeShield: 46,
    travelSpeed: 225,
    roadHealPct: 0.55,
    coat: '#f5f2e9',
    mane: '#c79f40',
    barding: '#c42e35'
  }
];

export const TACK_UPGRADES = [
  {
    id: 'spurs',
    name: 'Knight’s Spurs',
    desc: '-2.0s Warhorse Charge cooldown per rank.',
    baseCost: 60,
    stepCost: 50,
    maxLevel: 2
  },
  {
    id: 'barding',
    name: 'Caparison Barding',
    desc: '+25 temporary shield during charge per rank.',
    baseCost: 55,
    stepCost: 45,
    maxLevel: 2
  },
  {
    id: 'saddlebags',
    name: 'Leather Saddlebags',
    desc: '+20% groats from bosses & +1 flask refill on travel.',
    baseCost: 65,
    stepCost: 55,
    maxLevel: 2
  }
];

export const COMPANION_CLASSES = {
  longbowman: {
    id: 'longbowman',
    label: 'Longbowman',
    role: 'Ranged DPS',
    cost: 70,
    upgradeCosts: [0, 85, 130],
    maxHp: [62, 85, 112],
    damage: [11, 16, 23],
    poise: [5, 7, 10],
    cooldown: [1.55, 1.4, 1.25],
    preferredRange: 4.9,
    desc: 'Fires steady yew arrows from range; multi-shot at Lv 2/3.'
  },
  shieldbearer: {
    id: 'shieldbearer',
    label: 'Shieldbearer',
    role: 'Frontline Tank',
    cost: 75,
    upgradeCosts: [0, 90, 140],
    maxHp: [120, 168, 224],
    damage: [8, 12, 17],
    poise: [12, 18, 26],
    cooldown: [1.8, 1.6, 1.45],
    preferredRange: 1.65,
    desc: 'Draws boss attention and delivers heavy shield-bashes.'
  },
  friar: {
    id: 'friar',
    label: 'Friar',
    role: 'Healer / Support',
    cost: 80,
    upgradeCosts: [0, 95, 145],
    maxHp: [74, 98, 126],
    damage: [6, 9, 13],
    poise: [4, 6, 8],
    cooldown: [6.8, 5.8, 4.9],
    preferredRange: 4.1,
    desc: 'Drops glowing healing circles on the ground for you & the party.'
  },
  billman: {
    id: 'billman',
    label: 'Billman',
    role: 'Poise Breaker',
    cost: 80,
    upgradeCosts: [0, 95, 145],
    maxHp: [86, 118, 156],
    damage: [13, 19, 27],
    poise: [15, 22, 31],
    cooldown: [1.7, 1.5, 1.35],
    preferredRange: 2.35,
    desc: 'Sweeps with a hooked polearm that rapidly staggers bosses.'
  }
};

export const COMPANION_NAMES = {
  longbowman: ['Wat of Kent', 'Robin of Lee', 'Edith Archer', 'Giles Fletcher', 'Alric Yew'],
  shieldbearer: ['Hrolf Ironarm', 'Aldous Ward', 'Maud Shield', 'Osric Oak', 'Godric Wall'],
  friar: ['Brother Anselm', 'Sister Beatrice', 'Friar Tuck', 'Brother Bede', 'Brother Hugh'],
  billman: ['Simon Hook', 'Gareth Pike', 'Emma Halberd', 'Walter Red', 'Bram Bill']
};

export const ROADSIDE_EVENTS = [
  {
    id: 'pilgrim_shrine',
    title: 'Wayside Pilgrim Shrine',
    text: 'A moss-covered stone cross stands beside the track, candles flickering inside its niche.',
    choices: [
      { label: 'Kneel & pray', desc: 'Restore 45% HP and refill 1 Mead Flask.', effect: { healPct: 0.45, refillFlasks: 1 } },
      { label: 'Take the alms dish', desc: 'Gain 45 groats, lose 15 HP from guilt.', effect: { gold: 45, hpDelta: -15 } }
    ]
  },
  {
    id: 'traveling_tinker',
    title: 'Travelling Tinker',
    text: 'A cheery peddler wheels a cart of iron rivets, oils, and warm ale beneath the hedgerow.',
    choices: [
      { label: 'Buy sharpening oil (-30g)', desc: '+15% damage boost until next tavern.', effect: { gold: -30, roadBuffDmg: 0.15 }, requiresGold: 30 },
      { label: 'Share a song', desc: 'Gain 20 groats & restore 15% HP.', effect: { gold: 20, healPct: 0.15 } }
    ]
  },
  {
    id: 'toll_bridge',
    title: 'Knave’s Toll Bridge',
    text: 'Two ragged pikemen bar the timber bridge, demanding silver for safe passage.',
    choices: [
      { label: 'Pay the toll (-25g)', desc: 'Pass unharmed and keep your flasks full.', effect: { gold: -25, refillFlasks: 1 }, requiresGold: 25 },
      { label: 'Charge straight through', desc: 'Save your coin and loot 30g, take 18 damage.', effect: { gold: 30, hpDelta: -18 } }
    ]
  },
  {
    id: 'abandoned_cart',
    title: 'Overturned Merchant Cart',
    text: 'A spice wagon lies tipped in the ditch; casks of mead and stamped silver roll through the mud.',
    choices: [
      { label: 'Salvage the silver', desc: 'Gain 55 groats.', effect: { gold: 55 } },
      { label: 'Gather the mead', desc: 'Refill all flasks & heal 30% HP.', effect: { refillFlasks: 6, healPct: 0.3 } }
    ]
  },
  {
    id: 'hedge_witch',
    title: 'The Hedge Witch’s Kettle',
    text: 'An old woman offers you a steaming oak cup smelling of rosemary and woodsmoke.',
    choices: [
      { label: 'Drink the brew', desc: 'Restore 60% HP & gain +10 max HP this run.', effect: { healPct: 0.6, maxHpBonus: 10 } },
      { label: 'Trade her a penny (-20g)', desc: 'Gain +20% poise damage on your next boss.', effect: { gold: -20, roadBuffPoise: 0.2 }, requiresGold: 20 }
    ]
  },
  {
    id: 'noble_herald',
    title: 'Royal Herald on the Road',
    text: 'A herald bearing the banner of Kent hails your quest and offers a purse of royal silver.',
    choices: [
      { label: 'Accept the purse', desc: 'Gain 60 groats.', effect: { gold: 60 } },
      { label: 'Accept a blessing', desc: 'Full HP restore & refill 2 flasks.', effect: { healPct: 1, refillFlasks: 2 } }
    ]
  }
];

export const META_UPGRADES = [
  { id: 'hp', name: 'Kentish Vigour', desc: '+15 Starting Max HP per rank.', cost: 2, maxRank: 4 },
  { id: 'gold', name: 'Pilgrim’s Purse', desc: '+25 Starting Groats per rank.', cost: 2, maxRank: 4 },
  { id: 'flask', name: 'Cellar Reserve', desc: '+1 Starting Mead Flask per rank.', cost: 3, maxRank: 2 },
  { id: 'poise', name: 'Iron Resolve', desc: '+10% Poise Damage per rank.', cost: 3, maxRank: 3 }
];

export const MAX_PARTY_SIZE = 3;
