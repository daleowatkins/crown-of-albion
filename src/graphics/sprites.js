import {
  createPixelCanvas,
  drawIsoTile,
  drawIsoBox,
  drawIsoRoof,
  drawWindow,
  drawPoly,
  px,
  dot,
  seededRand,
  tintCanvas
} from './pixel.js';
import { ARMOURS, WEAPONS, HORSES } from '../data/upgrades.js';
import {
  bakeHdKnight,
  bakeHdHorse,
  bakeHdCompanion,
  bakeHdNpc,
  bakeHdBoss,
  createHdBossTints,
  drawHdSprite
} from './hdCharacters.js';

function bakeTiles() {
  const tileSpecs = {
    grass: { pal: ['#36472c', '#405434', '#4b613c', '#26331f'], depth: 3, edge: '#1b2416' },
    grass_rich: { pal: ['#314228', '#3a4f30', '#455c38', '#222e1b'], depth: 3, edge: '#171f13' },
    meadow: { pal: ['#3d4d2f', '#475936', '#59633e', '#2c3822'], depth: 3, edge: '#1d2616' },
    cobble: { pal: ['#5c5854', '#6b6661', '#7a746e', '#403d3a'], depth: 3, edge: '#262422', border: '#383532' },
    cobble_plaza: { pal: ['#6b655d', '#787168', '#877f75', '#4f4a44'], depth: 3, edge: '#332f2b', border: '#47423c' },
    cobble_road: { pal: ['#544f4a', '#635d57', '#706a63', '#3b3733'], depth: 3, edge: '#24211f', border: '#36322e' },
    flagstone: { pal: ['#565a63', '#636873', '#737885', '#3c3f47'], depth: 3, edge: '#23252b', border: '#31343d' },
    mud: { pal: ['#473729', '#544231', '#3b2d21', '#2b2017'], depth: 3, edge: '#1f1710' },
    bridge: { pal: ['#69543d', '#786147', '#574531', '#403324'], depth: 4, edge: '#261d14', border: '#362a1d' },
    water0: { pal: ['#21455c', '#295470', '#3d708c', '#183345'], depth: 2, edge: '#122633' },
    water1: { pal: ['#254b63', '#31607d', '#49809c', '#1b384a'], depth: 2, edge: '#122633' },
    moor: { pal: ['#3c4236', '#474d3d', '#4f4a40', '#2c3027'], depth: 3, edge: '#1d211a' },
    cathedral: { pal: ['#70695e', '#80786c', '#91887a', '#524d44'], depth: 3, edge: '#332f2a', border: '#454038' },
    plank_floor: { pal: ['#4f3522', '#5e4029', '#422c1b', '#332114'], depth: 4, edge: '#1f140c', border: '#2e1e12' },
    hearth_tile: { pal: ['#3b383d', '#47434a', '#544f57', '#2b292e'], depth: 4, edge: '#1a181c', border: '#262329' },
    rug_crimson: { pal: ['#661d20', '#7a2327', '#943530', '#451215'], depth: 4, edge: '#2b0b0d', border: '#a88132' },
    rug_emerald: { pal: ['#214732', '#29593f', '#367050', '#163323'], depth: 4, edge: '#0f2418', border: '#a88132' },
    rug_royal: { pal: ['#243559', '#2e4470', '#3d588f', '#18243d'], depth: 4, edge: '#101829', border: '#c49837' },
    nave_stone: { pal: ['#40424d', '#4c4f5c', '#5a5e6e', '#2d2f38'], depth: 4, edge: '#1a1b21', border: '#282a33' },
    nave_carpet: { pal: ['#5c141b', '#6e1922', '#82232c', '#3d0c11'], depth: 4, edge: '#24070a', border: '#a87d2e' },
    tor_grass: { pal: ['#2d4d40', '#375c4d', '#466e5c', '#20382e'], depth: 4, edge: '#14241e' },
    battle_mud: { pal: ['#3b2c20', '#473628', '#2e2219', '#211811'], depth: 4, edge: '#140e0a' },
    roman_mosaic: { pal: ['#85745d', '#96846a', '#783c2e', '#5e5141'], depth: 4, edge: '#3d3428', border: '#4f4435' },
    cave_rock: { pal: ['#2c303d', '#363b4a', '#43495c', '#1e212b'], depth: 5, edge: '#11131a', border: '#242733' },
    cave_water0: { pal: ['#123340', '#184454', '#2b7d82', '#0c232b'], depth: 2, edge: '#07171c' },
    cave_water1: { pal: ['#163c4a', '#1d4f61', '#3aa3a3', '#0e2833'], depth: 2, edge: '#07171c' },
    guildhall_gold: { pal: ['#29262e', '#36313d', '#a88132', '#1a181f'], depth: 4, edge: '#0f0e12', border: '#9c762a' },
    burnt_cobble: { pal: ['#332d2b', '#403836', '#4f4643', '#211d1c'], depth: 4, edge: '#12100f', border: '#1f1b1a' }
  };

  const tiles = {};
  Object.entries(tileSpecs).forEach(([key, spec], i) => {
    tiles[key] = createPixelCanvas(32, 20, (ctx) => {
      drawIsoTile(ctx, 0, 0, spec.pal, (i + 1) * 97, spec.depth, spec.edge, spec.border || null);
      if (key === 'meadow') {
        dot(ctx, 11, 6, '#f2d96b');
        dot(ctx, 21, 9, '#f2e8dc');
        dot(ctx, 15, 11, '#f2d96b');
      } else if (key === 'grass_rich') {
        px(ctx, 9, 6, 1, 2, '#3d702c');
        px(ctx, 10, 7, 1, 1, '#98d16d');
        px(ctx, 20, 9, 1, 2, '#3d702c');
        px(ctx, 21, 10, 1, 1, '#98d16d');
      } else if (key === 'cobble' || key === 'cobble_plaza' || key === 'flagstone' || key === 'cobble_road') {
        px(ctx, 10, 7, 4, 1, 'rgba(30,26,28,0.3)');
        px(ctx, 18, 9, 4, 1, 'rgba(30,26,28,0.3)');
        px(ctx, 14, 4, 4, 1, 'rgba(255,255,255,0.2)');
      } else if (key === 'plank_floor') {
        px(ctx, 7, 7, 18, 1, 'rgba(42,26,14,0.38)');
        px(ctx, 11, 11, 10, 1, 'rgba(42,26,14,0.38)');
        px(ctx, 12, 4, 8, 1, 'rgba(255,220,170,0.16)');
      } else if (key.startsWith('rug_')) {
        px(ctx, 12, 7, 8, 2, '#f0be4a');
        px(ctx, 14, 6, 4, 4, '#241717');
        dot(ctx, 15, 7, '#f8d87a');
        dot(ctx, 16, 8, '#f8d87a');
      } else if (key === 'water0' || key === 'water1') {
        const off = key === 'water1' ? 2 : 0;
        px(ctx, 10 + off, 7, 5, 1, '#a9e0f5');
        px(ctx, 17 - off, 10, 4, 1, '#a9e0f5');
      } else if (key === 'cave_water0' || key === 'cave_water1') {
        const off = key === 'cave_water1' ? 2 : 0;
        px(ctx, 9 + off, 7, 5, 1, '#6ef0ea');
        px(ctx, 16 - off, 10, 5, 1, '#3ec7c4');
      } else if (key === 'nave_carpet') {
        px(ctx, 13, 6, 6, 4, '#cfa03c');
        px(ctx, 14, 7, 4, 2, '#57131b');
      } else if (key === 'roman_mosaic') {
        px(ctx, 11, 6, 10, 4, '#9e4c3b');
        px(ctx, 13, 7, 6, 2, '#e3d4b5');
        dot(ctx, 15, 7, '#6b3528');
      } else if (key === 'burnt_cobble') {
        dot(ctx, 12, 7, '#ff7b2e');
        dot(ctx, 20, 9, '#ffd05c');
        px(ctx, 8, 9, 5, 1, 'rgba(18,12,12,0.55)');
      } else if (key === 'guildhall_gold') {
        px(ctx, 12, 6, 8, 4, '#c49837');
        px(ctx, 14, 7, 4, 2, '#3c3842');
        dot(ctx, 15, 7, '#ffe88a');
      } else if (key === 'tor_grass') {
        dot(ctx, 10, 7, '#a8f0d8');
        dot(ctx, 21, 9, '#e6f5b8');
      } else if (key === 'battle_mud') {
        px(ctx, 9, 7, 6, 1, '#2b2017');
        px(ctx, 17, 10, 5, 1, '#2b2017');
      } else if (key === 'cave_rock') {
        dot(ctx, 11, 6, '#7098a8');
        dot(ctx, 20, 10, '#628594');
      }
    });
  });
  return tiles;
}

function bakeBuildings() {
  const b = {};

  // Classic TheoTown Tudor house A (terracotta roof)
  b.house_tudor_a = createPixelCanvas(36, 44, (ctx) => {
    drawIsoBox(ctx, 18, 40, 12, 6, 13, '#d9ccb2', '#efe4ce', '#c9baa0');
    px(ctx, 10, 29, 1, 8, '#4a3121');
    px(ctx, 14, 31, 1, 8, '#4a3121');
    px(ctx, 21, 30, 1, 8, '#3b2518');
    px(ctx, 25, 28, 1, 8, '#3b2518');
    drawIsoRoof(ctx, 18, 27, 13, 6, 10, '#c45a3d', '#8e3c28', '#d9ccb2');
    px(ctx, 21, 33, 3, 5, '#4a2e1d');
    drawWindow(ctx, 10, 31, '#ffd46e');
    drawWindow(ctx, 25, 29, '#ffd46e');
    drawIsoBox(ctx, 22, 16, 2, 1, 5, '#9b918c', '#807672', '#5e5652');
  });

  // Tudor house B (slate blue roof)
  b.house_tudor_b = createPixelCanvas(36, 46, (ctx) => {
    drawIsoBox(ctx, 18, 42, 12, 6, 16, '#d9ccb2', '#f2e8d5', '#c8bba1');
    drawIsoBox(ctx, 18, 33, 13, 6, 8, '#d9ccb2', '#e8dac0', '#bcae94');
    px(ctx, 9, 27, 1, 6, '#422c1d');
    px(ctx, 14, 29, 1, 6, '#422c1d');
    px(ctx, 22, 28, 1, 6, '#362216');
    drawIsoRoof(ctx, 18, 25, 13, 6, 10, '#5a6e82', '#3c4b59', '#dfd2b8');
    drawWindow(ctx, 10, 29, '#ffd46e');
    drawWindow(ctx, 23, 28, '#ffd46e');
    drawWindow(ctx, 11, 35, '#ffbe55');
    px(ctx, 22, 36, 3, 5, '#4a2f1e');
  });

  // Dense two-gable medieval terraced townhouse row A
  b.house_row_a = createPixelCanvas(48, 56, (ctx) => {
    drawIsoBox(ctx, 18, 46, 11, 5, 16, '#d8c9ad', '#f0e4cc', '#c7b89c');
    drawIsoBox(ctx, 18, 36, 12, 6, 9, '#d8c9ad', '#f5ebd6', '#c2b295');
    drawIsoRoof(ctx, 18, 27, 12, 6, 11, '#bf5236', '#8a3622', '#e3d5b8');
    drawWindow(ctx, 10, 31, '#ffd46e');
    drawWindow(ctx, 15, 33, '#ffd46e');
    drawWindow(ctx, 22, 31, '#ffb84d');
    drawIsoBox(ctx, 30, 52, 11, 5, 18, '#d4c8b4', '#e8dcc6', '#bfb29c');
    drawIsoBox(ctx, 30, 41, 12, 6, 10, '#d4c8b4', '#f2e8d4', '#b8ab95');
    drawIsoRoof(ctx, 30, 31, 12, 6, 12, '#4d6175', '#344252', '#ddd1ba');
    drawWindow(ctx, 23, 36, '#ffd46e');
    drawWindow(ctx, 34, 34, '#ffd46e');
    px(ctx, 27, 44, 3, 6, '#4a2f1c');
    px(ctx, 13, 40, 3, 5, '#4a2f1c');
    // Flower box accent
    px(ctx, 22, 39, 4, 2, '#5c3c24');
    dot(ctx, 23, 38, '#e85d5d');
    dot(ctx, 25, 38, '#f5d45e');
    drawIsoBox(ctx, 21, 17, 2, 1, 6, '#9c928c', '#807672', '#5c5450');
  });

  // Terraced townhouse row B (green-slate & golden ochre)
  b.house_row_b = createPixelCanvas(48, 56, (ctx) => {
    drawIsoBox(ctx, 17, 47, 11, 5, 17, '#e3d0a8', '#f5e4be', '#c9b68c');
    drawIsoRoof(ctx, 17, 30, 12, 6, 11, '#4c6e58', '#334d3d', '#e6d4ad');
    drawWindow(ctx, 10, 34, '#ffd46e');
    drawWindow(ctx, 20, 35, '#ffbe55');
    drawIsoBox(ctx, 31, 52, 12, 6, 20, '#d9ccb2', '#f0e5ce', '#c2b49a');
    drawIsoRoof(ctx, 31, 32, 13, 6, 12, '#a34636', '#702d22', '#dfd2b8');
    px(ctx, 24, 34, 1, 14, '#472c1c');
    px(ctx, 36, 33, 1, 14, '#382215');
    drawWindow(ctx, 26, 36, '#ffd46e');
    drawWindow(ctx, 32, 38, '#ffd46e');
    drawWindow(ctx, 37, 35, '#ffae42');
    px(ctx, 32, 45, 3, 6, '#422818');
    drawIsoBox(ctx, 33, 19, 2, 1, 6, '#9e9590', '#827873', '#5c5450');
  });

  // Grand Guildhall (London / Hereford / Lincoln)
  b.guildhall = createPixelCanvas(58, 68, (ctx) => {
    drawIsoBox(ctx, 29, 62, 21, 10, 22, '#d9cfb8', '#ebe2cd', '#b8ae98');
    drawIsoRoof(ctx, 29, 40, 22, 10, 14, '#4f6275', '#34414f', '#dfd4bc');
    // Ornate gable front turret
    drawIsoBox(ctx, 29, 42, 7, 3, 16, '#e3dac5', '#f2ead6', '#bdb29c');
    drawPoly(ctx, [[22, 26], [36, 26], [29, 8]], '#b84b39', '#1b1620');
    px(ctx, 29, 4, 1, 5, '#f5c242');
    px(ctx, 27, 6, 5, 1, '#f5c242');
    // Arched hall windows
    drawWindow(ctx, 14, 48, '#ffd970');
    drawWindow(ctx, 20, 51, '#ffd970');
    drawWindow(ctx, 37, 50, '#ffd970');
    drawWindow(ctx, 43, 47, '#ffd970');
    // Grand oak entrance + heraldic shield
    px(ctx, 26, 53, 6, 8, '#3d2415');
    px(ctx, 27, 45, 5, 5, '#b8322c');
    px(ctx, 28, 46, 3, 3, '#f5c242');
    drawIsoBox(ctx, 15, 29, 2, 1, 7, '#a69c94', '#8a807a', '#615a55');
    drawIsoBox(ctx, 43, 29, 2, 1, 7, '#a69c94', '#8a807a', '#615a55');
  });

  // Fortified medieval town gate
  b.town_gate = createPixelCanvas(52, 58, (ctx) => {
    drawIsoBox(ctx, 15, 52, 8, 4, 28, '#bab4a8', '#ccc6ba', '#8f8a80');
    drawIsoBox(ctx, 37, 52, 8, 4, 28, '#bab4a8', '#ccc6ba', '#8f8a80');
    drawIsoBox(ctx, 26, 49, 10, 5, 18, '#aba59a', '#bab4a8', '#827d73');
    // Archway & portcullis
    px(ctx, 21, 38, 10, 12, '#1b1620');
    for (let x = 23; x <= 29; x += 2) px(ctx, x, 39, 1, 10, '#59504a');
    px(ctx, 21, 42, 10, 1, '#59504a');
    // Battlements
    for (let x = 8; x <= 42; x += 6) px(ctx, x, 20, 3, 4, '#d1cbc0');
    // Twin banners
    px(ctx, 15, 10, 1, 10, '#3b281c');
    px(ctx, 16, 10, 6, 4, '#c43131');
    px(ctx, 37, 10, 1, 10, '#3b281c');
    px(ctx, 38, 10, 6, 4, '#f0be4a');
  });

  // Village Smithy with glowing forge hearth
  b.smithy = createPixelCanvas(42, 46, (ctx) => {
    drawIsoBox(ctx, 21, 42, 14, 7, 13, '#9c948a', '#b5ada2', '#807970');
    drawIsoRoof(ctx, 21, 29, 15, 7, 10, '#5c5450', '#3d3735', '#9e968c');
    // Open glowing furnace alcove
    px(ctx, 11, 32, 7, 7, '#211614');
    px(ctx, 12, 34, 5, 5, '#e85d2e');
    px(ctx, 13, 35, 3, 3, '#ffd45e');
    // Massive brick chimney
    drawIsoBox(ctx, 29, 25, 4, 2, 13, '#8f7d75', '#786760', '#544742');
    // Little anvil outside
    px(ctx, 27, 36, 5, 3, '#3c4047');
    px(ctx, 26, 35, 7, 1, '#68707a');
  });

  // Wooden Stables Barn
  b.stables_barn = createPixelCanvas(44, 44, (ctx) => {
    drawIsoBox(ctx, 22, 40, 15, 7, 13, '#9c6f44', '#b38152', '#7d5634');
    drawIsoRoof(ctx, 22, 27, 16, 7, 11, '#855834', '#593a21', '#a67549');
    // Wide stable door + hayloft
    px(ctx, 24, 31, 8, 9, '#3d2414');
    px(ctx, 25, 32, 6, 7, '#5c3921');
    px(ctx, 11, 30, 5, 4, '#d9b54c'); // hay bale
    px(ctx, 12, 22, 4, 3, '#2b1b12');
    px(ctx, 13, 23, 2, 2, '#f0cc60');
  });

  // Medieval post windmill (tower body; blades rotate dynamically!)
  b.windmill = createPixelCanvas(42, 60, (ctx) => {
    drawIsoBox(ctx, 21, 56, 11, 5, 8, '#a69e92', '#bdb5a8', '#878075');
    drawPoly(ctx, [[12, 50], [16, 18], [26, 18], [30, 50]], '#d9ccb2', '#1b1620');
    drawPoly(ctx, [[21, 50], [21, 18], [26, 18], [30, 50]], '#bcae94', '#1b1620');
    drawPoly(ctx, [[14, 18], [21, 8], [28, 18]], '#7d4c32', '#1b1620');
    drawWindow(ctx, 19, 32, '#ffd46e');
    px(ctx, 19, 44, 4, 6, '#4a2f1d');
  });

  b.windmill_blades = createPixelCanvas(46, 46, (ctx) => {
    const c = 23;
    // Cross spars
    px(ctx, c - 1, 2, 2, 42, '#4a2e1a');
    px(ctx, 2, c - 1, 42, 2, '#4a2e1a');
    // Canvas sails
    px(ctx, c + 1, 4, 5, 16, '#f2e8cf');
    px(ctx, c - 6, 26, 5, 16, '#f2e8cf');
    px(ctx, 4, c - 6, 16, 5, '#e8dcc0');
    px(ctx, 26, c + 1, 16, 5, '#e8dcc0');
    // Hub
    px(ctx, c - 2, c - 2, 4, 4, '#2b1b12');
  });

  // Village stone well
  b.well = createPixelCanvas(22, 28, (ctx) => {
    drawIsoBox(ctx, 11, 25, 7, 3, 7, '#5c91ba', '#9c968e', '#75706a');
    px(ctx, 5, 12, 2, 10, '#593b24');
    px(ctx, 15, 12, 2, 10, '#593b24');
    drawIsoRoof(ctx, 11, 13, 8, 4, 6, '#b85037', '#823422', '#593b24');
  });

  // Wooden merchant cart
  b.cart = createPixelCanvas(28, 22, (ctx) => {
    drawIsoBox(ctx, 14, 17, 9, 4, 6, '#b58755', '#9e7244', '#704f2d');
    // Barrels & sack
    px(ctx, 9, 9, 4, 5, '#7a5230');
    px(ctx, 14, 8, 5, 6, '#dfd0b4');
    // Spoked wheels
    ctx.fillStyle = '#2b1c12';
    ctx.fillRect(6, 15, 5, 5);
    ctx.fillRect(17, 15, 5, 5);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(7, 16, 3, 3);
    ctx.fillRect(18, 16, 3, 3);
  });

  // Animated Fire Brazier (2 frames)
  for (let f = 0; f < 2; f++) {
    b[`brazier${f}`] = createPixelCanvas(18, 28, (ctx) => {
      px(ctx, 5, 22, 8, 3, '#332f33');
      px(ctx, 7, 13, 4, 10, '#292529');
      px(ctx, 4, 11, 10, 4, '#3d373b');
      // Flames
      px(ctx, 5, 7 + f, 8, 5, '#e85d2e');
      px(ctx, 6, 4 + (1 - f), 6, 6, '#ffae3b');
      px(ctx, 8, 2 + f, 2, 4, '#fff29c');
    });
  }

  // Massive gnarled Herne's Oak (Windsor)
  b.herne_oak = createPixelCanvas(46, 58, (ctx) => {
    px(ctx, 18, 30, 10, 22, '#47301e');
    px(ctx, 15, 44, 16, 9, '#382516');
    const clusters = [
      [23, 22, 16, '#234721'],
      [12, 24, 11, '#2f5e2c'],
      [34, 23, 11, '#1d3b1c'],
      [22, 14, 13, '#3f7a38'],
      [27, 12, 8, '#589c45']
    ];
    for (const [cx, cy, r, col] of clusters) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Hanging eerie lantern
    px(ctx, 29, 32, 1, 6, '#1b1620');
    px(ctx, 28, 38, 3, 4, '#a8f078');
  });

  // Low isometric stone parapet wall (NW and NE orientation)
  b.stone_wall_nw = createPixelCanvas(32, 24, (ctx) => {
    drawIsoBox(ctx, 16, 20, 14, 7, 8, '#bdb6a8', '#a8a296', '#7d7870');
    px(ctx, 9, 10, 4, 3, '#cfc8ba');
    px(ctx, 19, 15, 4, 3, '#bdb6a8');
  });
  b.hedge_nw = createPixelCanvas(32, 24, (ctx) => {
    drawIsoBox(ctx, 16, 20, 14, 7, 7, '#4f8f41', '#3b7031', '#295222');
    dot(ctx, 12, 11, '#f2d96b');
    dot(ctx, 21, 14, '#f2e8dc');
  });
  b.banner_pole = createPixelCanvas(16, 38, (ctx) => {
    px(ctx, 6, 33, 5, 3, '#474340');
    px(ctx, 8, 5, 2, 29, '#593b24');
    px(ctx, 10, 7, 5, 11, '#c43131');
    px(ctx, 11, 9, 3, 3, '#f5c242');
    dot(ctx, 8, 4, '#f5c242');
  });

  // Thatched cottage
  b.cottage_thatch = createPixelCanvas(32, 34, (ctx) => {
    drawIsoBox(ctx, 16, 31, 10, 5, 10, '#d8c9a8', '#e8dcc0', '#bfb092');
    drawIsoRoof(ctx, 16, 21, 11, 5, 9, '#d6b25c', '#a38239', '#c29e4c');
    drawWindow(ctx, 10, 24, '#ffd870');
    px(ctx, 19, 25, 3, 5, '#593924');
    drawIsoBox(ctx, 20, 14, 2, 1, 4, '#a6a09a', '#8c8681', '#69635f');
  });

  // Local Tavern Inn exterior
  b.tavern_inn = createPixelCanvas(48, 52, (ctx) => {
    drawIsoBox(ctx, 24, 48, 17, 8, 16, '#dfd0b4', '#f2e5cb', '#c9b796');
    drawIsoBox(ctx, 24, 38, 18, 8, 9, '#dfd0b4', '#ebe0c8', '#bca888');
    for (let x = 10; x <= 20; x += 5) px(ctx, x, 31, 1, 7, '#4f301e');
    for (let x = 27; x <= 37; x += 5) px(ctx, x, 30, 1, 7, '#3d2415');
    drawIsoRoof(ctx, 24, 29, 18, 8, 12, '#b84b39', '#7d2f24', '#d8c6a6');
    drawWindow(ctx, 11, 32, '#ffcf54');
    drawWindow(ctx, 16, 34, '#ffcf54');
    drawWindow(ctx, 28, 33, '#ffcf54');
    drawWindow(ctx, 34, 30, '#ffcf54');
    drawWindow(ctx, 12, 40, '#ffa93b');
    drawWindow(ctx, 31, 39, '#ffa93b');
    px(ctx, 26, 40, 4, 7, '#4a2916');
    px(ctx, 27, 41, 2, 1, '#c99738');
    px(ctx, 38, 36, 4, 1, '#2b1c12');
    px(ctx, 39, 37, 4, 4, '#f0be4a');
    px(ctx, 40, 38, 2, 2, '#9e382e');
    drawIsoBox(ctx, 16, 17, 2, 1, 6, '#9c928c', '#827873', '#5c5450');
  });

  // Flint Church (Bungay)
  b.church_flint = createPixelCanvas(44, 62, (ctx) => {
    drawIsoBox(ctx, 24, 56, 14, 7, 15, '#9ea3ab', '#a8aeb8', '#7d838c');
    drawIsoRoof(ctx, 24, 41, 14, 7, 9, '#5e646e', '#3f444d', '#8e949e');
    drawIsoBox(ctx, 15, 50, 7, 4, 31, '#b5bac2', '#aeb4bd', '#7c828c');
    px(ctx, 8, 17, 2, 3, '#c4c9d1');
    px(ctx, 12, 19, 2, 3, '#c4c9d1');
    px(ctx, 16, 19, 2, 3, '#989fa8');
    px(ctx, 20, 17, 2, 3, '#989fa8');
    drawWindow(ctx, 13, 27, '#ff9d54');
    drawWindow(ctx, 27, 45, '#f7c85c');
    drawWindow(ctx, 32, 43, '#f7c85c');
    px(ctx, 14, 46, 3, 5, '#1b1414');
  });

  // Twin-tower Cathedral
  b.cathedral_twin = createPixelCanvas(54, 72, (ctx) => {
    drawIsoBox(ctx, 27, 66, 18, 9, 18, '#d4cab4', '#e0d6c0', '#b5aa94');
    drawIsoRoof(ctx, 27, 48, 18, 9, 9, '#627380', '#445059', '#cfc5b0');
    drawIsoBox(ctx, 16, 54, 6, 3, 34, '#d9cfba', '#e8dec8', '#b0a590');
    drawIsoBox(ctx, 38, 54, 6, 3, 34, '#d9cfba', '#e8dec8', '#b0a590');
    drawIsoBox(ctx, 27, 49, 6, 3, 22, '#e3dac5', '#ebe2cd', '#b8ad98');
    drawPoly(ctx, [[21, 27], [33, 27], [27, 8]], '#5b7282', '#1b1620');
    drawWindow(ctx, 26, 53, '#f5c75d');
    drawWindow(ctx, 15, 29, '#f0d88b');
    drawWindow(ctx, 37, 29, '#f0d88b');
    px(ctx, 27, 5, 1, 4, '#f5c242');
    px(ctx, 25, 6, 5, 1, '#f5c242');
  });

  // Stone Castle Keep
  b.castle_keep = createPixelCanvas(50, 62, (ctx) => {
    drawIsoBox(ctx, 25, 58, 16, 8, 28, '#bab5aa', '#c9c4b8', '#918d82');
    drawIsoBox(ctx, 11, 52, 4, 2, 34, '#ccc7bc', '#d4cfc4', '#8f8b80');
    drawIsoBox(ctx, 39, 52, 4, 2, 34, '#ccc7bc', '#d4cfc4', '#8f8b80');
    drawIsoBox(ctx, 25, 59, 4, 2, 32, '#d4cfc4', '#d4cfc4', '#8f8b80');
    px(ctx, 11, 10, 1, 8, '#3b281c');
    px(ctx, 12, 10, 5, 3, '#c43131');
    px(ctx, 39, 10, 1, 8, '#3b281c');
    px(ctx, 40, 10, 5, 3, '#f0be4a');
    px(ctx, 29, 47, 5, 7, '#1b1620');
    px(ctx, 30, 48, 3, 5, '#47362a');
    drawWindow(ctx, 17, 36, '#ffd26a');
    drawWindow(ctx, 33, 35, '#ffd26a');
  });

  // Glastonbury Tor Tower
  b.tor_tower = createPixelCanvas(38, 60, (ctx) => {
    drawPoly(ctx, [[2, 54], [19, 42], [36, 54], [19, 59]], '#5a8f49', '#2b4724');
    drawPoly(ctx, [[6, 50], [19, 39], [32, 50], [19, 54]], '#6fa857', '#35572c');
    drawIsoBox(ctx, 19, 44, 7, 4, 28, '#c7bfb0', '#d4ccbd', '#968f80');
    px(ctx, 12, 13, 2, 3, '#d4ccbd');
    px(ctx, 18, 15, 3, 3, '#c7bfb0');
    px(ctx, 24, 13, 2, 3, '#968f80');
    drawWindow(ctx, 17, 25, '#8ce8cc');
    px(ctx, 20, 38, 3, 5, '#1b1620');
  });

  b.market_stall = createPixelCanvas(32, 30, (ctx) => {
    px(ctx, 8, 16, 2, 11, '#5e3d24');
    px(ctx, 22, 16, 2, 11, '#5e3d24');
    drawIsoBox(ctx, 16, 27, 10, 5, 5, '#a88154', '#8f6940', '#694a2b');
    drawIsoBox(ctx, 16, 17, 11, 5, 3, '#c9433b', '#f2e4c4', '#9e2e29');
    px(ctx, 10, 14, 3, 2, '#f2e4c4');
    px(ctx, 16, 14, 3, 2, '#f2e4c4');
    px(ctx, 22, 14, 3, 2, '#f2e4c4');
  });

  b.oak_tree = createPixelCanvas(26, 36, (ctx) => {
    px(ctx, 12, 23, 3, 10, '#593b23');
    px(ctx, 11, 29, 5, 4, '#472f1b');
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(6, 31, 14, 3);
    const clusters = [
      [13, 18, 9, '#2f5e2c'],
      [8, 16, 6, '#3f7836'],
      [17, 15, 6, '#2b5227'],
      [12, 11, 7, '#589c45'],
      [15, 10, 5, '#72b856']
    ];
    for (const [cx, cy, r, col] of clusters) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  b.pine_tree = createPixelCanvas(22, 36, (ctx) => {
    px(ctx, 10, 26, 3, 7, '#4f331e');
    drawPoly(ctx, [[3, 27], [11, 14], [19, 27]], '#244729', '#162b1a');
    drawPoly(ctx, [[4, 21], [11, 9], [18, 21]], '#2f5e34', '#162b1a');
    drawPoly(ctx, [[6, 15], [11, 4], [16, 15]], '#3f7a44', '#162b1a');
  });

  b.gravestone = createPixelCanvas(16, 20, (ctx) => {
    px(ctx, 4, 14, 8, 4, '#5e636b');
    px(ctx, 5, 6, 6, 9, '#8e949c');
    px(ctx, 6, 4, 4, 2, '#a3a9b2');
    px(ctx, 7, 8, 2, 1, '#4b4f57');
    px(ctx, 8, 7, 1, 4, '#4b4f57');
  });

  b.standing_stone = createPixelCanvas(18, 28, (ctx) => {
    drawPoly(ctx, [[5, 25], [4, 9], [9, 3], [13, 8], [13, 25]], '#8a9196', '#1b1620');
    px(ctx, 6, 9, 2, 14, '#abb3b8');
    px(ctx, 9, 13, 2, 2, '#69c9aa');
  });

  b.pillar = createPixelCanvas(18, 36, (ctx) => {
    drawIsoBox(ctx, 9, 33, 6, 3, 5, '#c7bfb0', '#bdb4a4', '#8a8275');
    drawIsoBox(ctx, 9, 28, 4, 2, 20, '#d6cebf', '#d1c9b8', '#9c9586');
    drawIsoBox(ctx, 9, 8, 5, 3, 4, '#ded6c8', '#d6cebf', '#9c9586');
  });

  b.lantern = createPixelCanvas(14, 26, (ctx) => {
    px(ctx, 6, 10, 2, 14, '#2f292b');
    px(ctx, 4, 22, 6, 2, '#40393b');
    px(ctx, 5, 6, 4, 5, '#1b1620');
    px(ctx, 6, 7, 2, 3, '#ffd25e');
    px(ctx, 4, 5, 6, 1, '#3b3335');
  });

  /* ---- TAVERN INTERIOR PROPS ---- */
  for (let f = 0; f < 2; f++) {
    b[`tavern_fireplace${f}`] = createPixelCanvas(36, 44, (ctx) => {
      drawIsoBox(ctx, 18, 40, 13, 6, 24, '#8f8880', '#a39c94', '#756f68');
      drawIsoBox(ctx, 18, 16, 15, 7, 4, '#6e472b', '#875836', '#54341e'); // mantel
      // Fire opening
      px(ctx, 11, 24, 14, 12, '#1a1212');
      px(ctx, 13, 33, 10, 3, '#54341e'); // logs
      // Flames
      px(ctx, 13, 27 + f, 10, 7, '#e85d2e');
      px(ctx, 15, 25 + (1 - f), 6, 7, '#ffb53d');
      px(ctx, 17, 23 + f, 2, 4, '#fff5a6');
    });
  }

  b.tavern_bar = createPixelCanvas(44, 30, (ctx) => {
    drawIsoBox(ctx, 22, 26, 18, 8, 10, '#8f5d34', '#704625', '#52321a');
    // Brass tap & pewter tankards
    px(ctx, 13, 11, 3, 5, '#c9982c');
    px(ctx, 22, 12, 3, 4, '#cfd6de');
    px(ctx, 27, 13, 3, 4, '#cfd6de');
    px(ctx, 31, 10, 5, 5, '#704625');
  });

  b.tavern_table = createPixelCanvas(32, 26, (ctx) => {
    // Bench shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(5, 19, 22, 5);
    drawIsoBox(ctx, 16, 20, 11, 5, 7, '#9e6b3f', '#7a512e', '#593a20');
    // Candle & mugs
    px(ctx, 15, 7, 2, 4, '#f5edd6');
    dot(ctx, 15, 5, '#ffd45e');
    dot(ctx, 16, 6, '#ff9c38');
    px(ctx, 19, 10, 2, 3, '#cfd6de');
    px(ctx, 11, 10, 2, 3, '#cfd6de');
  });

  b.anvil_bench = createPixelCanvas(34, 30, (ctx) => {
    drawIsoBox(ctx, 17, 26, 11, 5, 8, '#756f6a', '#5c5652', '#403c39');
    // Anvil
    px(ctx, 12, 13, 10, 4, '#363b42');
    px(ctx, 9, 14, 15, 2, '#5c6570');
    // Glowing hot ingot
    px(ctx, 14, 12, 4, 2, '#ff8533');
    dot(ctx, 15, 12, '#ffe066');
    // Weapon rack
    px(ctx, 23, 8, 2, 14, '#593b24');
    px(ctx, 22, 6, 4, 7, '#cdd8e0');
  });

  b.barrel_stack = createPixelCanvas(28, 30, (ctx) => {
    const barrels = [
      [10, 18],
      [18, 18],
      [14, 11]
    ];
    for (const [bx, by] of barrels) {
      px(ctx, bx - 4, by - 4, 8, 10, '#6e4728');
      px(ctx, bx - 3, by - 3, 6, 8, '#8c5c34');
      px(ctx, bx - 4, by - 1, 8, 1, '#3b3736');
      px(ctx, bx - 4, by + 3, 8, 1, '#3b3736');
    }
  });

  b.oak_exit_door = createPixelCanvas(30, 34, (ctx) => {
    drawIsoBox(ctx, 15, 30, 10, 5, 18, '#594f47', '#402617', '#2e1a10');
    px(ctx, 10, 14, 10, 14, '#6e4022');
    px(ctx, 11, 16, 8, 12, '#522f18');
    px(ctx, 11, 20, 8, 1, '#262323');
    px(ctx, 11, 24, 8, 1, '#262323');
    dot(ctx, 17, 22, '#f5c242');
    px(ctx, 8, 28, 14, 2, 'rgba(255, 222, 130, 0.72)');
  });

  /* ---- BESPOKE ARENA RUINS & DECORATIONS ---- */
  // Stained Glass Gothic Wall (Bungay / Lincoln)
  b.stained_glass_wall = createPixelCanvas(54, 64, (ctx) => {
    drawIsoBox(ctx, 27, 58, 21, 9, 44, '#a6a19a', '#8c8882', '#66625e');
    // Battlement/gable top
    drawPoly(ctx, [[12, 14], [27, 3], [42, 14]], '#7d7973', '#1b1620');
    // Tall pointed rose window
    ctx.fillStyle = '#1b1620';
    ctx.beginPath();
    ctx.arc(27, 24, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a68a8';
    ctx.beginPath();
    ctx.arc(27, 24, 8, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, 25, 16, 4, 16, '#1b1620');
    px(ctx, 19, 22, 16, 4, '#1b1620');
    px(ctx, 22, 19, 4, 4, '#d94848');
    px(ctx, 28, 19, 4, 4, '#f5c242');
    px(ctx, 22, 25, 4, 4, '#6ec496');
    px(ctx, 28, 25, 4, 4, '#d94848');
    dot(ctx, 27, 24, '#fff2b2');
    // Flanking lancets
    px(ctx, 11, 24, 5, 18, '#1b1620');
    px(ctx, 12, 25, 3, 16, '#4d7ec4');
    px(ctx, 12, 30, 3, 4, '#f5c242');
    px(ctx, 38, 24, 5, 18, '#1b1620');
    px(ctx, 39, 25, 3, 16, '#b84242');
    px(ctx, 39, 30, 3, 4, '#6ec496');
  });

  // Stone Church Altar
  b.stone_altar = createPixelCanvas(38, 34, (ctx) => {
    drawIsoBox(ctx, 19, 30, 14, 6, 11, '#d6cebf', '#c2b9a8', '#968f82');
    // Crimson altar cloth
    px(ctx, 11, 18, 16, 8, '#8f242c');
    px(ctx, 17, 19, 4, 6, '#f0be4a');
    // Golden cross & candles
    px(ctx, 18, 5, 2, 10, '#f5c242');
    px(ctx, 15, 8, 8, 2, '#f5c242');
    px(ctx, 10, 12, 2, 5, '#f2e8cf');
    dot(ctx, 10, 10, '#ffd45e');
    px(ctx, 26, 12, 2, 5, '#f2e8cf');
    dot(ctx, 26, 10, '#ffd45e');
  });

  // Broken oak church pew
  b.broken_pew = createPixelCanvas(30, 22, (ctx) => {
    drawIsoBox(ctx, 15, 18, 10, 4, 5, '#6e492a', '#59391f', '#3d2614');
    px(ctx, 7, 10, 14, 4, '#4f321b');
    px(ctx, 18, 9, 5, 2, '#7d5432'); // splintered edge
    px(ctx, 8, 16, 4, 2, '#3b2412');
  });

  // Animated tall wrought-iron candelabra
  for (let f = 0; f < 2; f++) {
    b[`candelabra${f}`] = createPixelCanvas(18, 34, (ctx) => {
      px(ctx, 6, 29, 6, 3, '#2b282b');
      px(ctx, 8, 11, 2, 19, '#3d393d');
      px(ctx, 4, 13, 10, 2, '#3d393d');
      px(ctx, 4, 9, 2, 4, '#f2e8cf');
      px(ctx, 8, 7, 2, 4, '#f2e8cf');
      px(ctx, 12, 9, 2, 4, '#f2e8cf');
      dot(ctx, 4, 7 + f, '#ffd45e');
      dot(ctx, 8, 5 + (1 - f), '#fff3a6');
      dot(ctx, 12, 7 + f, '#ffae3b');
    });
  }

  // Fallen cracked bronze cathedral bell
  b.cracked_bell = createPixelCanvas(28, 28, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(4, 22, 20, 4);
    drawPoly(ctx, [[7, 22], [11, 7], [17, 7], [21, 22]], '#8c7442', '#1b1620');
    px(ctx, 12, 10, 4, 10, '#ab8f52');
    px(ctx, 14, 14, 2, 7, '#1b1620'); // crack
    px(ctx, 6, 21, 16, 3, '#6e5930');
  });

  // Winged stone angel statue (Lincoln Cathedral)
  b.angel_statue = createPixelCanvas(30, 46, (ctx) => {
    drawIsoBox(ctx, 15, 42, 9, 4, 12, '#bab4a8', '#aba59a', '#827d73');
    // Wings
    drawPoly(ctx, [[12, 20], [3, 8], [7, 28]], '#cfc9bd', '#1b1620');
    drawPoly(ctx, [[18, 20], [27, 8], [23, 28]], '#bab4a8', '#1b1620');
    // Robed statue figure
    px(ctx, 11, 16, 8, 16, '#d9d3c7');
    px(ctx, 12, 9, 6, 7, '#e3ddd1');
    px(ctx, 11, 6, 8, 2, '#f5c242'); // halo
  });

  // Crumbling Gothic stone archway
  b.gothic_arch = createPixelCanvas(42, 54, (ctx) => {
    drawIsoBox(ctx, 11, 50, 5, 3, 34, '#a8a298', '#bdb7ac', '#827d75');
    drawIsoBox(ctx, 31, 50, 5, 3, 34, '#a8a298', '#bdb7ac', '#827d75');
    drawPoly(ctx, [[6, 18], [21, 4], [36, 18], [30, 22], [21, 12], [12, 22]], '#b5afa4', '#1b1620');
    // Creeping moss
    px(ctx, 8, 28, 3, 6, '#4f7d44');
    px(ctx, 31, 22, 3, 5, '#4f7d44');
  });

  // Fallen masonry rubble pile
  b.rubble_pile = createPixelCanvas(26, 18, (ctx) => {
    px(ctx, 4, 11, 6, 5, '#7a7670');
    px(ctx, 11, 9, 7, 7, '#9c968d');
    px(ctx, 16, 12, 6, 4, '#6e6a65');
    px(ctx, 8, 7, 5, 4, '#b5afa4');
    dot(ctx, 12, 8, '#4f7d44');
  });

  // Glowing Celtic rune monolith (Glastonbury)
  b.rune_monolith = createPixelCanvas(26, 48, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(6, 42, 14, 4);
    drawPoly(ctx, [[7, 43], [6, 13], [13, 3], [20, 12], [19, 43]], '#6e767d', '#1b1620');
    px(ctx, 8, 12, 3, 28, '#8d969e');
    // Glowing emerald-teal runes
    px(ctx, 12, 14, 2, 10, '#6ef5cc');
    px(ctx, 10, 17, 6, 2, '#6ef5cc');
    px(ctx, 11, 28, 4, 2, '#6ef5cc');
    px(ctx, 12, 31, 2, 5, '#6ef5cc');
    // Moss cap
    px(ctx, 9, 7, 7, 3, '#4f8f69');
  });

  // Fairy mushroom ring cluster
  b.fairy_mushrooms = createPixelCanvas(24, 18, (ctx) => {
    const shrooms = [[6, 12], [12, 9], [18, 13]];
    for (const [mx, my] of shrooms) {
      px(ctx, mx - 1, my, 2, 4, '#efe4ce');
      px(ctx, mx - 3, my - 2, 6, 3, '#d94545');
      dot(ctx, mx - 1, my - 2, '#fff5dc');
      dot(ctx, mx + 2, my - 1, '#fff5dc');
    }
    dot(ctx, 9, 14, '#7affdf');
    dot(ctx, 15, 11, '#7affdf');
  });

  // Twisted moorland hawthorn tree
  b.hawthorn_tree = createPixelCanvas(34, 44, (ctx) => {
    px(ctx, 15, 25, 4, 15, '#7a7269');
    px(ctx, 11, 21, 5, 3, '#69625a');
    px(ctx, 19, 20, 6, 3, '#69625a');
    const clusters = [
      [11, 18, 8, '#4a6e5d'],
      [22, 16, 8, '#3d5e50'],
      [16, 11, 9, '#628f78'],
      [18, 9, 4, '#e6ede6']
    ];
    for (const [cx, cy, r, col] of clusters) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Half-collapsed ivy-choked ruined castle tower
  b.ruined_tower = createPixelCanvas(44, 58, (ctx) => {
    drawIsoBox(ctx, 22, 54, 13, 6, 26, '#8d8880', '#aba59a', '#757069');
    // Jagged broken top
    px(ctx, 9, 20, 7, 10, '#aba59a');
    px(ctx, 16, 24, 6, 6, '#9c968d');
    px(ctx, 28, 22, 7, 8, '#757069');
    // Ivy vines cascading down stone
    px(ctx, 12, 26, 4, 18, '#3e7337');
    px(ctx, 15, 30, 3, 14, '#569449');
    px(ctx, 27, 29, 4, 16, '#2e5928');
    px(ctx, 19, 44, 5, 8, '#1b1620'); // ruined door
  });

  // Ivy-draped curtain wall
  b.ivy_wall = createPixelCanvas(36, 30, (ctx) => {
    drawIsoBox(ctx, 18, 26, 15, 7, 13, '#9c968d', '#aba59a', '#757069');
    px(ctx, 8, 12, 4, 11, '#3d7334');
    px(ctx, 18, 14, 5, 10, '#528f44');
    px(ctx, 26, 12, 4, 9, '#2e5928');
  });

  // Weathered armour stand
  b.armour_stand = createPixelCanvas(20, 32, (ctx) => {
    px(ctx, 9, 20, 2, 10, '#593b24');
    px(ctx, 6, 28, 8, 2, '#4a2f1c');
    px(ctx, 6, 12, 8, 10, '#7c8591');
    px(ctx, 5, 12, 10, 3, '#9ba5b3');
    px(ctx, 7, 6, 6, 6, '#8d96a1');
    px(ctx, 8, 8, 4, 2, '#1b1620');
  });

  // Cracked mossy stone fountain
  b.cracked_fountain = createPixelCanvas(34, 28, (ctx) => {
    drawIsoBox(ctx, 17, 24, 12, 6, 6, '#3c6e78', '#a39e94', '#757069');
    drawIsoBox(ctx, 17, 18, 4, 2, 9, '#b5afa4', '#a8a298', '#7d7870');
    px(ctx, 11, 18, 4, 2, '#4f8244');
    px(ctx, 21, 19, 3, 2, '#4f8244');
  });

  // Broken wooden siege catapult (York battleground)
  b.broken_catapult = createPixelCanvas(42, 34, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(6, 26, 30, 5);
    drawIsoBox(ctx, 21, 27, 14, 6, 6, '#754e2e', '#613e22', '#472c18');
    // Snapped throwing arm
    px(ctx, 11, 10, 4, 14, '#875b36');
    px(ctx, 14, 7, 15, 3, '#6e4728');
    px(ctx, 27, 4, 5, 5, '#472c18');
    // Wheels
    px(ctx, 9, 23, 5, 5, '#2b1b12');
    px(ctx, 27, 23, 5, 5, '#2b1b12');
  });

  // Weapon grave (planted swords & shattered shields)
  b.weapon_grave = createPixelCanvas(26, 28, (ctx) => {
    px(ctx, 8, 9, 2, 14, '#a6b1bd');
    px(ctx, 6, 12, 6, 1, '#5e4228');
    px(ctx, 16, 6, 2, 17, '#c2ccd6');
    px(ctx, 14, 10, 6, 1, '#7a5230');
    // Broken shield half
    drawPoly(ctx, [[10, 17], [15, 17], [14, 24], [10, 22]], '#7d2f2b', '#1b1620');
    px(ctx, 6, 21, 14, 3, '#3b2c20');
  });

  // Spiked wooden palisade stakes
  b.wooden_palisade = createPixelCanvas(36, 28, (ctx) => {
    const stakes = [6, 11, 16, 21, 26];
    for (const sx of stakes) {
      const h = 14 + (sx % 4);
      px(ctx, sx, 24 - h, 4, h, '#6e4a2b');
      drawPoly(ctx, [[sx, 24 - h], [sx + 2, 19 - h], [sx + 4, 24 - h]], '#8f6239', '#1b1620');
    }
    px(ctx, 5, 18, 26, 2, '#472c18');
  });

  // Battle skull & rusted helm pile
  b.skull_pile = createPixelCanvas(24, 18, (ctx) => {
    px(ctx, 5, 10, 14, 5, '#473a32');
    px(ctx, 6, 8, 5, 5, '#d8cbb4');
    dot(ctx, 7, 10, '#1b1620');
    dot(ctx, 9, 10, '#1b1620');
    px(ctx, 12, 9, 5, 4, '#c7ba9f');
    dot(ctx, 13, 11, '#1b1620');
    px(ctx, 9, 5, 6, 4, '#6e767d'); // rusted helmet
  });

  // Roman IX Legion Eagle Standard
  b.roman_eagle = createPixelCanvas(18, 42, (ctx) => {
    px(ctx, 8, 8, 2, 30, '#6e4a2b');
    px(ctx, 4, 13, 10, 10, '#8f2424'); // tattered banner
    px(ctx, 6, 15, 6, 2, '#f0be4a');
    px(ctx, 5, 4, 8, 4, '#f5c242'); // golden eagle wings
    px(ctx, 8, 2, 2, 3, '#ffe88a');
  });

  // Subterranean cave stalagmite spire
  b.stalagmite_tall = createPixelCanvas(30, 50, (ctx) => {
    drawPoly(ctx, [[5, 46], [10, 18], [15, 4], [21, 20], [25, 46]], '#3e4454', '#161921');
    drawPoly(ctx, [[15, 4], [21, 20], [25, 46], [15, 46]], '#2b303d', '#161921');
    px(ctx, 11, 20, 2, 18, '#5a6275');
  });

  b.stalagmite_cluster = createPixelCanvas(30, 28, (ctx) => {
    drawPoly(ctx, [[3, 24], [8, 9], [14, 24]], '#414757', '#161921');
    drawPoly(ctx, [[12, 25], [18, 6], [24, 25]], '#4e5566', '#161921');
    drawPoly(ctx, [[18, 25], [23, 13], [28, 25]], '#353a47', '#161921');
  });

  // Animated glowing turquoise cave crystals
  for (let f = 0; f < 2; f++) {
    b[`crystal_glow${f}`] = createPixelCanvas(26, 32, (ctx) => {
      const col = f === 0 ? '#3fd9cf' : '#6ef5ea';
      drawPoly(ctx, [[6, 28], [9, 10], [13, 28]], '#269994', '#0e2929');
      drawPoly(ctx, [[10, 28], [14, 4], [19, 28]], col, '#0e2929');
      drawPoly(ctx, [[16, 28], [21, 13], [24, 28]], '#2bb5b0', '#0e2929');
      dot(ctx, 14, 8, '#e0ffff');
    });
  }

  // Massive bleached subterranean ribcage
  b.cave_ribcage = createPixelCanvas(38, 26, (ctx) => {
    px(ctx, 5, 19, 28, 3, '#cfc3ab'); // spine
    for (let x = 8; x <= 28; x += 6) {
      px(ctx, x, 8, 3, 12, '#e3d8c1');
      px(ctx, x + 2, 10, 2, 10, '#b5a890');
    }
    px(ctx, 6, 17, 26, 2, '#242933');
  });

  // Animated cave wall/floor torch
  for (let f = 0; f < 2; f++) {
    b[`cave_torch${f}`] = createPixelCanvas(16, 28, (ctx) => {
      px(ctx, 6, 23, 4, 3, '#2c303a');
      px(ctx, 7, 11, 2, 13, '#5c3c24');
      px(ctx, 5, 7 + f, 6, 5, '#e85d2e');
      px(ctx, 6, 4 + (1 - f), 4, 5, '#ffca4d');
      dot(ctx, 7, 3 + f, '#fff5a6');
    });
  }

  // Cursed stone well (Lambton Worm)
  b.cursed_well = createPixelCanvas(28, 24, (ctx) => {
    drawIsoBox(ctx, 14, 21, 10, 5, 7, '#0f171c', '#5e636b', '#41454d');
    px(ctx, 9, 10, 10, 3, '#21574a');
    dot(ctx, 12, 11, '#7affb8');
    dot(ctx, 16, 10, '#7affb8');
  });

  // Broken giant chain plinth (London Guildhall)
  b.giant_chain_plinth = createPixelCanvas(30, 32, (ctx) => {
    drawIsoBox(ctx, 15, 28, 10, 5, 11, '#9c968d', '#87817a', '#615c57');
    px(ctx, 13, 12, 4, 5, '#3b4047'); // iron ring
    px(ctx, 14, 13, 2, 3, '#1b1620');
    px(ctx, 16, 15, 6, 3, '#596069'); // broken chain links
    px(ctx, 21, 17, 5, 3, '#40454d');
  });

  // Guildhall stone lion statue
  b.stone_lion = createPixelCanvas(30, 34, (ctx) => {
    drawIsoBox(ctx, 15, 30, 10, 5, 8, '#918c84', '#7d7870', '#595550');
    px(ctx, 9, 14, 12, 10, '#aba69e');
    px(ctx, 10, 9, 8, 8, '#bab5ac');
    px(ctx, 12, 11, 5, 4, '#ccc6bd');
    px(ctx, 20, 17, 3, 6, '#918c84');
    dot(ctx, 13, 12, '#ff9c38');
  });

  /* ---- DARK SOULS WORLD PROPS ---- */
  for (let f = 0; f < 2; f++) {
    b[`fog_gate${f}`] = createPixelCanvas(48, 56, (ctx) => {
      drawIsoBox(ctx, 10, 52, 5, 3, 38, '#75706a', '#85807a', '#524e4a');
      drawIsoBox(ctx, 38, 52, 5, 3, 38, '#75706a', '#85807a', '#524e4a');
      drawIsoBox(ctx, 24, 14, 16, 4, 5, '#66625d', '#75706a', '#4a4642');
      ctx.fillStyle = f === 0 ? 'rgba(205, 212, 222, 0.72)' : 'rgba(225, 232, 240, 0.82)';
      ctx.fillRect(14, 15, 20, 36);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.fillRect(16 + f * 4, 18 + f * 5, 10, 8);
      ctx.fillRect(19 - f * 2, 32 - f * 3, 12, 9);
    });
  }

  for (let f = 0; f < 2; f++) {
    b[`bonfire${f}`] = createPixelCanvas(28, 34, (ctx) => {
      ctx.fillStyle = '#292424';
      ctx.beginPath();
      ctx.ellipse(14, 28, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, 8, 25, 5, 2, '#b8ab96');
      px(ctx, 15, 26, 6, 2, '#a39682');
      px(ctx, 10, 22 + f, 8, 5, '#e84c22');
      px(ctx, 11, 18 + (1 - f), 6, 6, '#ffaa38');
      px(ctx, 13, 15 + f, 2, 4, '#fff29c');
      px(ctx, 13, 5, 2, 22, '#5c6470');
      px(ctx, 10, 9, 8, 2, '#7d8794');
      px(ctx, 13, 3, 2, 3, '#c99c49');
    });
  }

  for (let f = 0; f < 2; f++) {
    b[`loot_orb${f}`] = createPixelCanvas(24, 30, (ctx) => {
      px(ctx, 5, 23, 14, 3, '#3b3330');
      px(ctx, 7, 21, 5, 3, '#7d7368');
      const r = f === 0 ? 7 : 9;
      ctx.fillStyle = 'rgba(248, 232, 168, 0.34)';
      ctx.beginPath();
      ctx.arc(12, 14, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff8dc';
      ctx.beginPath();
      ctx.arc(12, 14, 3.5, 0, Math.PI * 2);
      ctx.fill();
      dot(ctx, 12, 10 - f, '#ffe28a');
    });
  }

  b.ruin_door = createPixelCanvas(44, 52, (ctx) => {
    drawIsoBox(ctx, 22, 48, 16, 8, 26, '#6e6963', '#807a72', '#54504b');
    drawPoly(ctx, [[10, 22], [22, 8], [34, 22]], '#595550', '#161317');
    px(ctx, 14, 24, 16, 22, '#0e0b10');
    px(ctx, 16, 26, 12, 20, '#17121a');
    px(ctx, 16, 44, 12, 2, 'rgba(130, 210, 200, 0.6)');
    px(ctx, 11, 28, 3, 4, '#ffae3b');
    px(ctx, 30, 28, 3, 4, '#ffae3b');
  });

  b.dead_tree = createPixelCanvas(30, 44, (ctx) => {
    px(ctx, 13, 20, 4, 20, '#2e2624');
    px(ctx, 11, 35, 8, 6, '#241d1c');
    drawPoly(ctx, [[14, 24], [5, 11], [8, 10], [16, 20]], '#3b312e', null);
    drawPoly(ctx, [[16, 22], [24, 9], [26, 11], [18, 23]], '#302826', null);
    drawPoly(ctx, [[14, 18], [10, 4], [12, 4], [16, 16]], '#3b312e', null);
  });

  return b;
}

function bakeKnightSprite(armourTier, weaponTier, frame = 0) {
  const a = ARMOURS[armourTier] || ARMOURS[0];
  const w = WEAPONS[weaponTier] || WEAPONS[0];
  return createPixelCanvas(24, 30, (ctx) => {
    const bob = frame === 1 ? -1 : 0;
    const legA = frame === 1 ? -1 : 0;
    const legB = frame === 1 ? 1 : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fillRect(6, 26, 12, 3);
    px(ctx, 8, 23 + legA, 3, 4, '#2b201b');
    px(ctx, 13, 23 + legB, 3, 4, '#2b201b');
    px(ctx, 6, 15 + bob, 3, 7, '#8f2929');
    px(ctx, 7, 14 + bob, 10, 9, '#1b1620');
    px(ctx, 8, 15 + bob, 8, 7, a.primary);
    px(ctx, 11, 15 + bob, 2, 7, a.trim);
    px(ctx, 6, 14 + bob, 3, 3, a.helm);
    px(ctx, 15, 14 + bob, 3, 3, a.helm);
    px(ctx, 8, 6 + bob, 8, 8, '#1b1620');
    px(ctx, 9, 7 + bob, 6, 6, a.helm);
    px(ctx, 10, 9 + bob, 4, 2, '#1b1620');
    px(ctx, 11, 4 + bob, 3, 3, '#c93434');
    px(ctx, 4, 15 + bob, 4, 6, '#1b1620');
    px(ctx, 5, 16 + bob, 2, 4, '#36588c');
    dot(ctx, 5, 17 + bob, a.trim);
    px(ctx, 17, 18 + bob, 3, 1, w.hiltColor);
    const bladeLen = 6 + weaponTier;
    px(ctx, 18, 18 + bob - bladeLen, 2, bladeLen, w.bladeColor);
    dot(ctx, 18, 18 + bob - bladeLen - 1, '#ffffff');
  });
}

function bakeHorseSprite(horseTier, frame = 0) {
  const h = HORSES[horseTier] || HORSES[0];
  return createPixelCanvas(36, 28, (ctx) => {
    const legShift = frame === 1 ? 2 : -1;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(6, 23, 24, 4);
    px(ctx, 9 + legShift, 18, 3, 7, '#1b1620');
    px(ctx, 10 + legShift, 18, 2, 6, h.coat);
    px(ctx, 22 - legShift, 18, 3, 7, '#1b1620');
    px(ctx, 23 - legShift, 18, 2, 6, h.coat);
    px(ctx, 7, 11, 20, 9, '#1b1620');
    px(ctx, 8, 12, 18, 7, h.coat);
    if (h.barding) {
      px(ctx, 9, 13, 15, 6, h.barding);
      px(ctx, 9, 18, 15, 1, '#f0be4a');
      px(ctx, 16, 14, 2, 3, '#f0be4a');
    }
    px(ctx, 4, 12, 4, 6, h.mane);
    px(ctx, 23, 6, 6, 9, '#1b1620');
    px(ctx, 24, 7, 4, 7, h.coat);
    px(ctx, 26, 6, 7, 5, '#1b1620');
    px(ctx, 27, 7, 5, 3, h.coat);
    px(ctx, 23, 5, 2, 5, h.mane);
    dot(ctx, 29, 8, '#1b1620');
    if (horseTier >= 3) {
      px(ctx, 28, 6, 4, 2, '#d8e2eb');
      dot(ctx, 29, 5, '#f0be4a');
    }
    px(ctx, 14, 10, 6, 3, '#5c3820');
  });
}

function bakeCompanionSprite(classId, frame = 0) {
  const bob = frame === 1 ? -1 : 0;
  return createPixelCanvas(22, 26, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(5, 22, 12, 3);
    px(ctx, 7, 19, 3, 4, '#2b201b');
    px(ctx, 12, 19, 3, 4, '#2b201b');
    if (classId === 'longbowman') {
      px(ctx, 7, 12 + bob, 8, 8, '#3f6e3a');
      px(ctx, 8, 6 + bob, 6, 6, '#e0b892');
      px(ctx, 7, 5 + bob, 8, 3, '#2d5229');
      px(ctx, 15, 7 + bob, 2, 13, '#7a5230');
      px(ctx, 14, 8 + bob, 1, 11, '#e8e0cc');
    } else if (classId === 'shieldbearer') {
      px(ctx, 6, 12 + bob, 10, 8, '#5f6f82');
      px(ctx, 8, 6 + bob, 6, 6, '#e0b892');
      px(ctx, 6, 5 + bob, 10, 3, '#9ba6b2');
      px(ctx, 14, 11 + bob, 5, 8, '#2b4770');
      px(ctx, 15, 12 + bob, 3, 6, '#4670a8');
      px(ctx, 16, 13 + bob, 1, 4, '#f0be4a');
    } else if (classId === 'friar') {
      px(ctx, 6, 11 + bob, 10, 10, '#784e30');
      px(ctx, 6, 16 + bob, 10, 1, '#e0be6e');
      px(ctx, 8, 6 + bob, 6, 5, '#e6be98');
      px(ctx, 8, 5 + bob, 6, 2, '#5e3c24');
      px(ctx, 16, 8 + bob, 2, 13, '#8f6239');
      px(ctx, 15, 6 + bob, 4, 3, '#9ef0a8');
    } else {
      px(ctx, 6, 12 + bob, 9, 8, '#963532');
      px(ctx, 8, 6 + bob, 6, 6, '#e0b892');
      px(ctx, 7, 5 + bob, 8, 3, '#8a949e');
      px(ctx, 16, 4 + bob, 2, 18, '#6e4928');
      px(ctx, 15, 3 + bob, 5, 4, '#cdd6de');
    }
  });
}

function bakeNpcSprite(role, frame = 0) {
  const bob = frame === 1 ? -1 : 0;
  return createPixelCanvas(24, 28, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(6, 23, 12, 3);
    px(ctx, 8, 20, 3, 4, '#2b201b');
    px(ctx, 13, 20, 3, 4, '#2b201b');

    if (role === 'blacksmith') {
      px(ctx, 6, 12 + bob, 12, 9, '#4f3b31');
      px(ctx, 8, 13 + bob, 8, 7, '#292222'); // apron
      px(ctx, 8, 6 + bob, 8, 6, '#dbad86');
      px(ctx, 8, 10 + bob, 8, 3, '#402c20'); // beard
      px(ctx, 18, 9 + bob, 2, 9, '#7a5230'); // hammer
      px(ctx, 16, 7 + bob, 5, 3, '#8d96a1');
    } else if (role === 'ostler') {
      px(ctx, 7, 12 + bob, 10, 9, '#755233');
      px(ctx, 9, 13 + bob, 6, 7, '#d9b54c'); // straw waistcoat
      px(ctx, 8, 6 + bob, 8, 6, '#e0b892');
      px(ctx, 6, 5 + bob, 12, 3, '#c4a243'); // straw hat
      px(ctx, 18, 8 + bob, 1, 13, '#6e4728');
      px(ctx, 17, 6 + bob, 3, 3, '#9aa2ab'); // pitchfork
    } else if (role === 'keeper') {
      px(ctx, 6, 11 + bob, 12, 10, '#8f3834');
      px(ctx, 8, 14 + bob, 8, 7, '#efe4ce'); // apron
      px(ctx, 8, 5 + bob, 8, 6, '#e6bd96');
      px(ctx, 18, 13 + bob, 4, 4, '#d9c48c'); // foaming mug
      px(ctx, 18, 12 + bob, 4, 1, '#fff8e3');
    } else if (role === 'peddler') {
      px(ctx, 5, 11 + bob, 5, 8, '#8a5d32'); // overflowing pack
      px(ctx, 7, 12 + bob, 10, 9, '#5e3c78'); // purple cloak
      px(ctx, 9, 13 + bob, 2, 8, '#f0be4a'); // gold trim
      px(ctx, 8, 6 + bob, 8, 6, '#e0b892');
      px(ctx, 7, 4 + bob, 10, 3, '#432857'); // cap
      dot(ctx, 14, 5 + bob, '#f5d25e'); // feather
    } else {
      // mysterious stranger
      px(ctx, 6, 11 + bob, 12, 10, '#262b38');
      px(ctx, 7, 5 + bob, 10, 8, '#1b202b'); // deep hood
      dot(ctx, 10, 9 + bob, '#ffe082');
      dot(ctx, 13, 9 + bob, '#ffe082');
      px(ctx, 17, 12 + bob, 2, 9, '#5e4028');
      px(ctx, 18, 11 + bob, 4, 5, '#ffd45e'); // glowing scroll/lantern
    }
  });
}

function bakeBossSprite(bossId) {
  switch (bossId) {
    case 'black_shuck':
      return createPixelCanvas(48, 38, (ctx) => {
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(6, 32, 36, 5);
        px(ctx, 10, 24, 5, 10, '#0f0c14');
        px(ctx, 20, 24, 4, 10, '#14101a');
        px(ctx, 29, 24, 5, 10, '#0f0c14');
        px(ctx, 8, 12, 28, 14, '#18141f');
        px(ctx, 10, 10, 24, 12, '#241e2e');
        px(ctx, 14, 7, 4, 4, '#ff5938');
        px(ctx, 22, 6, 5, 5, '#ff9c38');
        px(ctx, 30, 8, 3, 3, '#ff5938');
        px(ctx, 3, 12, 7, 3, '#18141f');
        px(ctx, 1, 9, 3, 4, '#ff5938');
        px(ctx, 30, 7, 13, 12, '#14101a');
        px(ctx, 32, 4, 3, 5, '#18141f');
        px(ctx, 37, 4, 3, 5, '#18141f');
        px(ctx, 39, 12, 8, 6, '#1c1724');
        px(ctx, 41, 16, 4, 2, '#eee8dc');
        px(ctx, 36, 10, 3, 2, '#ff2e2e');
        dot(ctx, 37, 10, '#fff29e');
      });

    case 'gwyn_ap_nudd':
      return createPixelCanvas(44, 52, (ctx) => {
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.fillRect(10, 46, 24, 5);
        px(ctx, 11, 2, 2, 10, '#d8d0bd');
        px(ctx, 8, 4, 4, 2, '#d8d0bd');
        px(ctx, 31, 2, 2, 10, '#d8d0bd');
        px(ctx, 32, 4, 4, 2, '#d8d0bd');
        drawPoly(ctx, [[12, 16], [32, 16], [37, 46], [7, 46]], '#2b474d', '#111b1e');
        drawPoly(ctx, [[16, 17], [28, 17], [30, 44], [14, 44]], '#c8ebe2', '#1b2b2b');
        px(ctx, 17, 9, 10, 9, '#192629');
        px(ctx, 19, 12, 2, 2, '#7affdf');
        px(ctx, 23, 12, 2, 2, '#7affdf');
        px(ctx, 34, 8, 2, 36, '#6e8c87');
        drawPoly(ctx, [[34, 4], [41, 9], [36, 17], [33, 12]], '#9ef5e2', '#1b2b2b');
      });

    case 'herne_hunter':
      return createPixelCanvas(46, 52, (ctx) => {
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(11, 46, 24, 5);
        px(ctx, 9, 2, 2, 11, '#b8ab8c');
        px(ctx, 6, 5, 5, 2, '#b8ab8c');
        px(ctx, 12, 6, 5, 2, '#b8ab8c');
        px(ctx, 31, 2, 2, 11, '#b8ab8c');
        px(ctx, 31, 5, 5, 2, '#b8ab8c');
        px(ctx, 25, 6, 5, 2, '#b8ab8c');
        px(ctx, 15, 34, 5, 13, '#2b241d');
        px(ctx, 24, 34, 5, 13, '#2b241d');
        drawPoly(ctx, [[12, 17], [32, 17], [35, 38], [9, 38]], '#2d4d32', '#121d14');
        px(ctx, 16, 22, 12, 2, '#9e9b93');
        px(ctx, 18, 26, 8, 2, '#9e9b93');
        px(ctx, 17, 10, 10, 9, '#d6ccb8');
        px(ctx, 19, 13, 2, 2, '#9cf56e');
        px(ctx, 23, 13, 2, 2, '#9cf56e');
        px(ctx, 36, 12, 2, 24, '#705030');
        px(ctx, 34, 14, 1, 20, '#b8ff85');
        px(ctx, 32, 23, 11, 2, '#d8ffad');
      });

    case 'mordiford_wyvern':
      return createPixelCanvas(56, 46, (ctx) => {
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(10, 40, 36, 5);
        drawPoly(ctx, [[18, 18], [4, 4], [10, 26]], '#3f7d3a', '#162b15');
        drawPoly(ctx, [[32, 18], [50, 4], [44, 26]], '#3f7d3a', '#162b15');
        drawPoly(ctx, [[16, 19], [9, 9], [14, 24]], '#72bd59', null);
        drawPoly(ctx, [[34, 19], [45, 9], [40, 24]], '#72bd59', null);
        px(ctx, 18, 18, 18, 14, '#2f6b2e');
        px(ctx, 21, 21, 12, 9, '#d4c96a');
        px(ctx, 17, 30, 5, 11, '#265425');
        px(ctx, 31, 30, 5, 11, '#265425');
        px(ctx, 6, 30, 14, 4, '#2f6b2e');
        px(ctx, 4, 26, 4, 6, '#e04f3e');
        px(ctx, 29, 8, 14, 11, '#2f6b2e');
        px(ctx, 39, 12, 9, 5, '#3b8238');
        px(ctx, 35, 10, 3, 2, '#ffe054');
        px(ctx, 42, 16, 4, 2, '#ff9138');
      });

    case 'lincoln_imp':
      return createPixelCanvas(42, 44, (ctx) => {
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.fillRect(10, 38, 22, 5);
        drawPoly(ctx, [[14, 18], [3, 8], [8, 27]], '#7a7874', '#1f1c1b');
        drawPoly(ctx, [[28, 18], [39, 8], [34, 27]], '#7a7874', '#1f1c1b');
        px(ctx, 13, 18, 16, 15, '#96938e');
        px(ctx, 15, 20, 12, 11, '#aba7a1');
        px(ctx, 11, 31, 8, 8, '#7a7874');
        px(ctx, 23, 31, 8, 8, '#7a7874');
        px(ctx, 13, 7, 16, 12, '#8c8984');
        px(ctx, 12, 2, 3, 7, '#5c5956');
        px(ctx, 27, 2, 3, 7, '#5c5956');
        px(ctx, 16, 11, 3, 2, '#ffcf40');
        px(ctx, 23, 11, 3, 2, '#ffcf40');
        px(ctx, 16, 15, 10, 2, '#241c1a');
        px(ctx, 17, 15, 2, 1, '#ebe4d5');
        px(ctx, 23, 15, 2, 1, '#ebe4d5');
      });

    case 'ninth_centurion':
      return createPixelCanvas(46, 52, (ctx) => {
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.fillRect(10, 46, 26, 5);
        px(ctx, 13, 2, 18, 6, '#cc3535');
        px(ctx, 15, 1, 14, 3, '#eb544d');
        px(ctx, 16, 7, 12, 10, '#80b5b5');
        px(ctx, 18, 10, 8, 6, '#234a4d');
        px(ctx, 19, 12, 2, 2, '#78fff7');
        px(ctx, 23, 12, 2, 2, '#78fff7');
        px(ctx, 14, 17, 16, 16, '#489999');
        px(ctx, 15, 20, 14, 2, '#94fff9');
        px(ctx, 15, 25, 14, 2, '#94fff9');
        px(ctx, 15, 33, 5, 13, '#337070');
        px(ctx, 24, 33, 5, 13, '#337070');
        px(ctx, 4, 16, 10, 22, '#9c2d2d');
        px(ctx, 5, 17, 8, 20, '#c43e3e');
        px(ctx, 8, 24, 2, 6, '#f0be4a');
        px(ctx, 6, 26, 6, 2, '#f0be4a');
        px(ctx, 32, 14, 4, 16, '#8ffff8');
        px(ctx, 31, 28, 6, 2, '#f0be4a');
      });

    case 'lambton_worm':
      return createPixelCanvas(56, 48, (ctx) => {
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.fillRect(6, 40, 44, 6);
        const coils = [
          [12, 28, 11, '#1e4a3d'],
          [24, 31, 12, '#2a6653'],
          [38, 29, 11, '#1e4a3d'],
          [18, 20, 10, '#2a6653']
        ];
        for (const [cx, cy, r, col] of coils) {
          ctx.fillStyle = '#121f1a';
          ctx.beginPath();
          ctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
          px(ctx, cx - 3, cy - 2, 6, 2, '#c43f3f');
        }
        px(ctx, 29, 8, 13, 18, '#235746');
        px(ctx, 33, 4, 14, 12, '#1b4235');
        px(ctx, 41, 11, 11, 6, '#8a2323');
        px(ctx, 43, 11, 2, 2, '#f5f0e1');
        px(ctx, 47, 11, 2, 2, '#f5f0e1');
        px(ctx, 38, 6, 3, 2, '#ff4d4d');
      });

    case 'gogmagog':
    default:
      return createPixelCanvas(60, 62, (ctx) => {
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(8, 54, 44, 6);
        px(ctx, 16, 38, 10, 18, '#4a3d33');
        px(ctx, 34, 38, 10, 18, '#4a3d33');
        px(ctx, 11, 17, 38, 24, '#1b1620');
        px(ctx, 13, 19, 34, 20, '#784630');
        px(ctx, 17, 20, 26, 14, '#8d96a1');
        px(ctx, 26, 22, 8, 8, '#f0be4a');
        px(ctx, 20, 5, 20, 15, '#e3be96');
        px(ctx, 19, 12, 22, 10, '#4f3a2e');
        px(ctx, 24, 9, 3, 2, '#ff4d3b');
        px(ctx, 33, 9, 3, 2, '#ff4d3b');
        px(ctx, 19, 1, 22, 5, '#f5c242');
        px(ctx, 21, 0, 3, 2, '#ffe885');
        px(ctx, 28, 0, 4, 2, '#ffe885');
        px(ctx, 36, 0, 3, 2, '#ffe885');
        px(ctx, 48, 12, 3, 30, '#4a3220');
        px(ctx, 44, 5, 11, 11, '#5e656e');
        px(ctx, 42, 9, 15, 2, '#d8e0e8');
        px(ctx, 48, 3, 2, 15, '#d8e0e8');
      });
  }
}

function bakeMapIcons() {
  const miniRoof = (roofL, roofR, towerCol = '#a8adb5', safe = false) =>
    createPixelCanvas(26, 28, (ctx) => {
      drawIsoBox(ctx, 13, 24, 9, 4, 8, safe ? '#e8dcc0' : '#b5a894', safe ? '#f5ead3' : '#c9baa0', safe ? '#c7b89c' : '#8c7f6c');
      drawIsoRoof(ctx, 13, 16, 9, 4, 6, roofL, roofR, safe ? '#e8dcc0' : '#c9baa0');
      drawWindow(ctx, 10, 19, safe ? '#ffd863' : '#ff6e4a');
      if (safe) {
        px(ctx, 17, 4, 1, 12, '#3d2a1c');
        px(ctx, 18, 4, 6, 4, '#f5c242');
        dot(ctx, 20, 5, '#b8352f');
      } else {
        px(ctx, 15, 6, 3, 7, towerCol);
        px(ctx, 16, 3, 1, 4, '#2b2224');
      }
    });

  return {
    town_cursed: miniRoof('#9c4338', '#6b2a24', '#a8adb5', false),
    town_safe: miniRoof('#c95c3c', '#8f3c26', '#d9cfba', true),
    town_cathedral: miniRoof('#5a6e82', '#3c4b59', '#e3dac5', false),
    town_cathedral_safe: miniRoof('#5a6e82', '#3c4b59', '#e3dac5', true),
    town_castle: miniRoof('#807970', '#5c5652', '#ccc7bc', false),
    town_castle_safe: miniRoof('#807970', '#5c5652', '#ccc7bc', true),
    town_guildhall: miniRoof('#b84b39', '#7d2f24', '#f0be4a', false),
    town_guildhall_safe: miniRoof('#b84b39', '#7d2f24', '#f0be4a', true),
    rider: createPixelCanvas(18, 20, (ctx) => {
      px(ctx, 3, 12, 11, 5, '#f0e8d5');
      px(ctx, 12, 9, 3, 5, '#f0e8d5');
      px(ctx, 4, 16, 2, 3, '#3b2b20');
      px(ctx, 11, 16, 2, 3, '#3b2b20');
      px(ctx, 7, 7, 5, 6, '#c43131');
      px(ctx, 8, 3, 4, 4, '#d9e3eb');
      px(ctx, 9, 1, 2, 2, '#f5c242');
    })
  };
}

export function createSpriteAtlas() {
  const tiles = bakeTiles();
  const buildings = bakeBuildings();
  const mapIcons = bakeMapIcons();

  const knightCache = {};
  const getKnight = (armourTier, weaponTier, frame = 0) => {
    const key = `${armourTier}_${weaponTier}_${frame}`;
    if (!knightCache[key]) {
      knightCache[key] = bakeHdKnight(armourTier, weaponTier, frame);
    }
    return knightCache[key];
  };

  const horses = HORSES.map((_, tier) => [
    bakeHdHorse(tier, 0),
    bakeHdHorse(tier, 1)
  ]);

  const companions = {
    longbowman: [bakeHdCompanion('longbowman', 0), bakeHdCompanion('longbowman', 1)],
    shieldbearer: [bakeHdCompanion('shieldbearer', 0), bakeHdCompanion('shieldbearer', 1)],
    friar: [bakeHdCompanion('friar', 0), bakeHdCompanion('friar', 1)],
    billman: [bakeHdCompanion('billman', 0), bakeHdCompanion('billman', 1)]
  };

  const npcs = {
    blacksmith: [bakeHdNpc('blacksmith', 0), bakeHdNpc('blacksmith', 1)],
    ostler: [bakeHdNpc('ostler', 0), bakeHdNpc('ostler', 1)],
    keeper: [bakeHdNpc('keeper', 0), bakeHdNpc('keeper', 1)],
    peddler: [bakeHdNpc('peddler', 0), bakeHdNpc('peddler', 1)],
    stranger: [bakeHdNpc('stranger', 0), bakeHdNpc('stranger', 1)],
    watchman: [bakeHdNpc('watchman', 0), bakeHdNpc('watchman', 1)]
  };

  const bossIds = [
    'black_shuck',
    'gwyn_ap_nudd',
    'herne_hunter',
    'mordiford_wyvern',
    'lincoln_imp',
    'ninth_centurion',
    'lambton_worm',
    'delapre_crusader',
    'gogmagog'
  ];

  const bosses = {};
  const bossesFlash = {};
  const bossesCharge = {};
  for (const id of bossIds) {
    const t = createHdBossTints(bakeHdBoss(id));
    bosses[id] = t.normal;
    bossesFlash[id] = t.flash;
    bossesCharge[id] = t.charge;
  }

  getKnight(0, 0, 0);
  getKnight(0, 0, 1);

  return {
    hd: true,
    drawHdSprite,
    tiles,
    buildings,
    mapIcons,
    getKnight,
    horses,
    companions,
    npcs,
    bosses,
    bossesFlash,
    bossesCharge,
    rand: seededRand(1577)
  };
}
