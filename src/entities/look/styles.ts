import type { Finish, Look } from './palette';

export type Style = { id: string; label: string; note: string; swatch: readonly string[]; look: Look };

const fabric = (color: number): Finish => ({ color, surface: 'rough_linen', metres: 0.27, plain: true, relief: 1.2 });
const boucle = (color = 0xffffff): Finish => ({ color, surface: 'curly_teddy_natural', metres: 0.33 });
const paint = (color: number): Finish => ({ color, roughness: 0.92 });
const lacquer = (color: number): Finish => ({ color, roughness: 0.5 });
const carpet = (color: number): Finish => ({ color, surface: 'Carpet016', metres: 0.8 });
const oak = (color = 0xffffff): Finish => ({ color, surface: 'mocha_oak_veneer', metres: 1, turned: true });
const walnut = (color = 0xffffff): Finish => ({ color, surface: 'european_walnut_veneer_04', metres: 1, turned: true });
const paleFloor = (color = 0xffffff): Finish => ({ color, surface: 'laminate_floor_02', metres: 1.7 });
const warmFloor = (color = 0xffffff): Finish => ({ color, surface: 'wood_floor', metres: 1.7, turned: true });
const concrete = (color = 0xffffff): Finish => ({ color, surface: 'Concrete034', metres: 2, roughness: 0.7 });
const travertine = (color = 0xffffff): Finish => ({ color, surface: 'Travertine009', metres: 1.6, roughness: 0.7 });
const whiteMarble: Finish = { color: 0xfff4e6, surface: 'Marble012', metres: 1.8, roughness: 0.5 };
const blackMetal: Finish = { color: 0x1a1a1c, roughness: 0.45, metalness: 0.6 };
const brass: Finish = { color: 0xc39a5b, roughness: 0.28, metalness: 1 };
const whiteTile: Finish = { surface: 'Tiles107', metres: 1.6, roughness: 0.8 };

const original: Style = { id: 'original', label: 'Original', note: 'As cores próprias da decoração escolhida.', swatch: [], look: {} };

// Order and figures: average monthly Google Brasil searches, Oct 2025 to Aug 2026, study by Inflow.
export const styles: readonly Style[] = [original, {
  id: 'minimalista', label: 'Minimalista', note: '1º mais buscado: 2.491 buscas por mês.', swatch: ['#f1f0ed', '#d8d5cf', '#2a2a2c'],
  look: {
    wall: paint(0xf1f0ed), accentWall: paint(0xdedbd5), cabinet: lacquer(0xf0efec), cabinetAlt: lacquer(0xcfccc6), metal: blackMetal, wood: oak(), floorWood: paleFloor(0xf2ebe2),
    tile: concrete(0xf0eeea), stone: whiteMarble, slab: whiteMarble, bathTile: concrete(0xe8e6e2), showerTile: whiteTile, sofa: fabric(0xd6d2ca), cloth: fabric(0xc4c0b8),
    linen: fabric(0xf2f0eb), darkCloth: fabric(0x3a3a3c), accentCloth: fabric(0x8d8a84), rug: carpet(0xe6e2da), rugAlt: carpet(0xd8d3c9), curtain: paint(0xf0eee9),
  },
}, {
  id: 'boho', label: 'Boho', note: '2º mais buscado: 2.445 buscas por mês.', swatch: ['#efe3d2', '#b8623f', '#7d7a4b'],
  look: {
    wall: paint(0xeee2d2), accentWall: paint(0xb8623f), cabinet: walnut(0xf5dcc4), cabinetAlt: lacquer(0xe9dcc8), metal: brass, wood: walnut(), floorWood: warmFloor(0xf0dcc8),
    tile: travertine(0xf0dfcb), stone: travertine(), slab: travertine(), bathTile: travertine(0xe6d3bd), showerTile: paint(0xb56a48), sofa: boucle(), cloth: fabric(0xc98a5a),
    linen: fabric(0xf3e8d8), darkCloth: fabric(0x6f6c42), accentCloth: fabric(0xb0522f), rug: carpet(0xf0d9b8), rugAlt: carpet(0xc4835c), curtain: paint(0xf3e9da),
  },
}, {
  id: 'farmhouse', label: 'Farmhouse', note: '3º mais buscado: 2.164 buscas por mês.', swatch: ['#f3efe6', '#7f8a78', '#a07a55'],
  look: {
    wall: paint(0xf3efe6), accentWall: paint(0x7f8a78), cabinet: lacquer(0xece6d9), cabinetAlt: lacquer(0x7f8a78), metal: blackMetal, wood: walnut(0xe8c9a8), floorWood: warmFloor(0xffe9d0),
    tile: concrete(0xeae3d6), stone: walnut(0xd9b48f), slab: whiteTile, bathTile: concrete(0xddd6c8), showerTile: whiteTile, sofa: fabric(0xd9cfbd), cloth: fabric(0x8f9886),
    linen: fabric(0xf5f0e4), darkCloth: fabric(0x4c5348), accentCloth: fabric(0x7f8a78), rug: carpet(0xe9dcc3), rugAlt: carpet(0xb7a98d), curtain: paint(0xf4eee0),
  },
}, {
  id: 'vintage', label: 'Vintage', note: '5º mais buscado: 2.009 buscas por mês.', swatch: ['#e6d3b1', '#2f5d56', '#c27a2c'],
  look: {
    wall: paint(0xe9dabf), accentWall: paint(0x2f5d56), cabinet: walnut(0xd9a679), cabinetAlt: lacquer(0x2f5d56), metal: brass, wood: walnut(0xc98f62), floorWood: warmFloor(0xe0b48c),
    tile: travertine(0xe2cda9), stone: travertine(0xf4e3c8), slab: travertine(0xf4e3c8), bathTile: paint(0x7fa097), showerTile: paint(0x3f756b), sofa: fabric(0xc07a2f), cloth: fabric(0x37685f),
    linen: fabric(0xf0e2c6), darkCloth: fabric(0x4a2f22), accentCloth: fabric(0x9c3f2a), rug: carpet(0xd9a068), rugAlt: carpet(0x8d4a34), curtain: paint(0xe8d5b0),
  },
}, {
  id: 'japandi', label: 'Japonês', note: '7º mais buscado: 1.355 buscas por mês.', swatch: ['#e9e1d3', '#a58c6f', '#3a3833'],
  look: {
    wall: paint(0xe9e1d3), accentWall: paint(0xcbbda6), cabinet: oak(0xf5e4cc), cabinetAlt: lacquer(0x3a3833), metal: blackMetal, wood: oak(0xf0d9b8), floorWood: paleFloor(0xffeed8),
    tile: concrete(0xe3dac9), stone: concrete(0xb5ada0), slab: travertine(0xf2e6d2), bathTile: concrete(0xbcb3a4), showerTile: travertine(0xe5d8c2), sofa: fabric(0xcfc3ae), cloth: fabric(0x8c8069),
    linen: fabric(0xefe7d8), darkCloth: fabric(0x3a3833), accentCloth: fabric(0x6b6f58), rug: carpet(0xe8dcc5), rugAlt: carpet(0xb9a88c), curtain: paint(0xf0e9dc),
  },
}, {
  id: 'escandinavo', label: 'Escandinavo', note: '8º mais buscado: 1.180 buscas por mês.', swatch: ['#f6f6f4', '#c9b495', '#8fa3ad'],
  look: {
    wall: paint(0xf6f6f4), accentWall: paint(0xb9c6cc), cabinet: lacquer(0xf7f7f5), cabinetAlt: oak(0xffeed6), metal: { color: 0xc6c9ce, roughness: 0.3, metalness: 1 }, wood: oak(0xffecd0), floorWood: paleFloor(0xffffff),
    tile: concrete(0xf2f2f0), stone: oak(0xffe6c4), slab: whiteTile, bathTile: concrete(0xe2e4e4), showerTile: whiteTile, sofa: fabric(0xbfc5c8), cloth: fabric(0x8fa3ad),
    linen: fabric(0xf8f8f6), darkCloth: fabric(0x55636b), accentCloth: fabric(0xd3a94f), rug: carpet(0xf5efe2), rugAlt: carpet(0xb7c2c7), curtain: paint(0xf8f8f6),
  },
}, {
  id: 'industrial', label: 'Industrial', note: '9º mais buscado: 1.098 buscas por mês.', swatch: ['#8d8b88', '#1f1f21', '#5b4334'],
  look: {
    wall: concrete(0xc4c2be), accentWall: concrete(0x77767a), cabinet: { surface: 'flamed_black_veneer', metres: 1, turned: true }, cabinetAlt: walnut(0x9c8472), metal: blackMetal, wood: walnut(0x9c8472),
    floorWood: warmFloor(0xb09480), tile: concrete(0x9a9896), stone: concrete(0x8a8886), slab: concrete(0x8a8886), bathTile: concrete(0x88868a), showerTile: { color: 0x5a5a5e, surface: 'Tiles107', metres: 1.6, roughness: 0.8 },
    sofa: { color: 0x9a8f88, surface: 'brown_leather', metres: 0.4 }, cloth: fabric(0x5c5b5d), linen: fabric(0xb9b6b1), darkCloth: fabric(0x222224), accentCloth: fabric(0x5b4334), rug: carpet(0x77736e), rugAlt: carpet(0x4f463f), curtain: paint(0x6a696b),
  },
}, {
  id: 'tropical', label: 'Tropical', note: '10º mais buscado: 1.018 buscas por mês.', swatch: ['#f3eddc', '#2f6b4a', '#d99a3d'],
  look: {
    wall: paint(0xf3eddc), accentWall: paint(0x2f6b4a), cabinet: walnut(0xf0cda4), cabinetAlt: lacquer(0x2f6b4a), metal: brass, wood: walnut(0xe0b081), floorWood: warmFloor(0xf5d6b3),
    tile: travertine(0xf2e5cf), stone: whiteMarble, slab: whiteMarble, bathTile: travertine(0xe5dcc6), showerTile: paint(0x3d7d5a), sofa: fabric(0xefe4cd), cloth: fabric(0x4f8a64),
    linen: fabric(0xf7f0df), darkCloth: fabric(0x23492f), accentCloth: fabric(0xd58a34), rug: carpet(0xf0dcb2), rugAlt: carpet(0x7f9b6c), curtain: paint(0xf7f1e2),
  },
}];

const accent = (color: number, soft: number, deep: number): Look => ({ accentWall: paint(color), accentCloth: fabric(color), cloth: fabric(soft), rugAlt: carpet(deep) });

export const yearColors: readonly Style[] = [
  { id: 'sem-cor', label: 'Sem cor', note: 'Mantém as cores do estilo.', swatch: [], look: {} },
  { id: 'aqua-splash', label: 'Aqua Splash', note: 'Pantone 2027 (14-4812), azul-esverdeado.', swatch: ['#85ced1'], look: accent(0x85ced1, 0xa9d9da, 0x6fb0b3) },
  { id: 'sol-da-meia-noite', label: 'Sol da Meia-Noite', note: 'Suvinil 2027, roxo escuro. Tom aproximado.', swatch: ['#46304f'], look: accent(0x46304f, 0x75607d, 0x5b4365) },
  { id: 'pedra-natural', label: 'Pedra Natural', note: 'Coral 2027, verde-claro acinzentado. Tom aproximado.', swatch: ['#b4bca8'], look: accent(0xb4bca8, 0xc6ccbc, 0x949d88) },
];
