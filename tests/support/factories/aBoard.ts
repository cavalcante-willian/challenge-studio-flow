import { type Board } from '@/domain/board/Board';
import { type Column } from '@/domain/board/Column';
import { emptyBoard } from '@/domain/board/emptyBoard';
import { replaceColumn } from '@/domain/board/replaceColumn';

/** Um quadro para os testes: o vazio, com as colunas dadas no lugar das vazias das suas etapas. */
export const aBoard = (columns: readonly Column[] = []): Board =>
  columns.reduce(replaceColumn, emptyBoard);
