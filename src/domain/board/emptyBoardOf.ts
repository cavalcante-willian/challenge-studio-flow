import { type Board } from '@/domain/board/Board';
import { type Step } from '@/domain/step/Step';

/**
 * O quadro antes de qualquer carga: uma coluna para cada etapa da produção, todas sem cenas.
 *
 * @param steps - as etapas da produção
 */
export const emptyBoardOf = (steps: readonly Step[]): Board =>
  Object.fromEntries(steps.map(({ id }) => [id, { step: id, scenes: [] }]));
