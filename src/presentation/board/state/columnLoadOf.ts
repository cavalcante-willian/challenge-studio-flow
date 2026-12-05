import { type StepId } from '@/domain/step/StepId';
import { type ColumnLoad } from '@/presentation/board/state/ColumnLoad';

/**
 * O estado de carregamento da coluna de uma etapa. Uma etapa que o quadro não conhece não pediu
 * nada, e por isso está parada: quem lê não decide nada.
 *
 * @param loads - o carregamento de cada coluna
 * @param step - a etapa
 */
export const columnLoadOf = (
  loads: Readonly<Record<StepId, ColumnLoad>>,
  step: StepId,
): ColumnLoad => loads[step] ?? { kind: 'idle' };
