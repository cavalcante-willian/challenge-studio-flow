import { type ColumnView } from '@/presentation/board/ColumnView';
import { columnLabelsOf } from '@/presentation/board/dnd/columnLabelsOf';
import { sceneLabelsOf } from '@/presentation/board/dnd/sceneLabelsOf';

/**
 * O nome de um alvo de soltura, para o leitor de tela: "a coluna Em gravação" ou "a cena Chegada".
 * Um identificador que não é de nada do quadro tem o nome vazio.
 *
 * @param columns - as colunas como a tela as mostra
 * @param id - o identificador do alvo
 */
export const targetLabelOf = (columns: readonly ColumnView[], id: string): string =>
  [...columnLabelsOf(columns, id), ...sceneLabelsOf(columns, id)].join('');
