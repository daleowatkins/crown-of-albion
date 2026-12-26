export const RELICS = {
  bell_ward: {
    id: 'bell_ward',
    name: 'Sanctus Bell Ward',
    cost: 105,
    color: '#9ec5ff',
    desc: '-20% damage taken from boss slams, shockwave rings, and hazard pools.'
  },
  antler_spur: {
    id: 'antler_spur',
    name: 'Antler Spur',
    cost: 115,
    color: '#a8f078',
    desc: 'Perfect Dodge unleashes a shockwave dealing 24 dmg & 18 poise to the boss.'
  },
  company_oath: {
    id: 'company_oath',
    name: 'Oath of the Wye',
    cost: 110,
    color: '#f5cb5c',
    desc: '+25% damage and max HP for all Fighting Party companions.'
  },
  masons_hammer: {
    id: 'masons_hammer',
    name: 'Mason’s Chisel',
    cost: 120,
    color: '#d9d0be',
    desc: '+30% player poise damage and +0.8s longer boss stagger duration.'
  },
  lambton_mail: {
    id: 'lambton_mail',
    name: 'Lambton Spiked Mail',
    cost: 125,
    color: '#e87872',
    desc: 'Thorns: taking a hit or blocking with charge shield reflects 22 dmg & 15 poise.'
  },
  ember_hooves: {
    id: 'ember_hooves',
    name: 'Ember Horseshoe',
    cost: 100,
    color: '#ff9645',
    desc: 'Warhorse Charge leaves burning embers dealing 30 dmg over 2s.'
  },
  witch_flint: {
    id: 'witch_flint',
    name: 'Witch’s Flint',
    cost: 95,
    color: '#e04f4f',
    desc: 'Sword hits inflict Bleed dealing 12 dmg over 3s.'
  },
  glastonbury_chalice: {
    id: 'glastonbury_chalice',
    name: 'Tor Well Chalice',
    cost: 115,
    color: '#76e0c2',
    desc: 'Staggering a boss restores 22 HP and 35 stamina.'
  },
  pilgrim_cloak: {
    id: 'pilgrim_cloak',
    name: 'Pilgrim’s Wind Cloak',
    cost: 90,
    color: '#88c9f2',
    desc: '+18% dodge distance and -4 dodge stamina cost.'
  },
  royal_signet: {
    id: 'royal_signet',
    name: 'Alderman’s Signet',
    cost: 135,
    color: '#f8d46c',
    desc: '+25% groats from defeated bosses and +15 Max HP.'
  },
  ash_censer: {
    id: 'ash_censer',
    name: 'Censer of Ruined Ash',
    cost: 130,
    color: '#d99e6c',
    desc: '+18% player poise damage and +8% raw weapon damage.'
  },
  executioner_ring: {
    id: 'executioner_ring',
    name: 'Tyburn Iron Ring',
    cost: 125,
    color: '#b8b0a8',
    desc: '+22% critical damage against staggered foes.'
  },
  blood_chalice: {
    id: 'blood_chalice',
    name: 'Crimson Reliquary',
    cost: 140,
    color: '#d43f47',
    desc: 'Heavy strikes against bleeding or staggered foes heal 6 HP.'
  }
};

export const RELIC_LIST = Object.values(RELICS);

export function getRelicById(id) {
  return RELICS[id] || null;
}

export const QUESTS = [
  {
    id: 'scorched_cross',
    title: 'The Scorched Nave',
    giverName: 'Sister Agnes',
    giverTowns: ['canterbury', 'bungay'],
    targetTowns: ['bungay'],
    summary: 'Silence Black Shuck beneath the storm-torn tower of Bungay.',
    objectiveText: 'Defeat Black Shuck in Bungay.',
    introDialogue: 'That devil-hound tore the oak doors of St Mary’s off their hinges in the tempest. Bring me peace from Bungay, and my blessed bell ward is yours.',
    completeDialogue: 'The bells of Suffolk ring clear again. Take this Sanctus Bell Ward—it dulls the roar and shock of great beasts.',
    rewardGold: 130,
    rewardRelicId: 'bell_ward',
    isComplete: (run) => run.defeatedBosses.includes('black_shuck')
  },
  {
    id: 'stags_debt',
    title: 'Horn of the Hollow Oak',
    giverName: 'Old Cerdic',
    giverTowns: ['glastonbury', 'windsor'],
    targetTowns: ['windsor'],
    summary: 'Master the dodge or break Herne the Hunter beneath Windsor’s castle walls.',
    objectiveText: 'Land 3 Perfect Dodges OR defeat Herne the Hunter.',
    introDialogue: 'When Herne lifts his horns and pauses, fools leap too early and catch his antler rush. Show me steady nerves—three clean dodges, or Herne’s head.',
    completeDialogue: 'Steel nerves like a stag in winter! Strap this Antler Spur to your heel and make every clean dodge strike back.',
    rewardGold: 150,
    rewardRelicId: 'antler_spur',
    isComplete: (run) => (run.stats?.perfectDodges || 0) >= 3 || run.defeatedBosses.includes('herne_hunter')
  },
  {
    id: 'wye_iron',
    title: 'Oath of the River Wye',
    giverName: 'Margery’s Kin',
    giverTowns: ['hereford', 'glastonbury'],
    targetTowns: ['hereford'],
    summary: 'Slay the Mordiford Wyvern while marching with at least one companion.',
    objectiveText: 'Defeat Mordiford Wyvern with 1+ companion hired.',
    introDialogue: 'No lone blade held the Wye bridge for long. Gather good company at the hearth, strike down that green wyvern, and I shall forge an Oath for your band.',
    completeDialogue: 'Aye, true fellowship broke the beast! Bear this Oath of the Wye—every comrade beside you fights with fresh heart.',
    rewardGold: 175,
    rewardRelicId: 'company_oath',
    isComplete: (run) => run.defeatedBosses.includes('mordiford_wyvern') && run.party.length >= 1
  },
  {
    id: 'angels_chisel',
    title: 'The Angel’s Debt',
    giverName: 'Master Mason Godwin',
    giverTowns: ['lincoln', 'york'],
    targetTowns: ['lincoln', 'york'],
    summary: 'Shatter the posture of England’s haunted legends.',
    objectiveText: 'Trigger 2+ boss staggers AND slay Lincoln Imp or Ninth Centurion.',
    introDialogue: 'Stone imps and iron Romans laugh at timid cuts. Crack their stance twice over, cast one of them down, and take the chisel that carved Lincoln’s spire.',
    completeDialogue: 'You broke their guard like soft chalk! Take my Mason’s Chisel—every heavy blow will ring twice as deep.',
    rewardGold: 220,
    rewardRelicId: 'masons_hammer',
    isComplete: (run) =>
      (run.stats?.totalStaggers || 0) >= 2 &&
      (run.defeatedBosses.includes('lincoln_imp') || run.defeatedBosses.includes('ninth_centurion'))
  },
  {
    id: 'spiked_mail',
    title: 'Seven Coils of Steel',
    giverName: 'Lambton’s Squire',
    giverTowns: ['york', 'durham'],
    targetTowns: ['durham'],
    summary: 'Don strong armour and put down the Lambton Worm of the River Wear.',
    objectiveText: 'Wear Armour Tier 2+ AND defeat The Lambton Worm.',
    introDialogue: 'Sir John could never slay that coiling wyrm without mail honed to bite back. Forge sturdy harness—Mail Hauberk or better—then end the beast of Durham.',
    completeDialogue: 'The Wear runs quiet at last! Rivet this Lambton Spiked Mail over your coat; let every strike they land cost them blood.',
    rewardGold: 250,
    rewardRelicId: 'lambton_mail',
    isComplete: (run) => run.armourTier >= 2 && run.defeatedBosses.includes('lambton_worm')
  },
  {
    id: 'ashes_of_abbey',
    title: 'Ashes of the Ruined Choir',
    giverName: 'Brother Wulfric',
    giverTowns: ['canterbury', 'glastonbury'],
    targetTowns: ['glastonbury'],
    summary: 'Recover the abbey’s tarnished censer by casting down Gwyn ap Nudd.',
    objectiveText: 'Defeat Gwyn ap Nudd beneath Glastonbury Tor.',
    introDialogue: 'The abbey burned three winters past, yet its bell still tolls through the mist. Break the pale lord upon the Tor and claim his ash-stained censer.',
    completeDialogue: 'The mist parts at last. Take this Censer of Ruined Ash—let every blow ring heavy with sorrow.',
    rewardGold: 145,
    rewardRelicId: 'ash_censer',
    isComplete: (run) => run.defeatedBosses.includes('gwyn_ap_nudd')
  },
  {
    id: 'hangmans_ledger',
    title: 'The Hangman’s Ring',
    giverName: 'Gravedigger Silas',
    giverTowns: ['windsor', 'hereford', 'london'],
    targetTowns: ['windsor'],
    summary: 'Gather 2+ boss trophies to prove your mercy is dead.',
    objectiveText: 'Claim 2+ regional boss trophies.',
    introDialogue: 'Half of England swings from oak gibbets now. Slay two of these cursed lords and I’ll dig up the iron ring they wore at Tyburn.',
    completeDialogue: 'Cold steel suits you better than prayer. Slip this on—it bites deepest when a foe kneels broken.',
    rewardGold: 165,
    rewardRelicId: 'executioner_ring',
    isComplete: (run) => run.defeatedBosses.length >= 2
  },
  {
    id: 'blood_of_ninth',
    title: 'Vigil of the Buried Ninth',
    giverName: 'Blind Matron Agnes',
    giverTowns: ['lincoln', 'york'],
    targetTowns: ['york'],
    summary: 'Silence the spectral Roman Centurion marching beneath York.',
    objectiveText: 'Defeat Centurion of the Ninth in York.',
    introDialogue: 'Their iron boots wake the dead beneath the Shambles every midnight. Spill the ghost’s blood so the cellar stones may sleep.',
    completeDialogue: 'Quiet at last… Take this Crimson Reliquary. It drinks deep from every wounded beast you shatter.',
    rewardGold: 230,
    rewardRelicId: 'blood_chalice',
    isComplete: (run) => run.defeatedBosses.includes('ninth_centurion')
  }
];

export const QUEST_MAP = Object.fromEntries(QUESTS.map((q) => [q.id, q]));

export function getQuestById(id) {
  return QUEST_MAP[id] || null;
}

export const STRANGER_RUMOURS = [
  '“Watch for the amber hold. When a beast freezes mid-swing, wait for the bright white flash—panic dodges get caught every time.”',
  '“Take a sip of mead too close to a resting monster and it will rush to punish you. Wait for its recovery pause.”',
  '“A heavy strike right after a white flash builds huge poise damage. Staggered foes take crushing blows.”',
  '“Warhorse Charge now carries a brief windup, so time your mount before the enemy chains into a combo!”',
  '“In the North Sea mists, they say London’s giant keeps a triple shockwave ring ready once his crown cracks.”',
  '“A round of warm tavern ale fills your lungs and sharpens your sword arm for the next battle.”'
];
