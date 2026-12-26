import { decorIds, decors } from '../../entities/decor/decors';
import { styles, yearColors } from '../../entities/look/styles';
import type { Choice } from '../../features/switch-look/choice';

type Option = { id: string; label: string; note: string; swatch?: readonly string[] };

const createOption = (
  group: keyof Choice,
  { id, label, note, swatch = [] }: Option,
  checked: boolean,
) => {
  const row = document.createElement('label'),
    input = document.createElement('input'),
    text = document.createElement('span'),
    name = document.createElement('b'),
    colors = document.createElement('span');
  Object.assign(input, { type: 'radio', name: group, value: id, checked });
  name.textContent = label;
  text.append(name, note);
  text.className = 'text';
  colors.className = 'swatch';
  for (const color of swatch) {
    const chip = document.createElement('i');
    chip.style.background = color;
    colors.append(chip);
  }
  row.append(input, text, colors);
  return row;
};

const createGroup = (
  group: keyof Choice,
  title: string,
  options: readonly Option[],
  selected: string,
  source?: string,
) => {
  const fieldset = document.createElement('fieldset'),
    legend = document.createElement('legend');
  legend.textContent = title;
  fieldset.append(
    legend,
    ...options.map((option) => createOption(group, option, option.id === selected)),
  );
  if (source) {
    const note = document.createElement('p');
    note.textContent = source;
    fieldset.append(note);
  }
  return fieldset;
};

export const mountDecorPanel = (
  form: HTMLFormElement,
  choice: Choice,
  onChange: (choice: Choice) => void,
) => {
  form.append(
    createGroup(
      'decor',
      'Decoração',
      decorIds.map((id) => ({ id, ...decors[id] })),
      choice.decor,
    ),
    createGroup(
      'style',
      'Estilo',
      styles,
      choice.style,
      'Buscas no Google Brasil para sala de estar, média mensal de out/2025 a ago/2026, estudo da Inflow. O estilo troca cores e materiais; os móveis continuam os da decoração.',
    ),
    createGroup(
      'color',
      'Cor de 2027',
      yearColors,
      choice.color,
      'Entra na parede de destaque e nos tecidos. Tons de tela são aproximados: confira na amostra da marca.',
    ),
  );
  let current = choice;
  form.addEventListener('change', (event) => {
    if (!(event.target instanceof HTMLInputElement)) return;
    current = { ...current, [event.target.name]: event.target.value };
    onChange(current);
  });
};
