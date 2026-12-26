import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createCity } from '../../entities/apartment/city';
import { createLights } from '../../entities/apartment/lights';
import {
  roomAt,
  roomLabels,
  type StopId,
  stops,
  type View,
  type ViewId,
  views,
} from '../../entities/apartment/plan';
import { buildShell } from '../../entities/apartment/shell';
import { palette } from '../../entities/look/palette';
import { aim, createTour, EYE_HEIGHT, type Tour } from '../../features/tour/tour';
import {
  blockedBy,
  clampFov,
  isMove,
  keyMap,
  type Move,
  type Pose,
  pinchFov,
  restingFov,
  walk,
} from '../../features/walk/walk';
import { createAdaptiveRatio } from '../../shared/lib/adaptive-ratio';
import { distance, type Finger, twist } from '../../shared/lib/gesture';
import type { Blocked } from '../../shared/lib/grid-path';
import { mergeStatic } from '../../shared/scene/merge';
import type { Layer } from '../../shared/scene/primitives';
import { createStage, isCompact } from '../../shared/scene/stage';

const TOUCH_RATIO = 1.5;
const REST = 160;
const DOUBLE_TAP = 320;
const FINGERTIP = 24;
const TABLETOP = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.4);
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export const createViewer = (
  container: HTMLElement,
  labelContainer: HTMLElement,
  onTour: (tour: Tour | null) => void,
  onEnter: (room: StopId) => void,
) => {
  const compact = isCompact(),
    { renderer, scene, environment } = createStage(container),
    canvas = renderer.domElement;
  const shell = buildShell(),
    city = createCity(),
    lights = createLights(compact);
  for (const group of [shell.layer.low, shell.layer.up, shell.roof]) mergeStatic(group);
  scene.add(shell.layer.low, shell.layer.up, shell.roof, city.dome, lights.group);

  const model = new THREE.PerspectiveCamera(34, 1, 0.1, 200),
    eye = new THREE.PerspectiveCamera(70, 1, 0.04, 200);
  eye.rotation.order = 'YXZ';
  const orbit = new OrbitControls(model, canvas);
  Object.assign(orbit, {
    enableDamping: true,
    maxPolarAngle: 1.45,
    minDistance: 3,
    maxDistance: 38,
    zoomToCursor: true,
    maxTargetRadius: 4.5,
  });
  orbit.cursor.set(3.6, 0, 2.9);

  const fullRatio = Math.min(devicePixelRatio, 2),
    adaptive = compact
      ? createAdaptiveRatio(fullRatio, TOUCH_RATIO, 1)
      : createAdaptiveRatio(fullRatio),
    fingers = new Map<number, Finger>(),
    moves = new Set<Move>();
  let pose: Pose = { x: 1.15, z: 0.35, yaw: 0, pitch: 0 },
    inside = false,
    night = false,
    measures = false;
  let furniture: Layer | null = null,
    blocked: Blocked = blockedBy(shell.layer.solids),
    tour: Tour | null = null;
  let width = 1,
    height = 1,
    pending = 0,
    scheduled = false,
    last = 0,
    sharpening = 0,
    modelView: ViewId = 'maquete',
    touched: Finger | null = null,
    tapped: { point: Finger; at: number } | null = null;

  const wake = (frames = 2) => {
    pending = Math.max(pending, frames);
    if (scheduled) return;
    clearTimeout(sharpening);
    scheduled = true;
    last = 0;
    requestAnimationFrame(frame);
  };
  const setRatio = (ratio: number) => {
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
  };
  const refreshShadows = () => {
    renderer.shadowMap.needsUpdate = true;
    wake();
  };

  const settle = async () => {
    await renderer.compileAsync(scene, inside ? eye : model);
    refreshShadows();
  };

  const projected = new THREE.Vector3();
  const labels = roomLabels.map(({ title, size, at: [x, z] }) => {
    const node = document.createElement('div'),
      name = document.createElement('b');
    node.className = 'label';
    node.hidden = true;
    name.textContent = title;
    node.append(name, size);
    labelContainer.append(node);
    return { node, point: new THREE.Vector3(x, 0.9, z) };
  });
  const placeLabels = () => {
    for (const { node, point } of labels) {
      node.hidden = !measures || inside;
      if (node.hidden) continue;
      projected.copy(point).project(model);
      node.style.transform = `translate(-50%,-50%) translate(${((projected.x + 1) / 2) * width}px,${((1 - projected.y) / 2) * height}px)`;
    }
  };
  const draw = () => {
    eye.position.set(pose.x, EYE_HEIGHT, pose.z);
    eye.rotation.set(pose.pitch, pose.yaw, 0);
    renderer.render(scene, inside ? eye : model);
    placeLabels();
  };
  const sharpen = () => {
    setRatio(fullRatio);
    draw();
  };
  const setFov = (degrees: number) => {
    eye.fov = degrees;
    eye.updateProjectionMatrix();
    wake();
  };
  const reportTour = (previous: string) => {
    if (!tour || previous === `${tour.index}${tour.state}`) return;
    onTour(tour);
  };
  const frame = (now: number) => {
    if (!furniture) {
      scheduled = false;
      return;
    }
    const elapsed = last ? now - last : 0,
      seconds = Math.min(elapsed / 1000, 0.05);
    last = now;
    pending--;
    if (inside && moves.size) {
      pose = walk(pose, moves, seconds, blocked);
      pending = Math.max(pending, 1);
    }
    if (tour && (tour.state === 'walking' || tour.state === 'looking')) {
      const before = `${tour.index}${tour.state}`;
      pose = tour.update(seconds);
      pending = Math.max(pending, 1);
      reportTour(before);
    }
    if (orbit.enabled) orbit.update();
    setRatio(elapsed ? adaptive.sample(elapsed) : adaptive.current());
    draw();
    if (pending > 0) {
      requestAnimationFrame(frame);
      return;
    }
    scheduled = false;
    if (renderer.getPixelRatio() !== fullRatio) sharpening = setTimeout(sharpen, REST);
  };

  const applyLight = () => {
    lights.set(night, inside);
    city.setNight(night);
    scene.environmentIntensity = night ? 0.16 : inside ? 0.42 : 0.5;
    for (const material of Object.values(palette)) {
      material.envMap = material.metalness > 0.5 ? environment : null;
      material.envMapIntensity = night ? 0.4 : inside ? 0.85 : 0.7;
    }
    renderer.toneMappingExposure = night ? 1.05 : 1;
    scene.background = new THREE.Color(night ? 0x121214 : 0xa3a2a0);
    refreshShadows();
  };
  const setInside = (next: boolean) => {
    inside = next;
    orbit.enabled = !next;
    shell.layer.up.visible = shell.roof.visible = city.dome.visible = next;
    if (furniture) furniture.up.visible = next;
    document.body.classList.toggle('inside', next);
    applyLight();
  };
  const stopTour = () => {
    if (tour) {
      tour = null;
      onTour(null);
    }
  };
  const takeOver = () => {
    if (tour && tour.state !== 'paused' && tour.state !== 'finished') {
      tour.pause();
      onTour(tour);
    }
  };

  const frameModel = (id: ViewId) => {
    modelView = id;
    const reach =
      width < height ? Math.min(3, (1.32 * height) / width) : Math.max(1, (1.5 * height) / width);
    orbit.target.set(3.6, 0, id === 'cima' ? 3 : 2.9);
    model.position.set(
      ...(id === 'cima'
        ? ([3.6, 12.6 * reach, 3.01] as const)
        : ([3.6 + 4.2 * reach, 8.6 * reach, 2.75 + 7.4 * reach] as const)),
    );
    orbit.update();
  };

  const go = (id: ViewId) => {
    const view: View = views[id];
    stopTour();
    if (view.at && view.look) {
      const [x, , z] = view.at;
      pose = { x, z, ...aim(x, z, view.look) };
    } else frameModel(id);
    setInside(Boolean(view.at));
  };

  const raycaster = new THREE.Raycaster(),
    pointed = new THREE.Vector3();
  const enter = ([x, y]: Finger) => {
    raycaster.setFromCamera(new THREE.Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), model);
    const room = raycaster.ray.intersectPlane(TABLETOP, pointed) && roomAt(pointed.x, pointed.z);
    if (!room) return;
    const [atX, atZ] = room.at;
    pose = { x: atX, z: atZ, ...aim(atX, atZ, room.look) };
    setInside(true);
    onEnter(room.id);
  };

  addEventListener('keydown', (event) => {
    if (!inside || !isMove(event.code) || event.target instanceof HTMLInputElement) return;
    event.preventDefault();
    takeOver();
    moves.add(keyMap[event.code]);
    wake();
  });
  addEventListener('keyup', (event) => {
    if (isMove(event.code)) moves.delete(keyMap[event.code]);
  });
  addEventListener('blur', () => moves.clear());
  canvas.addEventListener('pointerdown', (event) => {
    fingers.set(event.pointerId, [event.clientX, event.clientY]);
    touched = fingers.size === 1 ? [event.clientX, event.clientY] : null;
    if (!inside) return;
    takeOver();
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    const before = fingers.get(event.pointerId);
    if (!before) return;
    const after: Finger = [event.clientX, event.clientY];
    fingers.set(event.pointerId, after);
    if (fingers.size > 1) {
      const other = [...fingers].find(([id]) => id !== event.pointerId)?.[1] ?? after;
      if (inside) setFov(pinchFov(eye.fov, distance(before, other), distance(after, other)));
      else orbit.rotateLeft(-twist(other, before, after));
      return;
    }
    if (!inside) return;
    pose = {
      ...pose,
      yaw: pose.yaw + (after[0] - before[0]) * 0.0042,
      pitch: clamp(pose.pitch + (after[1] - before[1]) * 0.0042, -1.2, 1.1),
    };
    wake();
  });
  canvas.addEventListener('pointerup', (event) => {
    const point: Finger = [event.clientX, event.clientY];
    if (inside || !touched || distance(touched, point) > FINGERTIP) {
      tapped = null;
      return;
    }
    if (
      tapped &&
      event.timeStamp - tapped.at < DOUBLE_TAP &&
      distance(tapped.point, point) < FINGERTIP
    ) {
      tapped = null;
      enter(point);
    } else tapped = { point, at: event.timeStamp };
  });
  for (const type of ['pointerup', 'pointercancel'] as const)
    canvas.addEventListener(type, (event) => {
      fingers.delete(event.pointerId);
    });
  canvas.addEventListener(
    'wheel',
    (event) => {
      if (inside) setFov(clampFov(eye.fov + event.deltaY * 0.03));
    },
    { passive: true },
  );
  orbit.addEventListener('change', () => wake());

  const resize = () => {
    const wasUpright = width < height;
    width = container.clientWidth;
    height = container.clientHeight;
    renderer.setSize(width, height);
    for (const camera of [model, eye]) {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    setFov(restingFov(width / height));
    if (!inside && wasUpright !== width < height) frameModel(modelView);
  };
  addEventListener('resize', resize);
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  setRatio(fullRatio);
  resize();

  return {
    go,
    settle,
    setNight: (next: boolean) => {
      night = next;
      document.body.classList.toggle('night', next);
      applyLight();
    },
    setMeasures: (next: boolean) => {
      measures = next;
      wake();
    },
    hold: (move: Move) => {
      takeOver();
      moves.add(move);
      wake();
    },
    release: (move: Move) => {
      moves.delete(move);
    },
    show: async (layer: Layer) => {
      if (furniture !== layer) {
        if (furniture) scene.remove(furniture.low, furniture.up);
        furniture = layer;
        layer.up.visible = inside;
        scene.add(layer.low, layer.up);
        blocked = blockedBy([...shell.layer.solids, ...layer.solids]);
      }
      applyLight();
      await settle();
    },
    startTour: () => {
      const [x, z] = stops[0].at;
      if (!inside) pose = { x, z, ...aim(x, z, stops[0].look) };
      setFov(restingFov(width / height));
      tour = createTour({
        stops,
        blocked: (px, pz) => blocked(px, pz),
        pose,
        instant: matchMedia('(prefers-reduced-motion: reduce)').matches,
      });
      setInside(true);
      onTour(tour);
      wake();
    },
    toggleTour: () => {
      if (!tour) return;
      if (tour.state === 'paused') tour.resume(pose);
      else tour.pause();
      onTour(tour);
      wake();
    },
    nextStop: () => {
      if (tour) {
        if (tour.state === 'paused') tour.resume(pose);
        tour.next();
        onTour(tour);
        wake();
      }
    },
    stopTour,
    stats: () => ({
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      programs: renderer.info.programs?.length ?? 0,
    }),
  };
};
export type Viewer = ReturnType<typeof createViewer>;
