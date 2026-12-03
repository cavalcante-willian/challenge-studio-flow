import { type Board } from '@/domain/board/Board';

/** O quadro antes de qualquer carga: as cinco colunas, todas sem cenas. */
export const emptyBoard: Board = {
  1: { step: 1, scenes: [] },
  2: { step: 2, scenes: [] },
  3: { step: 3, scenes: [] },
  4: { step: 4, scenes: [] },
  5: { step: 5, scenes: [] },
};
