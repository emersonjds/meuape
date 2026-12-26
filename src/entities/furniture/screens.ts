import * as THREE from 'three';

const WIDTH = 1024,
  HEIGHT = 576;
type Paint = (context: CanvasRenderingContext2D) => void;

const night: Paint = (context) => {
  const sky = context.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, '#070d1f');
  sky.addColorStop(0.6, '#1d3566');
  sky.addColorStop(1, '#c98a5a');
  context.fillStyle = sky;
  context.fillRect(0, 0, WIDTH, 330);
  context.fillStyle = '#f4e3c8';
  context.beginPath();
  context.arc(700, 190, 44, 0, Math.PI * 2);
  context.fill();
  for (const [shade, base, swing] of [
    ['#1a2a4a', 250, 70],
    ['#101b33', 290, 45],
  ] as const) {
    context.fillStyle = shade;
    context.beginPath();
    context.moveTo(0, 340);
    for (let x = 0; x <= WIDTH; x += 32)
      context.lineTo(
        x,
        base - swing * Math.abs(Math.sin(x * 0.006 + base) + 0.4 * Math.sin(x * 0.021)),
      );
    context.lineTo(WIDTH, 340);
    context.fill();
  }
};

const racing: Paint = (context) => {
  night(context);
  context.fillStyle = '#0c1424';
  context.fillRect(0, 330, WIDTH, HEIGHT - 330);
  context.fillStyle = '#23262e';
  context.beginPath();
  context.moveTo(490, 330);
  context.lineTo(534, 330);
  context.lineTo(980, HEIGHT);
  context.lineTo(44, HEIGHT);
  context.fill();
  for (let mark = 0; mark < 7; mark++) {
    const near = 336 + mark * mark * 6,
      size = 2 + mark * 1.9;
    context.fillStyle = '#e8dcc6';
    context.fillRect(512 - size / 2, near, size, 4 + mark * 4);
    for (const side of [-1, 1]) {
      context.fillStyle = mark % 2 ? '#c5703a' : '#5b8cff';
      context.fillRect(
        512 + side * (26 + (near - 330) * 1.95) - size / 2,
        near - mark * 7,
        size,
        6 + mark * 7,
      );
    }
  }
  context.fillStyle = '#141a28';
  context.beginPath();
  context.roundRect(402, 424, 220, 84, 22);
  context.fill();
  context.fillStyle = '#2c4576';
  context.beginPath();
  context.roundRect(436, 384, 152, 62, 24);
  context.fill();
  context.fillStyle = '#0a0e18';
  context.fillRect(456, 398, 112, 32);
  context.fillStyle = '#ff5a3c';
  context.fillRect(416, 448, 46, 12);
  context.fillRect(562, 448, 46, 12);
  context.fillStyle = '#05070c';
  context.fillRect(416, 502, 40, 20);
  context.fillRect(568, 502, 40, 20);
  context.strokeStyle = '#5b8cff';
  context.lineWidth = 12;
  context.beginPath();
  context.arc(902, 470, 62, Math.PI * 0.8, Math.PI * 1.9);
  context.stroke();
  context.fillStyle = '#ffffff';
  context.font = '600 46px sans-serif';
  context.textAlign = 'center';
  context.fillText('218', 902, 484);
  context.font = '600 24px sans-serif';
  context.textAlign = 'left';
  context.fillText('VOLTA 2/3', 36, 52);
  context.fillText('POS. 1', 36, 84);
};

const LINES = [
  [0, 9, 14],
  [1, 12, 6],
  [2, 8, 20, 5],
  [2, 16, 9],
  [3, 7, 13, 11],
  [3, 10, 24],
  [2, 4],
  [1, 3],
  [0, 0],
  [0, 11, 8],
  [1, 6, 18, 7],
  [2, 13, 10],
  [2, 9, 9, 16],
  [1, 4],
  [0, 2],
] as const;
const INKS = ['#7aa2f7', '#c8ccd8', '#d19a66', '#98c379'];
const editor: Paint = (context) => {
  context.fillStyle = '#12151d';
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = '#0c0e14';
  context.fillRect(0, 0, 210, HEIGHT);
  context.fillRect(0, 0, WIDTH, 34);
  for (let entry = 0; entry < 13; entry++) {
    context.fillStyle = entry === 4 ? '#7aa2f7' : '#565d70';
    context.fillRect(26 + (entry % 3) * 14, 60 + entry * 32, 70 + ((entry * 37) % 70), 10);
  }
  LINES.forEach(([indent, ...words], row) => {
    let x = 262 + indent * 34;
    context.fillStyle = '#3a4152';
    context.fillRect(228, 62 + row * 26, 14, 9);
    words.forEach((length, index) => {
      context.fillStyle = INKS[(index + row) % INKS.length];
      context.fillRect(x, 60 + row * 26, length * 12, 12);
      x += length * 12 + 14;
    });
  });
  context.fillStyle = '#0c0e14';
  context.fillRect(210, 462, WIDTH - 210, 114);
  context.fillStyle = '#98c379';
  for (const [row, length] of [
    [0, 210],
    [1, 330],
    [2, 120],
  ])
    context.fillRect(236, 484 + row * 26, length, 11);
};

const desktop: Paint = (context) => {
  night(context);
  context.fillStyle = '#0b1220';
  context.fillRect(0, 330, WIDTH, HEIGHT - 330);
  context.save();
  context.translate(90, 56);
  context.scale(0.62, 0.72);
  editor(context);
  context.restore();
  context.fillStyle = '#ffffff30';
  context.beginPath();
  context.roundRect(262, 500, 500, 58, 16);
  context.fill();
  ['#5b8cff', '#d19a66', '#98c379', '#c8ccd8', '#c5703a', '#7a5cc9', '#2c4576'].forEach(
    (color, index) => {
      context.fillStyle = color;
      context.beginPath();
      context.roundRect(280 + index * 68, 509, 42, 42, 10);
      context.fill();
    },
  );
};

const screen = (paint: Paint) => {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) return new THREE.MeshBasicMaterial({ color: 0x1d3566 });
  paint(context);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshBasicMaterial({ map });
};

const createScreens = () => ({
  racing: screen(racing),
  editor: screen(editor),
  desktop: screen(desktop),
});
let shared: ReturnType<typeof createScreens> | undefined;
export const screens = () => (shared ??= createScreens());
