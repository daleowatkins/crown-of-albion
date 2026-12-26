export const TOWN_HISTORY = {
  canterbury: {
    era: '597 AD – 15th Century',
    districtName: 'Mercery Lane & Cathedral Close',
    subtitle: 'Heart of English Pilgrimage',
    realHistory: 'Canterbury became the spiritual seat of England when St Augustine founded its abbey in 597 AD. After Archbishop Thomas Becket was murdered in the cathedral in 1170, millions walked the Pilgrims’ Way along cobbled lanes immortalised in Geoffrey Chaucer’s Canterbury Tales, staying at inns like the Tabard in Southwark and the Chequers of the Hope.',
    landmarks: ['Canterbury Cathedral (Bell Harry Tower)', 'Christ Church Gate', 'The Pilgrims’ Inns of Mercery Lane'],
    watchmanName: 'Master Beadle Aldwin',
    watchmanQuote: '“Keep your cloak tight, pilgrim. From the Tabard Inn, roads fan out to every haunted shire in England.”',
    gateLabel: 'Pilgrim’s Road',
    ruinInterior: {
      name: 'Collapsed Pilgrim Undercroft',
      type: 'crypt',
      strangerName: 'Sister Agnes',
      lootOrbs: [
        { id: 'cant_in_1', label: 'Pilgrim’s Purse', wx: 7.4, wy: 2.3, reward: { gold: 45, tonics: 1 } },
        { id: 'cant_in_2', label: 'Blessed Phial', wx: 6.8, wy: 5.5, reward: { flasks: 1, roadBuffDmg: 0.08 } }
      ]
    },
    streetLoot: [
      { id: 'cant_out_1', label: 'Fallen Almoner', wx: 3.4, wy: 12.2, reward: { gold: 30 } },
      { id: 'cant_out_2', label: 'Ash-Stained Satchel', wx: 18.8, wy: 8.4, reward: { tonics: 1, gold: 25 } }
    ],
    streetLayout: {
      skyTop: '#4e79a8',
      skyBot: '#a7cbe0',
      floorRule: (wx, wy) => {
        if (wx >= 4 && wx <= 8) return 'cobble_plaza';
        if (wy >= 5 && wy <= 6) return 'cobble_road';
        return (wx + wy) % 3 === 0 ? 'meadow' : 'grass_rich';
      },
      props: [
        { wx: 6.2, wy: 0.4, id: 'cathedral_twin' },
        { wx: 2.2, wy: 0.8, id: 'house_row_a' },
        { wx: 10.2, wy: 0.8, id: 'house_row_b' },
        { wx: 1.8, wy: 4.4, id: 'tavern_inn' },
        { wx: 10.6, wy: 3.8, id: 'market_stall' },
        { wx: 11.2, wy: 7.4, id: 'smithy' },
        { wx: 2.2, wy: 7.6, id: 'oak_tree' },
        { wx: 6.6, wy: 5.5, id: 'well' },
        { wx: 9.2, wy: 6.0, id: 'cart' },
        { wx: 4.3, wy: 2.0, id: 'banner_pole' },
        { wx: 8.3, wy: 2.0, id: 'banner_pole' },
        { wx: 3.8, wy: 8.4, id: 'lantern' },
        { wx: 8.8, wy: 8.4, id: 'lantern' }
      ]
    }
  },
  bungay: {
    era: '1086 – 1577 AD',
    districtName: 'Earsham Street & St Mary’s Close',
    subtitle: 'Suffolk Market Town on the Waveney',
    realHistory: 'Built within a loop of the River Waveney, Bungay grew around its Norman motte-and-bailey castle raised by Roger Bigod and the tall flint tower of St Mary’s Church. On Sunday 4 August 1577, a ferocious thunderstorm struck during morning prayers—chronicler Abraham Fleming printed a famous pamphlet claiming a giant black dog burst down the nave, killing two parishioners and scorching the north door.',
    landmarks: ['St Mary’s Flint Bell Tower', 'Bigod’s Norman Castle Ruins', 'Bungay Market Cross'],
    watchmanName: 'Sexton Thomas',
    watchmanQuote: '“That scorch mark on the oak door weren’t lightning alone. When thunder cracks, bolt your shutters.”',
    gateLabel: 'St Mary’s Nave',
    streetLayout: {
      skyTop: '#1f2638',
      skyBot: '#465678',
      floorRule: (wx, wy) => {
        if (wx >= 4 && wx <= 8) return wy < 3 ? 'flagstone' : 'cobble_road';
        if (wy >= 5 && wy <= 6) return 'mud';
        return 'moor';
      },
      props: [
        { wx: 6.2, wy: 0.4, id: 'church_flint' },
        { wx: 2.0, wy: 0.8, id: 'house_row_a' },
        { wx: 10.6, wy: 0.8, id: 'ruined_tower' },
        { wx: 1.8, wy: 4.5, id: 'tavern_inn' },
        { wx: 10.6, wy: 4.2, id: 'house_tudor_b' },
        { wx: 2.0, wy: 7.8, id: 'gravestone' },
        { wx: 10.8, wy: 7.8, id: 'cottage_thatch' },
        { wx: 6.6, wy: 5.5, id: 'well' },
        { wx: 4.2, wy: 1.8, id: 'brazier' },
        { wx: 8.6, wy: 1.8, id: 'brazier' },
        { wx: 9.2, wy: 6.2, id: 'cart' },
        { wx: 3.4, wy: 8.4, id: 'lantern' },
        { wx: 9.2, wy: 8.4, id: 'hawthorn_tree' }
      ]
    }
  },
  glastonbury: {
    era: '7th – 15th Century',
    districtName: 'High Street & Foot of the Tor',
    subtitle: 'Abbey Town of Somerset',
    realHistory: 'Rising starkly above the misty Somerset Levels, Glastonbury Tor is crowned by the 14th-century tower of St Michael’s Church—the lone survivor of an earthquake and Dissolution. Below lay Glastonbury Abbey, one of medieval Europe’s richest monasteries, whose monks claimed in 1191 to have discovered the graves of King Arthur and Guinevere, drawing royal pilgrims along the High Street.',
    landmarks: ['St Michael’s Tower on the Tor', 'Glastonbury Abbey Ruins', 'The George & Pilgrims Inn (1475)'],
    watchmanName: 'Brother Osmund',
    watchmanQuote: '“Watch the lanterns on the ridge when the sea-mist rises. Some belong to pilgrims—most do not.”',
    gateLabel: 'Path to the Tor',
    streetLayout: {
      skyTop: '#2e4d5e',
      skyBot: '#86aba8',
      floorRule: (wx, wy) => {
        if (wx >= 4 && wx <= 8) return 'flagstone';
        if (wy >= 5 && wy <= 6) return 'meadow';
        return 'tor_grass';
      },
      props: [
        { wx: 6.2, wy: 0.4, id: 'tor_tower' },
        { wx: 2.0, wy: 0.8, id: 'cottage_thatch' },
        { wx: 10.6, wy: 0.8, id: 'hawthorn_tree' },
        { wx: 1.8, wy: 4.4, id: 'tavern_inn' },
        { wx: 10.6, wy: 4.2, id: 'market_stall' },
        { wx: 2.0, wy: 7.8, id: 'standing_stone' },
        { wx: 10.8, wy: 7.8, id: 'fairy_mushrooms' },
        { wx: 6.6, wy: 5.5, id: 'well' },
        { wx: 4.2, wy: 2.0, id: 'rune_monolith' },
        { wx: 8.6, wy: 2.0, id: 'rune_monolith' },
        { wx: 3.4, wy: 8.4, id: 'lantern' },
        { wx: 9.0, wy: 8.4, id: 'hawthorn_tree' }
      ]
    }
  },
  windsor: {
    era: '1070 – 1597 AD',
    districtName: 'Thames Street & Castle Hill',
    subtitle: 'Royal Burgh Beneath the Keep',
    realHistory: 'Founded shortly after the Norman Conquest as a motte-and-bailey fortress guarding the River Thames, Windsor Castle grew into the favoured palace of Plantagenet and Tudor monarchs. Its narrow town lanes climbed right beneath the Round Tower into Windsor Great Park, whose ancient oak forests hosted royal stag hunts and dark tales of Herne’s ghostly ride.',
    landmarks: ['Windsor Castle & Round Tower', 'The Crooked House of Market Cross', 'Windsor Great Park'],
    watchmanName: 'Sergeant Hal',
    watchmanQuote: '“The King’s archers lock the Great Park gates after curfew. If you hear antlers rattling in oak boughs, run.”',
    gateLabel: 'Great Park Gate',
    streetLayout: {
      skyTop: '#2b4738',
      skyBot: '#7a9970',
      floorRule: (wx, wy) => {
        if (wx >= 4 && wx <= 8) return 'cobble_plaza';
        if (wy >= 5 && wy <= 6) return 'cobble_road';
        return 'grass_rich';
      },
      props: [
        { wx: 6.2, wy: 0.4, id: 'castle_keep' },
        { wx: 1.8, wy: 0.8, id: 'house_row_b' },
        { wx: 10.8, wy: 0.8, id: 'ruined_tower' },
        { wx: 1.8, wy: 4.5, id: 'tavern_inn' },
        { wx: 10.8, wy: 4.2, id: 'stables_barn' },
        { wx: 2.2, wy: 7.8, id: 'herne_oak' },
        { wx: 10.8, wy: 7.8, id: 'pine_tree' },
        { wx: 6.6, wy: 5.5, id: 'cracked_fountain' },
        { wx: 4.2, wy: 1.8, id: 'banner_pole' },
        { wx: 8.6, wy: 1.8, id: 'banner_pole' },
        { wx: 9.2, wy: 6.2, id: 'armour_stand' },
        { wx: 3.4, wy: 8.4, id: 'brazier' }
      ]
    }
  },
  hereford: {
    era: '1086 – 1490 AD',
    districtName: 'Bridge Street & Wye Crossing',
    subtitle: 'Border Stronghold of the Marches',
    realHistory: 'Hereford stood as a fortified Anglo-Saxon and Norman market town commanding the vital crossing over the River Wye into Wales. Its sturdy 15th-century sandstone bridge still carries travellers past timbered guildhalls and cider markets. Nearby at Mordiford, villagers once painted a giant green two-legged wyvern on their church wall to commemorate a serpent said to haunt the confluence of the Wye and Lugg.',
    landmarks: ['Wye Bridge (1490)', 'Hereford Cathedral Close', 'Mordiford’s Wyvern Church'],
    watchmanName: 'Bridgewarden Owen',
    watchmanQuote: '“Tolls keep the arches mended, friend—but they won’t stop what crawls up from the river reeds at dusk.”',
    gateLabel: 'Wye Stone Bridge',
    streetLayout: {
      skyTop: '#35536b',
      skyBot: '#8fa899',
      floorRule: (wx, wy) => {
        if (wx >= 10) return (wy >= 4 && wy <= 6) ? 'bridge' : 'water0';
        if (wx >= 4 && wx <= 8) return 'cobble_road';
        if (wy >= 4 && wy <= 6) return 'cobble_plaza';
        return 'grass_rich';
      },
      props: [
        { wx: 6.2, wy: 0.4, id: 'guildhall' },
        { wx: 2.0, wy: 0.8, id: 'house_row_a' },
        { wx: 9.4, wy: 0.8, id: 'windmill' },
        { wx: 1.8, wy: 4.4, id: 'tavern_inn' },
        { wx: 8.8, wy: 3.8, id: 'market_stall' },
        { wx: 2.2, wy: 7.8, id: 'cart' },
        { wx: 9.0, wy: 7.8, id: 'barrel_stack' },
        { wx: 6.5, wy: 5.5, id: 'well' },
        { wx: 4.2, wy: 1.9, id: 'brazier' },
        { wx: 8.4, wy: 1.9, id: 'brazier' },
        { wx: 11.4, wy: 2.2, id: 'oak_tree' }
      ]
    }
  },
  lincoln: {
    era: '1072 – 14th Century',
    districtName: 'Steep Hill & Bailgate',
    subtitle: 'City of the Towering Cathedral',
    realHistory: 'Crowning a sharp limestone ridge above the Lincolnshire fens, Lincoln Cathedral stood as the tallest building on Earth for over two centuries after its central spire rose in 1311. Pilgrims hauled themselves up the vertiginous cobbles of Steep Hill past stone merchant houses and the castle keep to marvel at the carved Angel Choir—where the tiny stone Lincoln Imp still grins cross-legged among the capitals.',
    landmarks: ['Lincoln Cathedral & Angel Choir', 'Steep Hill Medieval Street', 'Newport Arch & Castle'],
    watchmanName: 'Constable Hugh',
    watchmanQuote: '“Catch your breath on Steep Hill. Whatever sits perched above the choir rafters isn’t carved stone anymore.”',
    gateLabel: 'Angel Choir Gate',
    streetLayout: {
      skyTop: '#2b3047',
      skyBot: '#6e6a82',
      floorRule: (wx, wy) => {
        if (wx >= 4 && wx <= 8) return 'cathedral';
        if (wy >= 5 && wy <= 6) return 'cobble_plaza';
        return 'cobble_road';
      },
      props: [
        { wx: 6.2, wy: 0.4, id: 'cathedral_twin' },
        { wx: 1.8, wy: 0.8, id: 'town_gate' },
        { wx: 10.6, wy: 0.8, id: 'house_row_b' },
        { wx: 1.8, wy: 4.4, id: 'tavern_inn' },
        { wx: 10.6, wy: 4.2, id: 'guildhall' },
        { wx: 2.2, wy: 7.8, id: 'pillar' },
        { wx: 10.6, wy: 7.8, id: 'angel_statue' },
        { wx: 6.6, wy: 5.5, id: 'well' },
        { wx: 4.2, wy: 1.9, id: 'angel_statue' },
        { wx: 8.6, wy: 1.9, id: 'angel_statue' },
        { wx: 3.4, wy: 8.4, id: 'candelabra' },
        { wx: 9.0, wy: 8.4, id: 'candelabra' }
      ]
    }
  },
  york: {
    era: '71 AD – 15th Century',
    districtName: 'The Shambles & Minster Yard',
    subtitle: 'Walled Capital of the North',
    realHistory: 'Founded as Roman Eboracum in 71 AD and later the Viking kingdom of Jorvik, medieval York was surrounded by sweeping limestone city walls and pierced by fortified gatehouses called Bars. Its narrow timber-framed Shambles lean close enough above the cobbles for upper floors to almost touch, standing mere yards from York Minster—and directly above buried Roman cellars where legends tell of marching ghostly legionaries.',
    landmarks: ['York Minster', 'The Shambles Timber Street', 'Treasurer’s House Roman Cellars'],
    watchmanName: 'Captain Wulfric',
    watchmanQuote: '“Hear that steady tramp beneath the cobbles? Roman iron never rests in York.”',
    gateLabel: 'Eboracum Field',
    streetLayout: {
      skyTop: '#24313d',
      skyBot: '#566e75',
      floorRule: (wx, wy) => {
        if (wx >= 4 && wx <= 8) return wy < 3 ? 'roman_mosaic' : 'cobble_plaza';
        if (wy >= 5 && wy <= 6) return 'cobble_road';
        return 'battle_mud';
      },
      props: [
        { wx: 6.2, wy: 0.4, id: 'cathedral_twin' },
        { wx: 1.8, wy: 0.8, id: 'house_row_a' },
        { wx: 10.6, wy: 0.8, id: 'house_row_b' },
        { wx: 1.8, wy: 4.4, id: 'tavern_inn' },
        { wx: 10.6, wy: 4.2, id: 'town_gate' },
        { wx: 2.2, wy: 7.8, id: 'wooden_palisade' },
        { wx: 10.6, wy: 7.8, id: 'weapon_grave' },
        { wx: 6.6, wy: 5.5, id: 'well' },
        { wx: 4.2, wy: 1.9, id: 'roman_eagle' },
        { wx: 8.6, wy: 1.9, id: 'roman_eagle' },
        { wx: 3.4, wy: 8.4, id: 'brazier' },
        { wx: 9.0, wy: 8.4, id: 'brazier' }
      ]
    }
  },
  durham: {
    era: '995 – 15th Century',
    districtName: 'Palace Green & Wearside Bend',
    subtitle: 'Fortress Prince-Bishopric of the North',
    realHistory: 'Protected on three sides by a steep gorge of the River Wear, Durham’s Romanesque cathedral and Norman castle formed the stronghold of the Prince-Bishops who guarded England’s northern border. Along the river valleys around Lambton Castle and Penshaw Hill grew the famous northern ballad of John Lambton, who fished a grotesque worm from the Wear on a Sunday morning and returned from the Crusades to slay it in spiked armour.',
    landmarks: ['Durham Cathedral & Castle', 'Framwellgate & Elvet Bridges', 'River Wear & Penshaw Hill'],
    watchmanName: 'Smith-Bailiff Cuthbert',
    watchmanQuote: '“The Wear runs cold and deep. Down in the limestone grotto beneath the bank, something colossal still coils.”',
    gateLabel: 'Cavern Descent',
    streetLayout: {
      skyTop: '#1c2930',
      skyBot: '#4d6b69',
      floorRule: (wx, wy) => {
        if (wx <= 2) return (wy >= 4 && wy <= 6) ? 'bridge' : 'water0';
        if (wx >= 4 && wx <= 8) return 'flagstone';
        if (wy >= 5 && wy <= 6) return 'cobble_road';
        return 'moor';
      },
      props: [
        { wx: 6.2, wy: 0.4, id: 'castle_keep' },
        { wx: 2.8, wy: 0.8, id: 'cathedral_twin' },
        { wx: 10.6, wy: 0.8, id: 'smithy' },
        { wx: 3.2, wy: 4.5, id: 'tavern_inn' },
        { wx: 10.6, wy: 4.2, id: 'house_tudor_b' },
        { wx: 3.4, wy: 7.8, id: 'pine_tree' },
        { wx: 10.6, wy: 7.8, id: 'cursed_well' },
        { wx: 6.6, wy: 5.5, id: 'well' },
        { wx: 4.6, wy: 1.9, id: 'brazier' },
        { wx: 8.6, wy: 1.9, id: 'brazier' },
        { wx: 9.2, wy: 6.2, id: 'cart' }
      ]
    }
  },
  northampton: {
    era: '1084 – 1460 AD',
    districtName: 'Drapery & Sheep Street',
    subtitle: 'Heart of the Midlands & Wars of the Roses',
    realHistory: 'Commanding the River Nene crossing, Northampton became one of medieval England’s foremost royal towns. Simon de Senlis raised Northampton Castle in 1084 and, upon returning from the First Crusade, built the rare circular Church of the Holy Sepulchre (c. 1100)—one of only four surviving medieval round churches in England. In 1164 Thomas Becket faced dramatic trial inside the castle before fleeing in disguise. On 10 July 1460, torrential rain flooded the cannons of Lancastrian defenders at Delapré Abbey during the Battle of Northampton, slaughtering noble knights across the sodden meadows.',
    landmarks: ['Church of the Holy Sepulchre (Round Church, c. 1100)', 'Northampton Castle (Becket’s Trial, 1164)', 'Delapré Abbey & Eleanor Cross (1291)'],
    watchmanName: 'Cordwainer Master Wat',
    watchmanQuote: '“The rain hasn’t stopped since Delapré drowned in red mud. Stay clear of the Round Church when its cracked bell tolls.”',
    gateLabel: 'Delapré Fog-Gate',
    ruinInterior: {
      name: 'Becket’s Sunken Well-Crypt',
      type: 'chapel',
      strangerName: 'Lame Hal of Nene',
      lootOrbs: [
        { id: 'npton_in_1', label: 'Lancastrian Signet', wx: 7.4, wy: 2.3, reward: { gold: 60, tonics: 1 } },
        { id: 'npton_in_2', label: 'Cordwainer’s Tonic', wx: 6.8, wy: 5.5, reward: { flasks: 1, tonics: 1 } }
      ]
    },
    streetLoot: [
      { id: 'npton_out_1', label: 'Sodden Bannerman', wx: 4.0, wy: 15.0, reward: { gold: 45 } },
      { id: 'npton_out_2', label: 'Flooded Powder Chest', wx: 18.8, wy: 7.4, reward: { tonics: 1, gold: 35 } }
    ],
    streetLayout: {
      skyTop: '#1c222e',
      skyBot: '#465166',
      floorRule: (wx, wy) => {
        if (wx >= 4 && wx <= 8) return 'cobble_road';
        if (wy >= 5 && wy <= 6) return 'flagstone';
        return 'battle_mud';
      },
      props: [
        { wx: 6.2, wy: 0.4, id: 'church_flint' },
        { wx: 1.8, wy: 0.8, id: 'ruined_tower' },
        { wx: 10.6, wy: 0.8, id: 'house_row_a' },
        { wx: 1.8, wy: 4.4, id: 'tavern_inn' },
        { wx: 10.6, wy: 4.2, id: 'smithy' },
        { wx: 2.2, wy: 7.8, id: 'weapon_grave' },
        { wx: 10.6, wy: 7.8, id: 'dead_tree' },
        { wx: 6.6, wy: 5.5, id: 'well' },
        { wx: 4.2, wy: 1.9, id: 'brazier' },
        { wx: 8.6, wy: 1.9, id: 'brazier' }
      ]
    }
  },
  london: {
    era: '47 AD – 15th Century',
    districtName: 'Cheapside & Guildhall Yard',
    subtitle: 'Great Walled City on the Thames',
    realHistory: 'Medieval London bustled within Roman stone walls along the tidal Thames, linked to Southwark by the crowded multi-house span of Old London Bridge. At its civic heart stood the Guildhall, seat of the Lord Mayor and livery companies—guarded by towering wooden figures of the ancient giants Gog and Magog, whose legend Geoffrey of Monmouth traced to the founding of Albion.',
    landmarks: ['London Guildhall', 'Old London Bridge & Tower', 'Cheapside Market Cross'],
    watchmanName: 'Alderman Fitzalan',
    watchmanQuote: '“The chains beneath Guildhall snapped at midnight. Strike down Gogmagog, and the Crown of Albion is yours.”',
    gateLabel: 'Guildhall Yard',
    streetLayout: {
      skyTop: '#2b1619',
      skyBot: '#7d3a28',
      floorRule: (wx, wy) => {
        if (wy >= 9) return 'water0';
        if (wx >= 4 && wx <= 8) return 'guildhall_gold';
        if (wy >= 4 && wy <= 6) return 'cobble_plaza';
        return 'burnt_cobble';
      },
      props: [
        { wx: 6.2, wy: 0.4, id: 'guildhall' },
        { wx: 1.8, wy: 0.8, id: 'castle_keep' },
        { wx: 10.6, wy: 0.8, id: 'house_row_a' },
        { wx: 1.8, wy: 4.4, id: 'tavern_inn' },
        { wx: 10.6, wy: 4.2, id: 'town_gate' },
        { wx: 2.2, wy: 7.4, id: 'stone_lion' },
        { wx: 10.6, wy: 7.4, id: 'stone_lion' },
        { wx: 6.6, wy: 5.5, id: 'giant_chain_plinth' },
        { wx: 4.2, wy: 1.9, id: 'brazier' },
        { wx: 8.6, wy: 1.9, id: 'brazier' },
        { wx: 3.4, wy: 8.0, id: 'brazier' },
        { wx: 9.2, wy: 8.0, id: 'brazier' }
      ]
    }
  }
};

export const BOSS_HISTORY = {
  black_shuck: {
    recordedEra: '4 August 1577',
    sourceLegend: 'Abraham Fleming’s pamphlet “A Straunge and Terrible Wunder”',
    realFolklore: 'One of England’s most famous documented ghost sightings: during a fierce Sunday tempest at St Mary’s Church in Bungay, Suffolk (and hours later at Blythburgh), witnesses reported a monstrous black hound racing down the aisle with flaming eyes, wringing the necks of worshippers and leaving deep claw/scorch marks still pointed out on the church door today.',
    combatWarning: 'Mixes fast Rending Bites with a delayed Coiled Storm Lunge and expanding Thunder Howl ring.'
  },
  gwyn_ap_nudd: {
    recordedEra: 'Medieval Welsh & West Country Lore',
    sourceLegend: 'The Mabinogion & Glastonbury hagiography of St Collen',
    realFolklore: 'In Celtic myth, Gwyn ap Nudd is king of Annwn, the Otherworld, riding with the Wild Hunt across misty ridges. A 15th-century life of Saint Collen places Gwyn’s magnificent fairy court directly inside the hollow hill of Glastonbury Tor, vanished instantly when the saint scattered holy water.',
    combatWarning: 'Uses graceful glaive feints (hold for the white flash!) and long-range Wisp Volleys.'
  },
  herne_hunter: {
    recordedEra: '1597 AD (Elizabethan Record)',
    sourceLegend: 'Shakespeare’s “The Merry Wives of Windsor”',
    realFolklore: 'First set in print by William Shakespeare, Herne was said to be a royal huntsman of Windsor Forest who hanged himself in disgrace from an ancient oak. Thereafter he walked at midnight wearing great stag antlers, shaking rusty chains, blasting trees, and leading spectral hounds through the Great Park.',
    combatWarning: 'Fires wide Ghost Arrow volleys and punishes panic dodges with delayed Antler Rushes.'
  },
  mordiford_wyvern: {
    recordedEra: 'c. 16th–19th Century',
    sourceLegend: 'Mordiford Church Wall Painting, Herefordshire',
    realFolklore: 'A 12-foot green winged wyvern with webbed feet and a barbed tail was famously painted on the gable wall of Holy Rood Church, Mordiford, until renovations removed it in 1811. Local legend told of a young girl named Maud who raised the hatchling until it grew enormous and fed along the River Wye—slain at last by a condemned prisoner promised a royal pardon.',
    combatWarning: 'Sweeps molten Riverfire across wide arcs and leaps onto the bridge with venom pools.'
  },
  lincoln_imp: {
    recordedEra: '14th Century Carving',
    sourceLegend: 'Lincoln Cathedral Angel Choir Folklore',
    realFolklore: 'High among the stone foliage of Lincoln Cathedral’s Angel Choir sits a small grinning imp with crossed legs and horns. Medieval legend says Satan sent two imps into England to cause mischief; after shattering tables and tripping the Bishop, one crept into Lincoln Cathedral to tease the carved angels—until an angel froze him into stone forever.',
    combatWarning: 'Relentless and agile: chains Gargoyle Shards directly into delayed Belfry Drops.'
  },
  ninth_centurion: {
    recordedEra: '120 AD & 1953 Sighting',
    sourceLegend: 'Legio IX Hispana & York’s Treasurer’s House',
    realFolklore: 'The Roman Ninth Legion vanished from official records after being stationed at Eboracum (modern York) in the early 2nd century. Centuries later, workmen excavating beneath York’s Treasurer’s House swore they watched a column of weary, mud-splattered Roman legionaries marching along the buried Roman road floor—visible only from the knees up because the modern floor lay higher.',
    combatWarning: 'Relentless Gladius Cleave → Scutum Feint combos plus Phantom Phalanx line slashes.'
  },
  lambton_worm: {
    recordedEra: '15th Century (Ballad printed 1867)',
    sourceLegend: 'The Wearside Ballad of John Lambton',
    realFolklore: 'Skipping church to fish in the River Wear, young heir John Lambton caught an ugly lamprey-like worm and flung it down a well. Years later, while he fought in the Crusades, the creature grew colossal—poisoning local wells and coiling seven times around Penshaw Hill. A wise woman told Sir John to weld sharp spear-blades across his armour, cutting the worm cleanly when it tried to crush him.',
    combatWarning: 'Submerges underground and erupts with huge AOEs, plus sweeping Black Mire breath.'
  },
  delapre_crusader: {
    recordedEra: 'c. 1100 & 10 July 1460',
    sourceLegend: 'Northampton’s Round Church & Battle of Northampton Chronicles',
    realFolklore: 'Built by Crusader Earl Simon de Senlis after the siege of Jerusalem, Northampton’s Church of the Holy Sepulchre witnessed centuries of knightly vigils before the town’s soil drank royal blood in the rain-soaked Wars of the Roses clash at Delapré Abbey in 1460. Local tales speak of a tall, weeping ironclad Crusader wandering between the Round Church pews and the flooded trenches.',
    combatWarning: 'Swings a heavily delayed Templar War-Flail chained into Lancastrian Shield Rushes and Mud-Bombard shockwave rings!'
  },
  gogmagog: {
    recordedEra: 'c. 1136 AD & Guildhall Effigies',
    sourceLegend: 'Geoffrey of Monmouth’s “Historia Regum Britanniae”',
    realFolklore: 'In England’s foundational medieval chronicle, Gogmagog was the mightiest surviving giant of Albion, defeated in wrestling by Corineus and cast from Plymouth Hoe. In London, towering carved wooden guardians named Gog and Magog have stood proudly inside the Guildhall for centuries, carried in royal pageants and Lord Mayor’s Shows.',
    combatWarning: 'Massive delayed Morningstar Arcs, expanding Thames Quake shockwaves, and multi-line chain blasts!'
  }
};

export const TRAVEL_MODES = [
  {
    id: 'horse',
    name: 'Ride on Horseback',
    cost: 0,
    speedMult: 1.0,
    eventChance: 0.45,
    ambushSafe: false,
    buffs: ['Uses your upgraded Horse’s HP recovery', 'No groat fare, full boss spoils'],
    nerfs: ['Moderate ambush risk on open roads'],
    badge: 'Balanced'
  },
  {
    id: 'stagecoach',
    name: 'Hire a Stagecoach',
    cost: 35,
    speedMult: 1.28,
    eventChance: 0.25,
    ambushSafe: true,
    buffs: ['Full HP rest + refills 1 Mead & 1 Stamina Tonic', 'Well-Rested: +15 Max HP & +12% stamina regen'],
    nerfs: ['Costs 35 groats', '-15% groats looted from boss'],
    badge: 'Safe & Rested'
  },
  {
    id: 'party_march',
    name: 'March with Whole Party',
    cost: 15,
    speedMult: 0.78,
    eventChance: 0.62,
    ambushSafe: false,
    requiresParty: true,
    buffs: ['Companions start Rallied (+20% HP & Dmg)', 'Free intimidation option vs road bandits'],
    nerfs: ['15g rations • Slower & louder (more events)', '-10% boss groats (shared spoils)'],
    badge: 'Party Buff'
  },
  {
    id: 'solo_scout',
    name: 'Travel Alone (Scout Ahead)',
    cost: 0,
    speedMult: 1.38,
    eventChance: 0.3,
    ambushSafe: true,
    buffs: ['Scout’s Edge: +15% Dmg & +20% Poise', '+25% bonus boss groats • Avoids ambushes'],
    nerfs: ['No companions in next boss fight', '0% road HP recovery'],
    badge: 'High Risk / Reward'
  }
];

export const TRAVEL_MODE_MAP = Object.fromEntries(TRAVEL_MODES.map((m) => [m.id, m]));

export const TRAVEL_EVENTS = [
  {
    id: 'highwaymen_ambush',
    title: 'Cutthroats in the Hollow Way',
    text: 'Four masked brigands step out from behind an overturned oak, billhooks glinting in the rain. “Silver or steel, traveller!”',
    choices: [
      { label: 'Pay the road ransom (-30g)', desc: 'Avoid bloodshed and ride onward.', effect: { gold: -30 }, requiresGold: 30 },
      { label: 'Force your way through', desc: 'Take 16 dmg, steal 25g from a fallen knave.', effect: { hpDelta: -16, gold: 25 } },
      { label: '[Whole Party] Draw arms together', desc: 'Your company intimidates them—gain 35g!', effect: { gold: 35 }, onlyModes: ['party_march'] },
      { label: '[Scout] Slip through the hedgerow', desc: 'Vanish unseen with zero damage.', effect: { roadBuffPoise: 0.1 }, onlyModes: ['solo_scout'] },
      { label: '[Stagecoach] Coachman fires blunderbuss', desc: 'Drive them scattering into the ditch!', effect: { gold: 15 }, onlyModes: ['stagecoach'] }
    ]
  },
  {
    id: 'apothecary_cart',
    title: 'Wandering Apothecary',
    text: 'A herbalist’s cart clinks with dark glass phials smelling of rosemary, honey, and bitter willow bark.',
    choices: [
      { label: 'Buy Stamina Tonic refill (-20g)', desc: 'Refill all Stamina Tonics & +1 Mead Flask.', effect: { gold: -20, refillTonics: 5, refillFlasks: 1 }, requiresGold: 20 },
      { label: 'Trade folklore tales', desc: 'She hands you 1 free Stamina Tonic.', effect: { refillTonics: 1 } }
    ]
  },
  {
    id: 'broken_carriage',
    title: 'Axle-Broken Merchant Wagon',
    text: 'A silk merchant waves desperately beside a snapped cartwheel sinking into the Shire mud.',
    choices: [
      { label: 'Help lift the wheel', desc: 'Spend a little sweat (-8 HP) for 55 groats.', effect: { hpDelta: -8, gold: 55 } },
      { label: 'Ride past quietly', desc: 'Keep your strength for the beast ahead.', effect: { healPct: 0.1 } }
    ]
  },
  {
    id: 'wandering_duelist',
    title: 'Squire of the Crossroads',
    text: 'A young knight rests by a mossy milepost, offering to spar with blunted swords for mutual practice.',
    choices: [
      { label: 'Spar three bouts', desc: 'Lose 12 HP, gain +15% damage & +15% poise next fight.', effect: { hpDelta: -12, roadBuffDmg: 0.15, roadBuffPoise: 0.15 } },
      { label: 'Share flask & tip him', desc: 'Restore 25% HP & refill 1 Stamina Tonic.', effect: { healPct: 0.25, refillTonics: 1 } }
    ]
  },
  {
    id: 'wayside_shrine',
    title: 'Weeping Stone Cross',
    text: 'Pilgrim ribbons flutter around a carved medieval wayside cross overlooking the valley.',
    choices: [
      { label: 'Pray for steadiness', desc: 'Restore 40% HP, +1 Mead & +1 Stamina Tonic.', effect: { healPct: 0.4, refillFlasks: 1, refillTonics: 1 } },
      { label: 'Pocket forgotten silver', desc: 'Gain 40 groats, lose 12 HP.', effect: { gold: 40, hpDelta: -12 } }
    ]
  },
  {
    id: 'bogged_ale_wagon',
    title: 'Spilled Abbey Ale Casks',
    text: 'A runaway monastery dray lies sideways across the ford; warm amber ale splashes over the cobbles.',
    choices: [
      { label: 'Fill your waterskins', desc: 'Refill all Mead Flasks & Stamina Tonics.', effect: { refillFlasks: 6, refillTonics: 5 } },
      { label: 'Salvage brass taps', desc: 'Gain 45 groats.', effect: { gold: 45 } }
    ]
  },
  {
    id: 'dice_wayfarer',
    title: 'Farkle by the Campfire',
    text: 'Two merry drovers rattle carved bone dice on an overturned barrel, waving you over for a quick wager.',
    choices: [
      { label: 'Wager 25 groats', desc: 'Lucky throw! Win 55g (net +30g) or lose 25g.', effect: { gambleGold: { stake: 25, win: 55 } }, requiresGold: 25 },
      { label: 'Warm your boots by the fire', desc: 'Restore 20% HP safely.', effect: { healPct: 0.2 } }
    ]
  },
  {
    id: 'cursed_heath_fog',
    title: 'Sudden Heath Fog',
    text: 'A thick white mist blankets the rutted track, swallowing the sun and muffling hoofbeats.',
    choices: [
      { label: 'Wait calmly for the breeze', desc: 'Refill 1 Stamina Tonic.', effect: { refillTonics: 1 } },
      { label: '[Horse] Trust your steed’s instincts', desc: 'Break clear fast with +10% damage next fight.', effect: { roadBuffDmg: 0.1 }, onlyModes: ['horse'] },
      { label: '[Whole Party] Lock shields & march', desc: 'Steady morale: +20% HP restore.', effect: { healPct: 0.2 }, onlyModes: ['party_march'] }
    ]
  }
];
