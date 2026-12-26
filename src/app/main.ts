import { type ViewId, views } from '../entities/apartment/plan';
import { type BuiltDecor, buildDecor, type DecorId } from '../entities/decor/decors';
import { applyLook, fetchLook } from '../entities/look/palette';
import { type Choice, choiceHash, looksOf, readChoice } from '../features/switch-look/choice';
import type { Move } from '../features/walk/walk';
import { createScreenLock } from '../shared/lib/awake';
import { mountDecorPanel } from '../widgets/decor-panel/decor-panel';
import { createTourBar } from '../widgets/tour-bar/tour-bar';
import { createViewer } from '../widgets/viewer/viewer';
import { saveForOffline } from './offline';

const byId = <T extends HTMLElement>(id: string, type: new () => T) => {
  const found = document.getElementById(id);
  if (!(found instanceof type)) throw new Error(`Missing #${id}`);
  return found;
};

const flags = decodeURIComponent(location.hash.slice(1)).split(',');
const status = byId('status', HTMLDivElement),
  statusText = byId('status-text', HTMLSpanElement),
  retry = byId('retry', HTMLButtonElement);
const say = (message: string, failed = false) => {
  statusText.textContent = message;
  status.hidden = !message;
  retry.hidden = !failed;
};

const nextTask = () => new Promise((resolve) => setTimeout(resolve));

const announceOffline = () => {
  if (!status.hidden) return;
  const message = 'Pronto para usar sem internet.';
  say(message);
  setTimeout(() => {
    if (statusText.textContent === message) say('');
  }, 4000);
};

const start = () => {
  let choice = readChoice(flags),
    latest = 0;
  const built = new Map<DecorId, BuiltDecor>(),
    furnished = new Map<DecorId, Promise<number>>();
  void fetchLook(...looksOf(choice));
  const keepScreenOn = createScreenLock();
  const renderTour = createTourBar(byId('tour-bar', HTMLElement));
  const navigation = byId('views', HTMLElement);
  const markView = (id: string) => {
    for (const button of navigation.querySelectorAll('button')) {
      const current = button.dataset.view === id;
      button.setAttribute('aria-pressed', String(current));
      if (current) button.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
  };
  const viewer = createViewer(
    byId('stage', HTMLElement),
    byId('labels', HTMLDivElement),
    (tour) => {
      renderTour(tour, choice.decor);
      keepScreenOn(tour?.state === 'walking' || tour?.state === 'looking');
    },
    markView,
  );

  const show = async (next: Choice) => {
    const request = ++latest;
    choice = next;
    say('Montando a decoração…');
    try {
      await nextTask();
      const decor = built.get(next.decor) ?? buildDecor(next.decor);
      built.set(next.decor, decor);
      if (!(await applyLook(...looksOf(next)))) return;
      const furnishing = furnished.get(next.decor) ?? decor.loadModels();
      furnished.set(next.decor, furnishing);
      await viewer.show(decor.layer);
      if (request !== latest) return;
      say('Trazendo os móveis…');
      const missing = await furnishing;
      if (request !== latest) return;
      await viewer.settle();
      if (request === latest)
        say(
          missing ? 'Alguns objetos não carregaram. Recarregue a página para tentar de novo.' : '',
        );
    } catch {
      if (request === latest) say('Não consegui carregar os materiais. Verifique a conexão.', true);
    }
  };
  retry.onclick = () => {
    void show(choice);
  };

  const go = (id: ViewId) => {
    viewer.go(id);
    markView(id);
  };
  const viewIds = Object.keys(views) as ViewId[];
  navigation.append(
    ...viewIds.map((id) => {
      const button = document.createElement('button');
      button.textContent = views[id].label;
      button.dataset.view = id;
      button.onclick = () => go(id);
      return button;
    }),
  );

  const toggle = (id: string, action: (pressed: boolean) => void) => {
    const button = byId(id, HTMLButtonElement);
    button.onclick = () => {
      const pressed = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(pressed));
      action(pressed);
    };
    return button;
  };
  const night = toggle('night', viewer.setNight),
    measures = toggle('measures', viewer.setMeasures);
  const panel = byId('panel', HTMLFormElement),
    decorate = toggle('decorate', (open) => {
      panel.hidden = !open;
    });
  byId('close-panel', HTMLButtonElement).onclick = () => {
    decorate.click();
    decorate.focus();
  };
  mountDecorPanel(panel, choice, (next) => {
    history.replaceState(null, '', choiceHash(next));
    void show(next);
  });

  const startTour = () => {
    if (!panel.hidden) decorate.click();
    markView('');
    viewer.startTour();
  };
  byId('start-tour', HTMLButtonElement).onclick = startTour;
  byId('tour-toggle', HTMLButtonElement).onclick = viewer.toggleTour;
  byId('tour-next', HTMLButtonElement).onclick = viewer.nextStop;
  byId('tour-exit', HTMLButtonElement).onclick = viewer.stopTour;

  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-move]')) {
    const move = button.dataset.move as Move;
    button.onpointerdown = (event) => {
      event.preventDefault();
      viewer.hold(move);
    };
    for (const type of ['pointerup', 'pointerleave', 'pointercancel'] as const)
      button.addEventListener(type, () => viewer.release(move));
  }

  go(viewIds.find((id) => flags.includes(id)) ?? 'maquete');
  if (flags.includes('noite')) night.click();
  if (flags.includes('medidas')) measures.click();
  if (flags.includes('decorar')) decorate.click();
  void show(choice).then(() => {
    if (flags.includes('tour')) startTour();
    void saveForOffline(announceOffline);
  });
  if (import.meta.env.DEV || flags.includes('stats')) Object.assign(window, { viewer });
};

try {
  start();
} catch {
  say(
    'Seu navegador não conseguiu abrir o 3D. Ative a aceleração gráfica ou tente outro navegador.',
  );
}
