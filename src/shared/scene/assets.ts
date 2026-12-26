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
  textureLoader ??= new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'flipY' });
  return textureLoader;
};

const loadOnce = <Loaded>(load: (name: string) => Promise<Loaded>) => {
  const started = new Map<string, Promise<Loaded>>();
  return (name: string) => {
    const cached = started.get(name);
    if (cached) return cached;
    const loading = load(name);
    started.set(name, loading);
    loading.catch(() => started.delete(name));
    return loading;
  };
};

const loadImage = loadOnce(async (name) => {
  const image = await bitmapLoader().loadAsync(
    urlOf(textureUrls, `../assets/textures/${name}.webp`),
  );
  const source = new THREE.TextureSource(image);
  source.needsUpdate = true;
  return { source, release: () => image.close() };
});

const textures = new Map<string, THREE.Texture>();
export const loadTexture = async (
  name: string,
  metres: number,
  turned: boolean,
  colorSpace: THREE.ColorSpace,
) => {
  const { source, release } = await loadImage(name);
  const key = [name, metres, turned].join();
  const cached = textures.get(key);
  if (cached) return cached;
  const texture = new THREE.Texture();
  texture.source = source;
  texture.flipY = false;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1 / metres, 1 / metres);
  texture.rotation = turned ? Math.PI / 2 : 0;
  texture.anisotropy = 8;
  texture.colorSpace = colorSpace;
  // needsUpdate would mark the shared source too and upload it again after release.
  texture.version = 1;
  texture.onUpdate = release;
  textures.set(key, texture);
  return texture;
};

const modelLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const loadSource = loadOnce<GLTF>(async (id) =>
  modelLoader.loadAsync(urlOf(modelUrls, `../assets/models/${id}.glb`)),
);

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

export const takeModels = () => {
  const batch = orders;
  orders = [];
  return async () => {
    const results = await Promise.allSettled(batch.map(fill));
    return results.filter(({ status }) => status === 'rejected').length;
  };
};
