import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { type GLTF, GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { low } from './primitives';

type UrlByPath = Record<string, string>;
const textureUrls: UrlByPath = import.meta.glob('../assets/textures/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
});
const modelUrls: UrlByPath = import.meta.glob('../assets/models/*.glb', {
  query: '?url',
  import: 'default',
  eager: true,
});

const urlOf = (urls: UrlByPath, path: string) => {
  const url = urls[path];
  if (!url) throw new Error(`Missing asset ${path}`);
  return url;
};

let textureLoader: THREE.ImageBitmapLoader | undefined;
const bitmapLoader = () => {
  if (textureLoader) return textureLoader;
  const compact = matchMedia('(pointer: coarse)').matches;
  textureLoader = new THREE.ImageBitmapLoader().setOptions({
    imageOrientation: 'flipY',
    ...(compact ? { resizeWidth: 512, resizeHeight: 512 } : {}),
  });
  return textureLoader;
};

const textures = new Map<string, Promise<THREE.Texture>>();
export const loadTexture = (
  name: string,
  metres: number,
  turned: boolean,
  colorSpace: THREE.ColorSpace,
) => {
  const key = [name, metres, turned].join();
  const cached = textures.get(key);
  if (cached) return cached;
  const loading = bitmapLoader()
    .loadAsync(urlOf(textureUrls, `../assets/textures/${name}.webp`))
    .then((image) => {
      const texture = new THREE.Texture(image);
      texture.flipY = false;
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(1 / metres, 1 / metres);
      texture.rotation = turned ? Math.PI / 2 : 0;
      texture.anisotropy = 4;
      texture.colorSpace = colorSpace;
      texture.needsUpdate = true;
      return texture;
    });
  textures.set(key, loading);
  loading.catch(() => textures.delete(key));
  return loading;
};

const modelLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const sources = new Map<string, Promise<GLTF>>();
const loadSource = (id: string) => {
  const cached = sources.get(id);
  if (cached) return cached;
  const loading = modelLoader.loadAsync(urlOf(modelUrls, `../assets/models/${id}.glb`));
  sources.set(id, loading);
  loading.catch(() => sources.delete(id));
  return loading;
};

type Placement = {
  y?: number;
  angle?: number;
  scale?: number;
  parent?: THREE.Object3D;
  without?: string;
  tint?: number;
};
type Order = { id: string; holder: THREE.Group; without?: string; tint?: number };
let orders: Order[] = [];

// Centred on x and z, resting on y. Models face +z at angle 0.
export const model = (
  id: string,
  x: number,
  z: number,
  { y = 0, angle = 0, scale = 1, parent = low, without, tint }: Placement = {},
) => {
  const holder = new THREE.Group();
  holder.position.set(x, y, z);
  holder.rotation.y = angle;
  holder.scale.setScalar(scale);
  holder.userData.loose = true;
  parent.add(holder);
  orders.push({ id, holder, without, tint });
  return holder;
};

const fill = async ({ id, holder, without, tint }: Order) => {
  const object = (await loadSource(id)).scene.clone(true);
  const discarded: THREE.Object3D[] = [];
  object.traverse((node) => {
    if (without && node.name.includes(without)) discarded.push(node);
    if (!(node instanceof THREE.Mesh)) return;
    node.castShadow = node.receiveShadow = true;
    if (tint === undefined || !(node.material instanceof THREE.MeshStandardMaterial)) return;
    node.material = node.material.clone();
    node.material.map = null;
    node.material.color.set(tint);
  });
  for (const node of discarded) node.removeFromParent();
  const bounds = new THREE.Box3().setFromObject(object),
    centre = bounds.getCenter(new THREE.Vector3());
  object.position.sub(new THREE.Vector3(centre.x, bounds.min.y, centre.z));
  holder.add(object);
};

// Hands over the models ordered since the last call; the decor decides when to download them.
export const takeModels = () => {
  const batch = orders;
  orders = [];
  return async () => {
    const results = await Promise.allSettled(batch.map(fill));
    return results.filter(({ status }) => status === 'rejected').length;
  };
};
