import * as THREE from 'three';
import { loadTexture } from '../../shared/scene/assets';

export type Finish = {
  color?: number; roughness?: number; metalness?: number;
  surface?: string; metres?: number; turned?: boolean; plain?: boolean; relief?: number;
};

const steel: Finish = { color: 0xc6c9ce, roughness: 0.26, metalness: 1 };
const cloth = (color: number): Finish => ({ color, surface: 'rough_linen', metres: 0.27, plain: true, relief: 1.2 });

const base = {
  wall: { color: 0x98979a, roughness: 0.92 }, accentWall: { color: 0x3b3c40, roughness: 0.9 },
  cap: { color: 0x1b1b1d, roughness: 0.9 }, ceiling: { color: 0xe4e3e0, roughness: 0.95 },
  metal: steel, cabinet: { color: 0xc8cbd0, roughness: 0.3, metalness: 0.92 }, cabinetAlt: { color: 0x3a3b3f, roughness: 0.55 },
  mirror: { color: 0xdfe3e8, roughness: 0.05, metalness: 1 },
  black: { color: 0x141416, roughness: 0.5 }, blackGloss: { color: 0x0b0b0d, roughness: 0.12, metalness: 0.1 },
  stone: { surface: 'Marble016', metres: 1.4, roughness: 0.5 }, slab: { surface: 'Marble016', metres: 1.8, roughness: 0.5 },
  floorWood: { color: 0x857c76, surface: 'wood_floor', metres: 1.7, turned: true }, wood: { color: 0x9d958e, surface: 'smoke_speckled_veneer', metres: 1, turned: true },
  tile: { color: 0x8b898a, surface: 'Concrete034', metres: 2, roughness: 0.6 },
  bathTile: { color: 0x6d6c6e, surface: 'Concrete034', metres: 1.6, roughness: 0.6 }, showerTile: { color: 0x75695f, surface: 'Travertine004', metres: 1.4, roughness: 0.6 },
  sofa: cloth(0x8f9298), cloth: cloth(0x77787c), linen: cloth(0xb4b3b5), darkCloth: cloth(0x232326), accentCloth: cloth(0x4a3222),
  leather: { color: 0x8f8278, surface: 'brown_leather', metres: 0.4 },
  rug: { color: 0x6b6b70, surface: 'Carpet016', metres: 0.8 }, rugAlt: { color: 0x57504a, surface: 'Carpet016', metres: 0.8 },
  curtain: { color: 0x85868a, roughness: 0.95 }, white: { color: 0xeeeeec, roughness: 0.22 },
  glass: { color: 0xcfdadf, roughness: 0.04, metalness: 0.3 }, screen: { color: 0x08090b, roughness: 0.16, metalness: 0.2 },
  glow: { color: 0xfff1dc, roughness: 1 }, neon: { color: 0x5b8cff, roughness: 1 },
} satisfies Record<string, Finish>;

export type Role = keyof typeof base;
export type Look = Partial<Record<Role, Finish>>;
const roles = Object.keys(base) as Role[];

export const palette = Object.fromEntries(roles.map((role) => [role, new THREE.MeshStandardMaterial({ name: role })])) as Record<Role, THREE.MeshStandardMaterial>;
palette.curtain.side = THREE.DoubleSide;
Object.assign(palette.glass, { transparent: true, opacity: 0.16, depthWrite: false });
palette.glow.emissive.set(0xffc98a);
palette.neon.emissive.set(0x3f74ff);

export const mergeLooks = (...looks: Look[]): Record<Role, Finish> => Object.assign({}, base, ...looks);

const texturesOf = async ({ surface, metres = 1, turned = false, plain = false }: Finish) => {
  if (!surface) return { map: null, normalMap: null, roughnessMap: null };
  const [map, normalMap, roughnessMap] = await Promise.all([
    plain ? null : loadTexture(`${surface}-color`, metres, turned, THREE.SRGBColorSpace),
    loadTexture(`${surface}-normal`, metres, turned, THREE.NoColorSpace),
    loadTexture(`${surface}-rough`, metres, turned, THREE.NoColorSpace),
  ]);
  return { map, normalMap, roughnessMap };
};

let latest = 0;
// Swaps every material at once, after its textures are ready. Resolves false when a newer look won the race.
export const applyLook = async (...looks: Look[]) => {
  const request = ++latest, finishes = mergeLooks(...looks);
  const textures = await Promise.all(roles.map((role) => texturesOf(finishes[role])));
  if (request !== latest) return false;
  roles.forEach((role, index) => {
    const { color = 0xffffff, roughness = 1, metalness = 0, relief = 1 } = finishes[role];
    const material = palette[role];
    material.color.set(color);
    Object.assign(material, { roughness, metalness, ...textures[index] });
    material.normalScale.setScalar(relief);
    material.needsUpdate = true;
  });
  return true;
};
