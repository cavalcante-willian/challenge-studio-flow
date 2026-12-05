import { type Board } from '@/domain/board/Board';
import { type Column } from '@/domain/board/Column';
import { emptyBoardOf } from '@/domain/board/emptyBoardOf';
import { replaceColumn } from '@/domain/board/replaceColumn';

import { aSteps } from '@tests/support/factories/aSteps';

/**
 * Um quadro para os testes: o vazio das cinco etapas de `aSteps`, com as colunas dadas no lugar das
 * vazias das suas etapas.
 */
export const aBoard = (columns: readonly Column[] = []): Board =>
  columns.reduce(replaceColumn, emptyBoardOf(aSteps()));
