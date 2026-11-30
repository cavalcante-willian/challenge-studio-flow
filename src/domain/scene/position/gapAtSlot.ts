import { POSITION_STEP } from '@/domain/scene/position/POSITION_STEP';
import { type PositionGap } from '@/domain/scene/position/PositionGap';

/**
 * O vão do encaixe `slot` de uma coluna cujas posições, em ordem crescente, são `positions`. O
 * encaixe 0 fica antes da primeira cena, e o encaixe `positions.length` depois da última.
 *
 * O limite de baixo é a posição da cena anterior (ou 0, no começo). O de cima é a posição da
 * cena seguinte, ou, quando ela está longe ou não existe, `POSITION_STEP` acima do de baixo.
 */
export const gapAtSlot = (positions: readonly number[], slot: number): PositionGap => {
  const lower = Math.max(0, ...positions.slice(0, slot));
  const upper = Math.min(lower + 2 * POSITION_STEP, ...positions.slice(slot));
  return { lower, upper };
};
