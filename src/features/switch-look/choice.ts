import { type DecorId, decorIds, decors } from '../../entities/decor/decors';
import type { Look } from '../../entities/look/palette';
import { styles, yearColors } from '../../entities/look/styles';

export type Choice = { decor: DecorId; style: string; color: string };
const initial: Choice = { decor: 'noturno', style: styles[0].id, color: yearColors[0].id };

export const readChoice = (flags: readonly string[]): Choice => ({
  decor: decorIds.find((id) => flags.includes(id)) ?? initial.decor,
  style: styles.find(({ id }) => flags.includes(id))?.id ?? initial.style,
  color: yearColors.find(({ id }) => flags.includes(id))?.id ?? initial.color,
});

export const choiceHash = ({ decor, style, color }: Choice) => `#${[decor, style, color].join()}`;

export const looksOf = ({ decor, style, color }: Choice): Look[] => [
  decors[decor].look,
  styles.find(({ id }) => id === style)?.look ?? {},
  yearColors.find(({ id }) => id === color)?.look ?? {},
];
