import { takeModels } from '../../shared/scene/assets';
import { mergeStatic } from '../../shared/scene/merge';
import { createLayer, useLayer, type Layer } from '../../shared/scene/primitives';
import type { StopId } from '../apartment/plan';
import type { Finish, Look } from '../look/palette';
import { buildLuxury } from './luxury';
import { buildModular } from './modular';
import { buildSilver } from './silver';

export type DecorId = 'prata' | 'alto-padrao' | 'modulados';
type Decor = { label: string; note: string; build: () => void; look: Look; tips: Partial<Record<StopId, string>> };

const cloth = (color: number): Finish => ({ color, surface: 'rough_linen', metres: 0.27, plain: true, relief: 1.2 });
const darkWalnut: Finish = { color: 0xf4e4d8, surface: 'smoke_speckled_veneer', metres: 1, turned: true };
const oak: Finish = { color: 0xf2e6d6, surface: 'mocha_oak_veneer', metres: 1, turned: true };

export const decors: Record<DecorId, Decor> = {
  prata: {
    label: 'Prata', note: 'Cinza, preto e marrom com móveis prateados.', build: buildSilver, look: {},
    tips: { entrada: 'Cozinha à esquerda, estar ao fundo.', escritorio: 'Mesa de trabalho e cama de solteiro para visitas.' },
  },
  'alto-padrao': {
    label: 'Alto padrão', note: 'Nogueira, mármore, latão e sofá Chesterfield.', build: buildLuxury,
    look: {
      wall: { color: 0xd8cfc2, roughness: 0.92 }, accentWall: { color: 0xc4b8a8, roughness: 0.85 }, cabinet: darkWalnut, cabinetAlt: { color: 0x2b2624, roughness: 0.5 }, wood: darkWalnut,
      metal: { color: 0xc39a5b, roughness: 0.26, metalness: 1 }, stone: { color: 0xfff2e2, surface: 'Marble012', metres: 1.8, roughness: 0.5 }, floorWood: { color: 0xd2b8a4, surface: 'wood_floor', metres: 1.7, turned: true },
      tile: { color: 0xf6e9da, surface: 'Marble012', metres: 2.4, roughness: 0.6 }, bathTile: { color: 0xf6e9da, surface: 'Marble012', metres: 1.8, roughness: 0.6 }, showerTile: { surface: 'Travertine004', metres: 1.4, roughness: 0.7 },
      sofa: { color: 0xffffff, surface: 'curly_teddy_natural', metres: 0.33 }, linen: { color: 0xf4ebe0, surface: 'curly_teddy_natural', metres: 0.33 }, cloth: cloth(0x8d7a69), accentCloth: cloth(0x6b4630), darkCloth: cloth(0x2c2521),
      rug: { color: 0xf2e6d4, surface: 'Carpet016', metres: 0.8 }, curtain: { color: 0xe9e0d3, roughness: 0.95 },
    },
    tips: { cozinha: 'Geladeira e lavanderia escondidas atrás da marcenaria.', sala: 'Mesas de apoio pequenas mantêm a passagem livre.', suite: 'Guarda-roupa até o teto, com espelho na porta central.', escritorio: 'Estante de parede inteira, mesa e poltrona de leitura.' },
  },
  modulados: {
    label: 'Modulados', note: 'Marcenaria até o teto: todo móvel guarda algo.', build: buildModular,
    look: {
      wall: { color: 0xe9e6e1, roughness: 0.92 }, accentWall: { color: 0x6d6a68, roughness: 0.9 }, cabinet: oak, cabinetAlt: { color: 0x46464a, roughness: 0.55 }, wood: oak, metal: { color: 0x1d1d1f, roughness: 0.4, metalness: 0.6 },
      stone: { color: 0xd5d2ce, surface: 'Concrete034', metres: 2, roughness: 0.7 }, slab: { surface: 'Tiles107', metres: 1.6, roughness: 0.8 }, floorWood: { color: 0xeadfd2, surface: 'laminate_floor_02', metres: 1.7 }, tile: { color: 0xcfcac4, surface: 'Concrete034', metres: 2, roughness: 0.7 },
      bathTile: { color: 0xa9a5a1, surface: 'Concrete034', metres: 1.6, roughness: 0.7 }, showerTile: { surface: 'Tiles107', metres: 1.6, roughness: 0.8 }, sofa: cloth(0x9b9894), linen: cloth(0xe2ded8), cloth: cloth(0x7a756f), accentCloth: cloth(0x7a4f35), darkCloth: cloth(0x2b2b2d),
      rug: { color: 0xd8d0c4, surface: 'Carpet016', metres: 0.8 }, curtain: { color: 0xdedad4, roughness: 0.95 },
    },
    tips: {
      entrada: 'Armário fechado esconde tanque e lava-roupa.', cozinha: 'Armários até o teto, inclusive sobre a geladeira.', jantar: 'O banco da mesa é um baú e libera a passagem.', sala: 'Pufes com baú servem de mesa de centro e de assento extra.',
      terraco: 'Banco-baú guarda ferramentas e almofadas.', circulacao: 'Sapateira de 18 cm de profundidade, com espelho.', escritorio: 'Cama com gavetas vira sofá durante o dia.', suite: 'Ponte sobre a cama, gavetas embaixo e guarda-roupa até o teto.',
    },
  },
};

export const decorIds = Object.keys(decors) as DecorId[];

export type BuiltDecor = { layer: Layer; loadModels: () => Promise<number> };
export const buildDecor = (id: DecorId): BuiltDecor => {
  const layer = createLayer();
  useLayer(layer);
  decors[id].build();
  mergeStatic(layer.low); mergeStatic(layer.up);
  return { layer, loadModels: takeModels() };
};
