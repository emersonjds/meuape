import { stops } from '../../entities/apartment/plan';
import { type DecorId, decors } from '../../entities/decor/decors';
import type { Tour } from '../../features/tour/tour';

const element = (root: HTMLElement, name: string) => {
  const found = root.querySelector<HTMLElement>(`[data-tour="${name}"]`);
  if (!found) throw new Error(`Missing tour element ${name}`);
  return found;
};

export const createTourBar = (root: HTMLElement) => {
  const room = element(root, 'room'),
    step = element(root, 'step'),
    tip = element(root, 'tip'),
    toggle = element(root, 'toggle'),
    next = element(root, 'next');
  return (tour: Tour | null, decor: DecorId) => {
    root.hidden = !tour;
    document.body.classList.toggle('touring', Boolean(tour));
    if (!tour) return;
    const { id, label } = stops[tour.index],
      finished = tour.state === 'finished';
    room.textContent = finished ? 'Fim do tour' : label;
    step.textContent = `${tour.index + 1} de ${stops.length}`;
    tip.textContent = finished
      ? 'Continue andando por conta própria ou saia do tour.'
      : (decors[decor].tips[id] ?? '');
    toggle.hidden = next.hidden = finished;
    toggle.textContent = tour.state === 'paused' ? 'Continuar' : 'Pausar';
  };
};
