export const LONDON_REQUIRED_TROPHIES = 3;

export const TOWNS = [
  {
    id: 'canterbury',
    name: 'Canterbury',
    county: 'Kent',
    tier: 0,
    isHub: true,
    bossId: null,
    mx: 446,
    my: 270,
    neighbors: ['bungay', 'glastonbury', 'windsor'],
    tavern: {
      name: 'The Tabard Inn',
      keeper: 'Harry Bailly',
      note: 'Pilgrims gather beneath oak rafters before taking the road across England.'
    },
    biome: {
      name: 'Cathedral Close',
      floorTiles: ['cobble_plaza', 'flagstone'],
      borderTile: 'grass_rich',
      weather: 'leaves',
      ambient: '#d7e8b2',
      skyTop: '#4e79a8',
      skyBot: '#a7cbe0',
      landmark: 'cathedral_twin',
      props: ['house_row_a', 'house_row_b', 'oak_tree', 'lantern']
    },
    layout: {
      plazaTile: 'cobble_plaza',
      roadTile: 'cobble_road',
      outerTile: 'grass_rich',
      riverSide: 'none',
      wallStyle: 'stone',
      tavernStyle: { rug: 'rug_crimson', label: 'Warm Kentish Oak' },
      skyline: [
        { wx: 5.5, wy: -2.2, id: 'cathedral_twin' },
        { wx: 1.5, wy: -1.8, id: 'house_row_a' },
        { wx: 9.8, wy: -1.8, id: 'house_row_b' },
        { wx: 13.8, wy: -1.4, id: 'windmill' },
        { wx: -1.8, wy: 2.0, id: 'smithy' },
        { wx: -1.8, wy: 6.4, id: 'tavern_inn' },
        { wx: -1.6, wy: 10.6, id: 'oak_tree' },
        { wx: 14.5, wy: 3.2, id: 'stables_barn' },
        { wx: 14.4, wy: 7.5, id: 'market_stall' },
        { wx: 1.4, wy: 1.0, id: 'well' },
        { wx: 12.2, wy: 1.2, id: 'cart' }
      ]
    },
    lore: 'The ancient pilgrimage crossroads of Kent, where every knight swears their oath at the Tabard Inn.'
  },
  {
    id: 'bungay',
    name: 'Bungay',
    county: 'Suffolk',
    tier: 1,
    isHub: false,
    bossId: 'black_shuck',
    mx: 454,
    my: 192,
    neighbors: ['canterbury', 'windsor', 'lincoln', 'northampton'],
    tavern: {
      name: 'The Three Tuns',
      keeper: 'Dame Agnes',
      note: 'Candles burn tall in every window to ward off thunder and howling on the heath.'
    },
    biome: {
      name: 'St Mary’s Churchyard',
      floorTiles: ['flagstone', 'mud'],
      borderTile: 'moor',
      weather: 'rain',
      ambient: '#6f7e9c',
      skyTop: '#1d2233',
      skyBot: '#3f4c69',
      landmark: 'church_flint',
      props: ['gravestone', 'oak_tree', 'house_tudor_a', 'brazier']
    },
    layout: {
      plazaTile: 'flagstone',
      roadTile: 'mud',
      outerTile: 'moor',
      riverSide: 'none',
      wallStyle: 'stone',
      tavernStyle: { rug: 'rug_emerald', label: 'Suffolk Hearth' },
      skyline: [
        { wx: 6.2, wy: -2.0, id: 'church_flint' },
        { wx: 2.0, wy: -1.8, id: 'house_row_a' },
        { wx: 10.4, wy: -1.8, id: 'tavern_inn' },
        { wx: 14.0, wy: -1.3, id: 'windmill' },
        { wx: -1.7, wy: 1.8, id: 'house_tudor_b' },
        { wx: -1.9, wy: 5.5, id: 'cottage_thatch' },
        { wx: -1.6, wy: 9.2, id: 'oak_tree' },
        { wx: -1.4, wy: 12.2, id: 'gravestone' },
        { wx: 14.2, wy: 2.6, id: 'smithy' },
        { wx: 14.5, wy: 6.6, id: 'house_tudor_a' },
        { wx: 14.4, wy: 10.5, id: 'oak_tree' },
        { wx: 1.6, wy: 0.4, id: 'gravestone' },
        { wx: 11.4, wy: 0.4, id: 'gravestone' },
        { wx: 4.1, wy: 0.3, id: 'brazier' },
        { wx: 9.1, wy: 0.3, id: 'brazier' },
        { wx: 1.5, wy: 12.5, id: 'cart' },
        { wx: 12.4, wy: 12.4, id: 'well' }
      ]
    },
    lore: 'In 1577 a great tempest struck St Mary’s Church, and a black hellhound tore down the nave leaving scorch marks on the door.'
  },
  {
    id: 'glastonbury',
    name: 'Glastonbury',
    county: 'Somerset',
    tier: 1,
    isHub: false,
    bossId: 'gwyn_ap_nudd',
    mx: 266,
    my: 266,
    neighbors: ['canterbury', 'windsor', 'hereford'],
    tavern: {
      name: 'The George & Pilgrims',
      keeper: 'Brother Thomas',
      note: 'A stone inn built for tired travellers gazing up at the mist-crowned Tor.'
    },
    biome: {
      name: 'Summit of the Tor',
      floorTiles: ['meadow', 'flagstone'],
      borderTile: 'grass_rich',
      weather: 'mist',
      ambient: '#b2d4c8',
      skyTop: '#335263',
      skyBot: '#8db5b2',
      landmark: 'tor_tower',
      props: ['standing_stone', 'oak_tree', 'cottage_thatch', 'brazier']
    },
    layout: {
      plazaTile: 'flagstone',
      roadTile: 'meadow',
      outerTile: 'grass_rich',
      riverSide: 'none',
      wallStyle: 'hedge',
      tavernStyle: { rug: 'rug_emerald', label: 'Somerset Stone Inn' },
      skyline: [
        { wx: 6.4, wy: -2.2, id: 'tor_tower' },
        { wx: 2.2, wy: -1.7, id: 'cottage_thatch' },
        { wx: 10.2, wy: -1.7, id: 'tavern_inn' },
        { wx: 13.8, wy: -1.2, id: 'oak_tree' },
        { wx: -1.6, wy: 2.0, id: 'standing_stone' },
        { wx: -1.8, wy: 5.8, id: 'house_tudor_b' },
        { wx: -1.6, wy: 9.8, id: 'oak_tree' },
        { wx: 14.3, wy: 2.8, id: 'standing_stone' },
        { wx: 14.3, wy: 6.8, id: 'windmill' },
        { wx: 14.2, wy: 10.8, id: 'cottage_thatch' },
        { wx: 3.4, wy: 0.3, id: 'brazier' },
        { wx: 9.8, wy: 0.3, id: 'brazier' },
        { wx: 1.4, wy: 12.2, id: 'standing_stone' },
        { wx: 12.2, wy: 12.2, id: 'well' }
      ]
    },
    lore: 'Folklore holds the Tor to be a gateway to Annwn, ruled by the antlered king Gwyn ap Nudd and his fairy host.'
  },
  {
    id: 'windsor',
    name: 'Windsor',
    county: 'Berkshire',
    tier: 2,
    isHub: false,
    bossId: 'herne_hunter',
    mx: 332,
    my: 256,
    neighbors: ['canterbury', 'bungay', 'glastonbury', 'hereford', 'lincoln', 'london', 'northampton'],
    tavern: {
      name: 'The Crooked House',
      keeper: 'Master Geoffrey',
      note: 'Its leaning beams groan whenever the horn of the Wild Hunt echoes through Great Park.'
    },
    biome: {
      name: 'Windsor Great Park',
      floorTiles: ['grass_rich', 'meadow'],
      borderTile: 'grass',
      weather: 'leaves',
      ambient: '#98c28a',
      skyTop: '#2e4c3a',
      skyBot: '#77996e',
      landmark: 'castle_keep',
      props: ['herne_oak', 'house_row_b', 'pine_tree', 'brazier']
    },
    layout: {
      plazaTile: 'meadow',
      roadTile: 'cobble_road',
      outerTile: 'grass_rich',
      riverSide: 'none',
      wallStyle: 'hedge',
      tavernStyle: { rug: 'rug_emerald', label: 'Royal Oak Timber' },
      skyline: [
        { wx: 6.2, wy: -2.3, id: 'castle_keep' },
        { wx: 1.8, wy: -1.8, id: 'herne_oak' },
        { wx: 10.6, wy: -1.8, id: 'house_row_b' },
        { wx: 14.0, wy: -1.1, id: 'town_gate' },
        { wx: -1.8, wy: 2.0, id: 'pine_tree' },
        { wx: -1.8, wy: 6.2, id: 'tavern_inn' },
        { wx: -1.6, wy: 10.4, id: 'herne_oak' },
        { wx: 14.3, wy: 3.0, id: 'stables_barn' },
        { wx: 14.3, wy: 7.4, id: 'pine_tree' },
        { wx: 14.2, wy: 10.8, id: 'oak_tree' },
        { wx: 3.8, wy: 0.3, id: 'brazier' },
        { wx: 9.4, wy: 0.3, id: 'brazier' },
        { wx: 1.8, wy: 12.2, id: 'banner_pole' },
        { wx: 11.8, wy: 12.2, id: 'banner_pole' }
      ]
    },
    lore: 'By the gnarled oak beneath Windsor’s battlements rides Herne the Hunter, crowned with stag antlers and leading ghostly hounds.'
  },
  {
    id: 'hereford',
    name: 'Hereford',
    county: 'Herefordshire',
    tier: 2,
    isHub: false,
    bossId: 'mordiford_wyvern',
    mx: 268,
    my: 204,
    neighbors: ['glastonbury', 'windsor', 'lincoln', 'york', 'northampton'],
    tavern: {
      name: 'The Black Lion',
      keeper: 'Margery of Wye',
      note: 'Cider flows free for anyone brave enough to walk the Wye bank after sundown.'
    },
    biome: {
      name: 'River Wye Bridge',
      floorTiles: ['cobble_road', 'bridge'],
      borderTile: 'water0',
      weather: 'spark',
      ambient: '#c8d6a3',
      skyTop: '#3a5870',
      skyBot: '#94ad99',
      landmark: 'guildhall',
      props: ['house_row_a', 'market_stall', 'cart', 'brazier']
    },
    layout: {
      plazaTile: 'cobble_road',
      roadTile: 'bridge',
      outerTile: 'grass_rich',
      riverSide: 'east',
      wallStyle: 'stone',
      tavernStyle: { rug: 'rug_crimson', label: 'Marcher Cider Hall' },
      skyline: [
        { wx: 5.8, wy: -2.1, id: 'guildhall' },
        { wx: 1.6, wy: -1.7, id: 'house_row_a' },
        { wx: 10.6, wy: -1.7, id: 'market_stall' },
        { wx: -1.8, wy: 1.8, id: 'smithy' },
        { wx: -1.9, wy: 5.6, id: 'house_tudor_a' },
        { wx: -1.6, wy: 9.8, id: 'tavern_inn' },
        { wx: 14.8, wy: 2.2, id: 'oak_tree' },
        { wx: 14.8, wy: 7.4, id: 'windmill' },
        { wx: 14.8, wy: 11.2, id: 'cottage_thatch' },
        { wx: 3.4, wy: 0.3, id: 'brazier' },
        { wx: 9.8, wy: 0.3, id: 'brazier' },
        { wx: 1.5, wy: 12.2, id: 'cart' },
        { wx: 12.0, wy: 12.2, id: 'market_stall' }
      ]
    },
    lore: 'A green winged wyvern once haunted Mordiford near Hereford, drinking from the River Wye until a condemned prisoner slew it.'
  },
  {
    id: 'lincoln',
    name: 'Lincoln',
    county: 'Lincolnshire',
    tier: 3,
    isHub: false,
    bossId: 'lincoln_imp',
    mx: 368,
    my: 150,
    neighbors: ['bungay', 'windsor', 'hereford', 'york', 'durham', 'london', 'northampton'],
    tavern: {
      name: 'The Wig & Mitre',
      keeper: 'Alderman Hugh',
      note: 'Perched atop Steep Hill with views over the cathedral roof and stone angels.'
    },
    biome: {
      name: 'Cathedral Close',
      floorTiles: ['cathedral', 'cobble_plaza'],
      borderTile: 'cobble_road',
      weather: 'dust',
      ambient: '#d2c9b8',
      skyTop: '#32364d',
      skyBot: '#747187',
      landmark: 'cathedral_twin',
      props: ['pillar', 'house_row_b', 'brazier', 'banner_pole']
    },
    layout: {
      plazaTile: 'cathedral',
      roadTile: 'cobble_plaza',
      outerTile: 'cobble_road',
      riverSide: 'none',
      wallStyle: 'stone',
      tavernStyle: { rug: 'rug_royal', label: 'Steep Hill Cloister' },
      skyline: [
        { wx: 6.2, wy: -2.4, id: 'cathedral_twin' },
        { wx: 1.6, wy: -1.8, id: 'town_gate' },
        { wx: 10.8, wy: -1.8, id: 'house_row_b' },
        { wx: -1.7, wy: 1.8, id: 'pillar' },
        { wx: -1.9, wy: 5.6, id: 'house_row_a' },
        { wx: -1.7, wy: 9.8, id: 'tavern_inn' },
        { wx: 14.3, wy: 2.2, id: 'guildhall' },
        { wx: 14.3, wy: 7.0, id: 'house_tudor_b' },
        { wx: 14.2, wy: 11.0, id: 'smithy' },
        { wx: 2.2, wy: 0.4, id: 'pillar' },
        { wx: 11.2, wy: 0.4, id: 'pillar' },
        { wx: 4.0, wy: 0.3, id: 'brazier' },
        { wx: 9.4, wy: 0.3, id: 'brazier' },
        { wx: 1.6, wy: 12.2, id: 'well' },
        { wx: 12.0, wy: 12.2, id: 'banner_pole' }
      ]
    },
    lore: 'Sent to vex the Bishop, a mischievous stone imp capered through Lincoln Cathedral until an angel turned him to rock upon the choir pillar.'
  },
  {
    id: 'york',
    name: 'York',
    county: 'North Yorkshire',
    tier: 3,
    isHub: false,
    bossId: 'ninth_centurion',
    mx: 332,
    my: 100,
    neighbors: ['hereford', 'lincoln', 'durham'],
    tavern: {
      name: 'The Golden Fleece',
      keeper: 'Mistress Eleanor',
      note: 'Built beside timber jetties above old Eboracum, where Roman boots still march beneath the floor.'
    },
    biome: {
      name: 'Minster Yard',
      floorTiles: ['cobble_plaza', 'flagstone'],
      borderTile: 'moor',
      weather: 'mist',
      ambient: '#98c7c4',
      skyTop: '#243542',
      skyBot: '#567882',
      landmark: 'cathedral_twin',
      props: ['house_row_a', 'house_row_b', 'pillar', 'brazier']
    },
    layout: {
      plazaTile: 'cobble_plaza',
      roadTile: 'flagstone',
      outerTile: 'moor',
      riverSide: 'none',
      wallStyle: 'stone',
      tavernStyle: { rug: 'rug_royal', label: 'Shambles Timber' },
      skyline: [
        { wx: 6.2, wy: -2.4, id: 'cathedral_twin' },
        { wx: 1.6, wy: -1.8, id: 'house_row_a' },
        { wx: 10.6, wy: -1.8, id: 'house_row_b' },
        { wx: 14.0, wy: -1.2, id: 'town_gate' },
        { wx: -1.8, wy: 2.0, id: 'town_gate' },
        { wx: -1.8, wy: 6.4, id: 'house_row_b' },
        { wx: -1.6, wy: 10.6, id: 'tavern_inn' },
        { wx: 14.3, wy: 2.6, id: 'smithy' },
        { wx: 14.3, wy: 7.0, id: 'house_tudor_a' },
        { wx: 14.2, wy: 11.0, id: 'cart' },
        { wx: 1.8, wy: 0.4, id: 'pillar' },
        { wx: 11.4, wy: 0.4, id: 'pillar' },
        { wx: 4.1, wy: 0.3, id: 'brazier' },
        { wx: 9.2, wy: 0.3, id: 'brazier' },
        { wx: 1.6, wy: 12.2, id: 'banner_pole' },
        { wx: 12.0, wy: 12.2, id: 'banner_pole' }
      ]
    },
    lore: 'Legions of the vanished Ninth marched out of Roman York into mist and legend—and their ghostly centurion still holds the cobbles.'
  },
  {
    id: 'durham',
    name: 'Durham',
    county: 'County Durham',
    tier: 3,
    isHub: false,
    bossId: 'lambton_worm',
    mx: 306,
    my: 58,
    neighbors: ['lincoln', 'york'],
    tavern: {
      name: 'The Dun Cow',
      keeper: 'Cuthbert the Elder',
      note: 'A warm haven beside the winding River Wear where northern smiths forge spiked mail.'
    },
    biome: {
      name: 'River Wear Cliffs',
      floorTiles: ['flagstone', 'moor'],
      borderTile: 'water0',
      weather: 'rain',
      ambient: '#8fb5a8',
      skyTop: '#223138',
      skyBot: '#547370',
      landmark: 'castle_keep',
      props: ['pine_tree', 'standing_stone', 'smithy', 'brazier']
    },
    layout: {
      plazaTile: 'flagstone',
      roadTile: 'moor',
      outerTile: 'grass_rich',
      riverSide: 'west',
      wallStyle: 'stone',
      tavernStyle: { rug: 'rug_emerald', label: 'Wearside Forge' },
      skyline: [
        { wx: 6.2, wy: -2.3, id: 'castle_keep' },
        { wx: 1.8, wy: -1.7, id: 'cathedral_twin' },
        { wx: 10.6, wy: -1.7, id: 'smithy' },
        { wx: 14.0, wy: -1.2, id: 'pine_tree' },
        { wx: -2.2, wy: 2.2, id: 'pine_tree' },
        { wx: -2.2, wy: 6.8, id: 'cottage_thatch' },
        { wx: -2.1, wy: 10.8, id: 'standing_stone' },
        { wx: 14.3, wy: 2.8, id: 'tavern_inn' },
        { wx: 14.3, wy: 7.4, id: 'house_tudor_b' },
        { wx: 14.2, wy: 11.2, id: 'pine_tree' },
        { wx: 3.6, wy: 0.3, id: 'brazier' },
        { wx: 9.8, wy: 0.3, id: 'brazier' },
        { wx: 1.5, wy: 12.2, id: 'well' },
        { wx: 12.0, wy: 12.2, id: 'cart' }
      ]
    },
    lore: 'Young John Lambton fished a monstrous worm from the Wear; it grew immense, coiling seven times around Penshaw Hill.'
  },
  {
    id: 'northampton',
    name: 'Northampton',
    county: 'Northamptonshire',
    tier: 2,
    isHub: false,
    bossId: 'delapre_crusader',
    mx: 336,
    my: 196,
    neighbors: ['windsor', 'hereford', 'lincoln', 'bungay'],
    tavern: {
      name: 'The Thomas à Becket',
      keeper: 'Master Simon',
      note: 'Cobblers and scarred veterans murmur over dark ale whenever the rain batters the Round Church.'
    },
    biome: {
      name: 'The Drowned Round Church',
      floorTiles: ['flagstone', 'battle_mud'],
      borderTile: 'mud',
      weather: 'rain',
      ambient: '#8ca0a8',
      skyTop: '#1c222e',
      skyBot: '#465166',
      landmark: 'church_flint',
      props: ['ruined_tower', 'weapon_grave', 'candelabra', 'banner_pole']
    },
    layout: {
      plazaTile: 'flagstone',
      roadTile: 'battle_mud',
      outerTile: 'moor',
      riverSide: 'none',
      wallStyle: 'stone',
      tavernStyle: { rug: 'rug_crimson', label: 'Midlands Cordwainer Hall' },
      skyline: [
        { wx: 6.4, wy: -1.9, id: 'stained_glass_wall' },
        { wx: 2.0, wy: -1.6, id: 'ruined_tower' },
        { wx: 11.2, wy: -1.6, id: 'ruined_tower' },
        { wx: -1.6, wy: 2.0, id: 'broken_catapult' },
        { wx: 14.3, wy: 2.0, id: 'wooden_palisade' },
        { wx: 1.6, wy: 12.6, id: 'brazier' },
        { wx: 12.0, wy: 12.6, id: 'brazier' }
      ]
    },
    lore: 'Site of Thomas Becket’s fiery 1164 trial and the rain-soaked 1460 Battle of Northampton. Beneath the rare Norman Round Church walks a drowned Crusader.'
  },
  {
    id: 'london',
    name: 'London',
    county: 'City of London',
    tier: 4,
    isHub: false,
    isFinal: true,
    bossId: 'gogmagog',
    mx: 398,
    my: 226,
    neighbors: ['windsor', 'lincoln'],
    tavern: {
      name: 'The Old Cheshire Cheese',
      keeper: 'Alderman Fitzalan',
      note: 'Beneath the smoke of Guildhall and Thameside wharves, the realm awaits its champion.'
    },
    biome: {
      name: 'Guildhall Square',
      floorTiles: ['cobble_plaza', 'cathedral'],
      borderTile: 'water0',
      weather: 'embers',
      ambient: '#f0b878',
      skyTop: '#2e1b1f',
      skyBot: '#824634',
      landmark: 'guildhall',
      props: ['house_row_a', 'house_row_b', 'town_gate', 'brazier']
    },
    layout: {
      plazaTile: 'cobble_plaza',
      roadTile: 'cathedral',
      outerTile: 'cobble_road',
      riverSide: 'south',
      wallStyle: 'stone',
      tavernStyle: { rug: 'rug_royal', label: 'Thameside Grand Hall' },
      skyline: [
        { wx: 6.2, wy: -2.4, id: 'guildhall' },
        { wx: 1.6, wy: -1.9, id: 'castle_keep' },
        { wx: 10.8, wy: -1.9, id: 'house_row_a' },
        { wx: 14.2, wy: -1.2, id: 'town_gate' },
        { wx: -1.8, wy: 1.8, id: 'house_row_b' },
        { wx: -1.8, wy: 5.8, id: 'tavern_inn' },
        { wx: -1.8, wy: 9.8, id: 'market_stall' },
        { wx: 14.3, wy: 2.2, id: 'house_row_a' },
        { wx: 14.3, wy: 6.2, id: 'smithy' },
        { wx: 14.3, wy: 10.2, id: 'house_row_b' },
        { wx: 2.0, wy: 0.3, id: 'banner_pole' },
        { wx: 11.4, wy: 0.3, id: 'banner_pole' },
        { wx: 4.0, wy: 0.3, id: 'brazier' },
        { wx: 9.4, wy: 0.3, id: 'brazier' },
        { wx: 1.6, wy: 12.1, id: 'brazier' },
        { wx: 12.0, wy: 12.1, id: 'brazier' }
      ]
    },
    lore: 'Ancient chronicles name Gogmagog the last great giant of Albion, chained beside London’s Guildhall to guard the realm against unworthy kings.'
  }
];

export const TOWN_MAP = Object.fromEntries(TOWNS.map((t) => [t.id, t]));

export function getTownById(id) {
  return TOWN_MAP[id] || null;
}
