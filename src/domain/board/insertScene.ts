import { type Board } from '@/domain/board/Board';
import { mapColumns } from '@/domain/board/mapColumns';
import { type Scene } from '@/domain/scene/Scene';
import { compareScenes } from '@/domain/scene/order/compareScenes';

/**
 * O quadro com `scene` na coluna da etapa dela, no lugar que a posição manda: a coluna continua na
 * ordem de sempre (posição e, em empate, id). As outras colunas ficam como estão.
 */
export const insertScene = (board: Board, scene: Scene): Board =>
  mapColumns(board, (column) =>
    column.step === scene.step
      ? { ...column, scenes: [...column.scenes, scene].sort(compareScenes) }
      : column,
  );
