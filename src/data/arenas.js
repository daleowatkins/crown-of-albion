const ARENA_SIZE = 14;

export const ARENAS = {
  bungay: {
    id: 'bungay',
    themeName: 'Storm-Shattered Nave of St Mary’s',
    settingType: 'church',
    backdrop: {
      skyTop: '#161b29',
      skyBot: '#323f5c',
      horizonColor: 'rgba(18, 20, 30, 0.45)',
      lightShafts: { color: 'rgba(130, 175, 255, 0.14)', count: 3 },
      lightning: true,
      wisps: false,
      vignetteAlpha: 0.24
    },
    floorDecal: 'scorch_marks',
    wallStyle: 'stone',
    floorRule(wx, wy) {
      const inside = wx >= 0 && wy >= 0 && wx < ARENA_SIZE && wy < ARENA_SIZE;
      if (!inside) {
        if (Math.abs(wx - 6.5) < 1.5 && wy >= ARENA_SIZE) return 'cobble_road';
        return 'moor';
      }
      // Central crimson church aisle carpet leading up to the stone altar!
      if ((wx === 6 || wx === 7) && wy >= 1 && wy <= 12) return 'nave_carpet';
      if (wx === 0 || wy === 0 || wx === ARENA_SIZE - 1 || wy === ARENA_SIZE - 1) return 'flagstone';
      return (wx + wy) % 2 === 0 ? 'nave_stone' : 'flagstone';
    },
    props: [
      { wx: 6.8, wy: -1.6, id: 'stained_glass_wall' },
      { wx: 2.2, wy: -1.6, id: 'gothic_arch' },
      { wx: 11.4, wy: -1.6, id: 'gothic_arch' },
      { wx: 6.8, wy: 0.2, id: 'stone_altar' },
      { wx: 4.5, wy: 0.3, id: 'candelabra' },
      { wx: 9.1, wy: 0.3, id: 'candelabra' },
      { wx: 1.5, wy: -0.6, id: 'church_flint' },
      { wx: 13.8, wy: -1.0, id: 'ruined_tower' },
      { wx: -1.7, wy: 1.8, id: 'gravestone' },
      { wx: -1.6, wy: 4.4, id: 'gothic_arch' },
      { wx: -1.9, wy: 7.4, id: 'gravestone' },
      { wx: -1.6, wy: 10.2, id: 'hawthorn_tree' },
      { wx: -1.4, wy: 12.6, id: 'gravestone' },
      { wx: 14.3, wy: 1.8, id: 'gravestone' },
      { wx: 14.4, wy: 5.2, id: 'house_tudor_b' },
      { wx: 14.5, wy: 8.8, id: 'gravestone' },
      { wx: 14.2, wy: 11.6, id: 'oak_tree' },
      // Broken pews & debris framing the outer nave aisles
      { wx: 0.8, wy: 2.6, id: 'broken_pew' },
      { wx: 0.8, wy: 6.0, id: 'broken_pew' },
      { wx: 0.8, wy: 9.4, id: 'rubble_pile' },
      { wx: 13.0, wy: 2.8, id: 'broken_pew' },
      { wx: 13.0, wy: 6.2, id: 'broken_pew' },
      { wx: 13.0, wy: 9.6, id: 'rubble_pile' },
      { wx: 3.1, wy: 0.6, id: 'rubble_pile' },
      { wx: 10.5, wy: 0.6, id: 'rubble_pile' },
      { wx: 1.0, wy: 12.6, id: 'candelabra' },
      { wx: 12.8, wy: 12.6, id: 'candelabra' },
      { wx: 4.0, wy: 13.4, id: 'cracked_bell' }
    ]
  },

  glastonbury: {
    id: 'glastonbury',
    themeName: 'Moonlit Summit of the Tor',
    settingType: 'hilltop',
    backdrop: {
      skyTop: '#1d3247',
      skyBot: '#5c8a96',
      horizonColor: 'rgba(130, 175, 170, 0.25)',
      lightShafts: null,
      lightning: false,
      wisps: true,
      vignetteAlpha: 0.16
    },
    floorDecal: 'celtic_spiral',
    wallStyle: 'none',
    floorRule(wx, wy) {
      const dist = Math.hypot(wx - 6.5, wy - 6.5);
      // Rounded misty hilltop — corners fall away into sky!
      if (dist > 9.4) return null;
      if (dist > 8.1) return 'grass_rich';
      if (dist < 2.9) return 'flagstone';
      if (dist < 5.1) return 'meadow';
      return (wx + wy) % 3 === 0 ? 'meadow' : 'tor_grass';
    },
    props: [
      { wx: 6.6, wy: -1.8, id: 'tor_tower' },
      { wx: 2.2, wy: -1.1, id: 'rune_monolith' },
      { wx: 11.2, wy: -1.1, id: 'rune_monolith' },
      { wx: -0.9, wy: 2.6, id: 'rune_monolith' },
      { wx: 14.0, wy: 2.6, id: 'rune_monolith' },
      { wx: -0.8, wy: 7.0, id: 'rune_monolith' },
      { wx: 14.0, wy: 7.0, id: 'rune_monolith' },
      { wx: 0.2, wy: 11.2, id: 'rune_monolith' },
      { wx: 12.8, wy: 11.2, id: 'rune_monolith' },
      { wx: 4.1, wy: -0.6, id: 'hawthorn_tree' },
      { wx: 9.2, wy: -0.6, id: 'hawthorn_tree' },
      { wx: -1.2, wy: 5.0, id: 'hawthorn_tree' },
      { wx: 14.2, wy: 5.0, id: 'hawthorn_tree' },
      { wx: -0.4, wy: 9.4, id: 'standing_stone' },
      { wx: 13.6, wy: 9.4, id: 'standing_stone' },
      { wx: 2.0, wy: 0.4, id: 'fairy_mushrooms' },
      { wx: 11.4, wy: 0.4, id: 'fairy_mushrooms' },
      { wx: 0.6, wy: 4.0, id: 'fairy_mushrooms' },
      { wx: 12.8, wy: 4.2, id: 'fairy_mushrooms' },
      { wx: 0.6, wy: 8.6, id: 'fairy_mushrooms' },
      { wx: 12.6, wy: 8.8, id: 'fairy_mushrooms' },
      { wx: 3.4, wy: 0.3, id: 'brazier' },
      { wx: 9.8, wy: 0.3, id: 'brazier' },
      { wx: 2.6, wy: 12.9, id: 'fairy_mushrooms' },
      { wx: 10.6, wy: 12.9, id: 'fairy_mushrooms' },
      { wx: 1.4, wy: 12.2, id: 'standing_stone' }
    ]
  },

  windsor: {
    id: 'windsor',
    themeName: 'Ruined Bailey & Herne’s Oak',
    settingType: 'ruined_castle',
    backdrop: {
      skyTop: '#243d30',
      skyBot: '#6a8a63',
      horizonColor: 'rgba(26, 44, 30, 0.35)',
      lightShafts: null,
      lightning: false,
      wisps: false,
      vignetteAlpha: 0.14
    },
    floorDecal: 'fallen_leaves',
    wallStyle: 'hedge',
    floorRule(wx, wy) {
      const inside = wx >= 0 && wy >= 0 && wx < ARENA_SIZE && wy < ARENA_SIZE;
      if (!inside) {
        if (Math.abs(wx - 6.5) < 1.2) return 'cobble_road';
        return 'grass_rich';
      }
      if (wx >= 4 && wx <= 9 && wy >= 4 && wy <= 9) {
        return (wx + wy) % 3 === 0 ? 'flagstone' : 'grass_rich';
      }
      if (wx === 0 || wy === 0 || wx === ARENA_SIZE - 1 || wy === ARENA_SIZE - 1) return 'meadow';
      return (wx + wy) % 2 === 0 ? 'flagstone' : 'cobble_road';
    },
    props: [
      { wx: 6.2, wy: -2.2, id: 'castle_keep' },
      { wx: 1.6, wy: -1.6, id: 'ruined_tower' },
      { wx: 11.4, wy: -1.6, id: 'ruined_tower' },
      { wx: 4.0, wy: -0.9, id: 'ivy_wall' },
      { wx: 9.0, wy: -0.9, id: 'ivy_wall' },
      { wx: 13.8, wy: -1.0, id: 'town_gate' },
      { wx: -1.6, wy: 1.6, id: 'herne_oak' },
      { wx: -1.8, wy: 5.4, id: 'ivy_wall' },
      { wx: -1.6, wy: 9.2, id: 'herne_oak' },
      { wx: -1.4, wy: 12.2, id: 'pine_tree' },
      { wx: 14.3, wy: 2.0, id: 'herne_oak' },
      { wx: 14.4, wy: 6.2, id: 'stables_barn' },
      { wx: 14.3, wy: 10.2, id: 'pine_tree' },
      { wx: 0.7, wy: 2.4, id: 'armour_stand' },
      { wx: 0.7, wy: 7.4, id: 'rubble_pile' },
      { wx: 13.0, wy: 3.0, id: 'armour_stand' },
      { wx: 13.0, wy: 7.6, id: 'rubble_pile' },
      { wx: 6.7, wy: 0.4, id: 'cracked_fountain' },
      { wx: 3.4, wy: 0.3, id: 'brazier' },
      { wx: 9.8, wy: 0.3, id: 'brazier' },
      { wx: 1.8, wy: 12.6, id: 'banner_pole' },
      { wx: 11.8, wy: 12.6, id: 'banner_pole' },
      { wx: 4.6, wy: 13.2, id: 'rubble_pile' },
      { wx: 9.0, wy: 13.2, id: 'skull_pile' }
    ]
  },

  hereford: {
    id: 'hereford',
    themeName: 'Flooded Stone Bridge of the Wye',
    settingType: 'bridge',
    backdrop: {
      skyTop: '#2e4e6b',
      skyBot: '#88a89d',
      horizonColor: 'rgba(30, 50, 62, 0.25)',
      lightShafts: null,
      lightning: false,
      wisps: false,
      vignetteAlpha: 0.1
    },
    floorDecal: 'moss_tufts',
    wallStyle: 'stone',
    floorRule(wx, wy) {
      // Rushing River Wye channels flanking the stone bridge bastion!
      if (wx < -0.5 || wx > ARENA_SIZE - 0.5) {
        if (wy >= 5 && wy <= 8) return 'bridge';
        return 'water0';
      }
      if (wy < 0 || wy >= ARENA_SIZE) {
        return (wx >= 4 && wx <= 9) ? 'cobble_road' : 'grass_rich';
      }
      if (wx === 0 || wx === ARENA_SIZE - 1) return 'flagstone';
      if (wy >= 5 && wy <= 8) return 'bridge';
      return (wx + wy) % 2 === 0 ? 'cobble_road' : 'cobble_plaza';
    },
    props: [
      { wx: 6.2, wy: -2.0, id: 'guildhall' },
      { wx: 1.8, wy: -1.6, id: 'house_row_a' },
      { wx: 10.6, wy: -1.6, id: 'house_row_b' },
      { wx: 14.0, wy: -1.2, id: 'windmill' },
      { wx: -1.6, wy: -1.0, id: 'town_gate' },
      { wx: -1.8, wy: 6.4, id: 'cart' },
      { wx: 14.8, wy: 6.4, id: 'market_stall' },
      { wx: -1.6, wy: 11.4, id: 'oak_tree' },
      { wx: 14.8, wy: 11.4, id: 'oak_tree' },
      { wx: 1.2, wy: 0.4, id: 'market_stall' },
      { wx: 11.8, wy: 0.4, id: 'market_stall' },
      { wx: 3.4, wy: 0.3, id: 'brazier' },
      { wx: 9.8, wy: 0.3, id: 'brazier' },
      { wx: 0.7, wy: 2.2, id: 'barrel_stack' },
      { wx: 0.7, wy: 10.6, id: 'cart' },
      { wx: 13.0, wy: 2.4, id: 'well' },
      { wx: 13.0, wy: 10.8, id: 'barrel_stack' },
      { wx: 2.6, wy: 13.0, id: 'banner_pole' },
      { wx: 11.0, wy: 13.0, id: 'banner_pole' },
      { wx: 6.8, wy: 13.4, id: 'rubble_pile' },
      { wx: 4.5, wy: -0.9, id: 'banner_pole' },
      { wx: 8.8, wy: -0.9, id: 'banner_pole' }
    ]
  },

  lincoln: {
    id: 'lincoln',
    themeName: 'The Shattered Angel Choir',
    settingType: 'cathedral',
    backdrop: {
      skyTop: '#242942',
      skyBot: '#6b6780',
      horizonColor: 'rgba(30, 26, 40, 0.38)',
      lightShafts: { color: 'rgba(255, 220, 128, 0.14)', count: 4 },
      lightning: false,
      wisps: false,
      vignetteAlpha: 0.2
    },
    floorDecal: 'rose_mosaic',
    wallStyle: 'stone',
    floorRule(wx, wy) {
      const inside = wx >= 0 && wy >= 0 && wx < ARENA_SIZE && wy < ARENA_SIZE;
      if (!inside) return 'cobble_road';
      if (wx === 0 || wy === 0 || wx === ARENA_SIZE - 1 || wy === ARENA_SIZE - 1) return 'guildhall_gold';
      return (wx + wy) % 2 === 0 ? 'cathedral' : 'cobble_plaza';
    },
    props: [
      { wx: 6.2, wy: -2.3, id: 'cathedral_twin' },
      { wx: 2.0, wy: -1.6, id: 'stained_glass_wall' },
      { wx: 11.0, wy: -1.6, id: 'stained_glass_wall' },
      { wx: -1.5, wy: 2.0, id: 'gothic_arch' },
      { wx: -1.7, wy: 6.0, id: 'house_row_b' },
      { wx: -1.5, wy: 10.2, id: 'gothic_arch' },
      { wx: 14.3, wy: 2.0, id: 'gothic_arch' },
      { wx: 14.3, wy: 6.4, id: 'guildhall' },
      { wx: 14.2, wy: 10.6, id: 'gothic_arch' },
      // Angel statues & colonnade flanking the choir
      { wx: 2.4, wy: 0.4, id: 'angel_statue' },
      { wx: 11.0, wy: 0.4, id: 'angel_statue' },
      { wx: 4.5, wy: 0.3, id: 'candelabra' },
      { wx: 8.9, wy: 0.3, id: 'candelabra' },
      { wx: 6.7, wy: 0.4, id: 'stone_altar' },
      { wx: 0.7, wy: 3.4, id: 'pillar' },
      { wx: 0.7, wy: 7.4, id: 'angel_statue' },
      { wx: 0.7, wy: 11.2, id: 'pillar' },
      { wx: 13.0, wy: 3.4, id: 'pillar' },
      { wx: 13.0, wy: 7.4, id: 'angel_statue' },
      { wx: 13.0, wy: 11.2, id: 'pillar' },
      { wx: 3.2, wy: 13.2, id: 'cracked_bell' },
      { wx: 10.4, wy: 13.2, id: 'rubble_pile' },
      { wx: 1.5, wy: 12.6, id: 'candelabra' },
      { wx: 12.2, wy: 12.6, id: 'candelabra' }
    ]
  },

  york: {
    id: 'york',
    themeName: 'War-Torn Eboracum Battleground',
    settingType: 'battlefield',
    backdrop: {
      skyTop: '#29272b',
      skyBot: '#615d58',
      horizonColor: 'rgba(30, 26, 24, 0.4)',
      lightShafts: null,
      lightning: false,
      wisps: false,
      vignetteAlpha: 0.22
    },
    floorDecal: 'mud_craters',
    wallStyle: 'none',
    floorRule(wx, wy) {
      const inside = wx >= 0 && wy >= 0 && wx < ARENA_SIZE && wy < ARENA_SIZE;
      if (!inside) return 'moor';
      // Ancient sunken Roman mosaic peeking through the war-torn mud!
      if (wx >= 4 && wx <= 9 && wy >= 4 && wy <= 9 && ((wx * 3 + wy * 5) % 4 !== 0)) {
        return 'roman_mosaic';
      }
      return (wx + wy) % 3 === 0 ? 'mud' : 'battle_mud';
    },
    props: [
      { wx: 6.2, wy: -2.2, id: 'ruined_tower' },
      { wx: 1.8, wy: -1.6, id: 'town_gate' },
      { wx: 10.8, wy: -1.6, id: 'broken_catapult' },
      { wx: 4.0, wy: -0.9, id: 'wooden_palisade' },
      { wx: 9.0, wy: -0.9, id: 'wooden_palisade' },
      { wx: -1.6, wy: 2.0, id: 'broken_catapult' },
      { wx: -1.6, wy: 6.2, id: 'wooden_palisade' },
      { wx: -1.6, wy: 10.4, id: 'ruined_tower' },
      { wx: 14.3, wy: 2.2, id: 'wooden_palisade' },
      { wx: 14.3, wy: 6.8, id: 'house_tudor_a' },
      { wx: 14.2, wy: 11.0, id: 'wooden_palisade' },
      { wx: 2.2, wy: 0.4, id: 'roman_eagle' },
      { wx: 11.2, wy: 0.4, id: 'roman_eagle' },
      { wx: 4.4, wy: 0.3, id: 'brazier' },
      { wx: 9.0, wy: 0.3, id: 'brazier' },
      { wx: 0.7, wy: 1.8, id: 'weapon_grave' },
      { wx: 0.7, wy: 5.0, id: 'skull_pile' },
      { wx: 0.7, wy: 8.6, id: 'weapon_grave' },
      { wx: 0.7, wy: 11.8, id: 'skull_pile' },
      { wx: 13.0, wy: 2.0, id: 'weapon_grave' },
      { wx: 13.0, wy: 5.4, id: 'skull_pile' },
      { wx: 13.0, wy: 8.8, id: 'weapon_grave' },
      { wx: 13.0, wy: 12.0, id: 'roman_eagle' },
      { wx: 3.4, wy: 13.2, id: 'skull_pile' },
      { wx: 10.2, wy: 13.2, id: 'weapon_grave' },
      { wx: 6.8, wy: 13.4, id: 'rubble_pile' }
    ]
  },

  durham: {
    id: 'durham',
    themeName: 'Cavern of the Underground Wear',
    settingType: 'cave',
    backdrop: {
      skyTop: '#0d111a',
      skyBot: '#1d2838',
      horizonColor: 'rgba(8, 10, 16, 0.85)',
      lightShafts: null,
      lightning: false,
      wisps: true,
      vignetteAlpha: 0.42
    },
    floorDecal: 'cracks',
    wallStyle: 'none',
    floorRule(wx, wy) {
      const dist = Math.hypot(wx - 6.5, wy - 6.5);
      // Organic underground limestone cavern surrounded by dark subterranean river!
      if (dist > 9.3) return null;
      if (dist > 7.8) return 'cave_water0';
      return 'cave_rock';
    },
    props: [
      { wx: 6.4, wy: -1.3, id: 'cursed_well' },
      { wx: 2.4, wy: -1.1, id: 'stalagmite_tall' },
      { wx: 10.8, wy: -1.1, id: 'stalagmite_tall' },
      { wx: 4.5, wy: -0.7, id: 'crystal_glow' },
      { wx: 8.8, wy: -0.7, id: 'crystal_glow' },
      { wx: -0.8, wy: 2.8, id: 'stalagmite_tall' },
      { wx: 14.0, wy: 2.8, id: 'stalagmite_tall' },
      { wx: -0.9, wy: 6.8, id: 'stalagmite_cluster' },
      { wx: 14.0, wy: 6.8, id: 'stalagmite_cluster' },
      { wx: 0.2, wy: 10.8, id: 'stalagmite_tall' },
      { wx: 13.0, wy: 10.8, id: 'stalagmite_tall' },
      { wx: 1.4, wy: 0.6, id: 'cave_ribcage' },
      { wx: 11.8, wy: 0.8, id: 'cave_ribcage' },
      { wx: 0.7, wy: 4.8, id: 'crystal_glow' },
      { wx: 12.8, wy: 4.8, id: 'crystal_glow' },
      { wx: 0.8, wy: 8.8, id: 'cave_torch' },
      { wx: 12.7, wy: 8.8, id: 'cave_torch' },
      { wx: 3.4, wy: 0.4, id: 'cave_torch' },
      { wx: 9.8, wy: 0.4, id: 'cave_torch' },
      { wx: 2.6, wy: 12.8, id: 'crystal_glow' },
      { wx: 10.6, wy: 12.8, id: 'crystal_glow' },
      { wx: 6.7, wy: 13.4, id: 'skull_pile' },
      { wx: 4.2, wy: 13.1, id: 'stalagmite_cluster' },
      { wx: 9.2, wy: 13.1, id: 'stalagmite_cluster' }
    ]
  },

  northampton: {
    id: 'northampton',
    themeName: 'The Drowned Round Church & Delapré',
    settingType: 'round_church',
    backdrop: {
      skyTop: '#161b26',
      skyBot: '#3d495e',
      horizonColor: 'rgba(22, 24, 34, 0.46)',
      lightShafts: { color: 'rgba(190, 198, 220, 0.11)', count: 3 },
      lightning: false,
      wisps: false,
      vignetteAlpha: 0.28
    },
    floorDecal: 'mud_craters',
    wallStyle: 'stone',
    floorRule(wx, wy) {
      const dist = Math.hypot(wx - 6.5, wy - 6.5);
      const inside = wx >= 0 && wy >= 0 && wx < ARENA_SIZE && wy < ARENA_SIZE;
      if (!inside) return 'battle_mud';
      // Rare Norman circular Round Church floor inlaid amid flooded 1460 mud
      if (dist < 4.3 && dist > 3.2) return 'nave_carpet';
      if (dist <= 3.2) return (wx + wy) % 2 === 0 ? 'flagstone' : 'nave_stone';
      if (dist < 6.4) return (wx + wy) % 3 === 0 ? 'cobble_plaza' : 'battle_mud';
      return 'battle_mud';
    },
    props: [
      { wx: 6.4, wy: -1.9, id: 'stained_glass_wall' },
      { wx: 2.0, wy: -1.6, id: 'ruined_tower' },
      { wx: 11.2, wy: -1.6, id: 'ruined_tower' },
      { wx: 4.2, wy: -0.9, id: 'gothic_arch' },
      { wx: 8.8, wy: -0.9, id: 'gothic_arch' },
      { wx: 6.4, wy: 0.2, id: 'stone_altar' },
      { wx: -1.6, wy: 1.8, id: 'broken_catapult' },
      { wx: -1.8, wy: 5.8, id: 'wooden_palisade' },
      { wx: -1.6, wy: 10.0, id: 'dead_tree' },
      { wx: 14.3, wy: 2.0, id: 'wooden_palisade' },
      { wx: 14.4, wy: 6.2, id: 'broken_catapult' },
      { wx: 14.2, wy: 10.4, id: 'dead_tree' },
      { wx: 2.2, wy: 0.4, id: 'pillar' },
      { wx: 11.0, wy: 0.4, id: 'pillar' },
      { wx: 4.5, wy: 0.3, id: 'candelabra' },
      { wx: 8.8, wy: 0.3, id: 'candelabra' },
      { wx: 0.8, wy: 2.8, id: 'weapon_grave' },
      { wx: 0.8, wy: 6.8, id: 'banner_pole' },
      { wx: 0.8, wy: 10.6, id: 'skull_pile' },
      { wx: 13.0, wy: 2.8, id: 'weapon_grave' },
      { wx: 13.0, wy: 6.8, id: 'banner_pole' },
      { wx: 13.0, wy: 10.6, id: 'skull_pile' },
      { wx: 3.4, wy: 13.1, id: 'rubble_pile' },
      { wx: 9.8, wy: 13.1, id: 'weapon_grave' },
      { wx: 1.6, wy: 12.6, id: 'brazier' },
      { wx: 12.0, wy: 12.6, id: 'brazier' }
    ]
  },

  london: {
    id: 'london',
    themeName: 'Burning Guildhall & Thameside Ruins',
    settingType: 'burning_city',
    backdrop: {
      skyTop: '#240f12',
      skyBot: '#8f3b26',
      horizonColor: 'rgba(60, 18, 12, 0.5)',
      lightShafts: null,
      lightning: false,
      wisps: false,
      vignetteAlpha: 0.25
    },
    floorDecal: 'crown_crest',
    wallStyle: 'stone',
    floorRule(wx, wy) {
      if (wy >= ARENA_SIZE) return 'water0'; // Ember-lit Thames
      if (wx < 0 || wx >= ARENA_SIZE || wy < 0) return 'burnt_cobble';
      if (wx === 0 || wy === 0 || wx === ARENA_SIZE - 1 || wy === ARENA_SIZE - 1) return 'guildhall_gold';
      if (wx >= 4 && wx <= 9 && wy >= 4 && wy <= 9) return (wx + wy) % 2 === 0 ? 'guildhall_gold' : 'cobble_plaza';
      return (wx + wy) % 2 === 0 ? 'burnt_cobble' : 'cobble_road';
    },
    props: [
      { wx: 6.2, wy: -2.4, id: 'guildhall' },
      { wx: 1.6, wy: -1.9, id: 'castle_keep' },
      { wx: 10.8, wy: -1.9, id: 'house_row_a' },
      { wx: 14.2, wy: -1.2, id: 'town_gate' },
      { wx: -1.8, wy: 1.8, id: 'house_row_b' },
      { wx: -1.8, wy: 5.8, id: 'tavern_inn' },
      { wx: -1.8, wy: 9.8, id: 'ruined_tower' },
      { wx: 14.3, wy: 2.2, id: 'house_row_a' },
      { wx: 14.3, wy: 6.2, id: 'smithy' },
      { wx: 14.3, wy: 10.2, id: 'house_row_b' },
      // Gogmagog's broken giant chains & stone lions!
      { wx: 3.4, wy: 0.4, id: 'giant_chain_plinth' },
      { wx: 10.0, wy: 0.4, id: 'giant_chain_plinth' },
      { wx: 1.6, wy: 0.4, id: 'stone_lion' },
      { wx: 11.8, wy: 0.4, id: 'stone_lion' },
      { wx: 4.8, wy: 0.3, id: 'brazier' },
      { wx: 8.6, wy: 0.3, id: 'brazier' },
      { wx: 0.8, wy: 3.6, id: 'banner_pole' },
      { wx: 0.8, wy: 8.0, id: 'brazier' },
      { wx: 13.0, wy: 3.6, id: 'banner_pole' },
      { wx: 13.0, wy: 8.0, id: 'brazier' },
      { wx: 1.8, wy: 12.6, id: 'stone_lion' },
      { wx: 11.8, wy: 12.6, id: 'stone_lion' },
      { wx: 4.4, wy: 13.2, id: 'brazier' },
      { wx: 9.2, wy: 13.2, id: 'brazier' },
      { wx: 6.8, wy: 13.3, id: 'rubble_pile' }
    ]
  }
};

export function getArenaForTown(townId) {
  return ARENAS[townId] || ARENAS.bungay;
}
