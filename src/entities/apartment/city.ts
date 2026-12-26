import * as THREE from 'three';

const createRandom = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
};

const paintSkyline = (context: CanvasRenderingContext2D, width: number, height: number) => {
  const random = createRandom(7),
    sky = context.createLinearGradient(0, 0, 0, height);
  for (const [stop, color] of [
    [0, '#7f9bb5'],
    [0.55, '#d3d9db'],
    [0.62, '#b9bbb9'],
    [1, '#77756f'],
  ] as const)
    sky.addColorStop(stop, color);
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);
  for (let layer = 0; layer < 3; layer++)
    for (let x = 0; x < width; x += 12 + random() * 23) {
      const tower = 11 + random() * 26,
        tall = (30 + random() * 75) * (1 - layer * 0.2),
        base = height * (0.68 + layer * 0.13),
        light = 70 - layer * 11 + random() * 8;
      context.fillStyle = `hsl(30 5% ${light}%)`;
      context.fillRect(x, base - tall, tower, tall + height);
      context.fillStyle = `hsl(215 12% ${light - 17}%)`;
      for (let row = base - tall + 4; row < base + 30; row += 5.5)
        for (let column = x + 2; column < x + tower - 2.5; column += 4.5)
          context.fillRect(column, row, 2, 3);
    }
};

// Illustrative skyline, not the real view.
export const createCity = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (context) paintSkyline(context, canvas.width, canvas.height);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, toneMapped: false });
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(60, 60, 70, 48, 1, true), material);
  dome.position.y = 3;
  return {
    dome,
    setNight: (night: boolean) => {
      material.color.set(night ? 0x1c2436 : 0xffffff);
    },
  };
};
