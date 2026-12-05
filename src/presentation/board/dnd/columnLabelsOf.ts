import { type ColumnView } from '@/presentation/board/ColumnView';
import { columnDropId } from '@/presentation/board/dnd/columnDropId';
import { dragCopy } from '@/presentation/board/dnd/dragCopy';

/**
 * O nome da coluna de um identificador de alvo, para o leitor de tela, numa lista de zero ou um
 * nome: "a coluna Em gravação". Um identificador que não é de coluna não tem nome aqui.
 *
 * @param columns - as colunas como a tela as mostra
 * @param id - o identificador do alvo
 */
export const columnLabelsOf = (columns: readonly ColumnView[], id: string): readonly string[] =>
  columns
    .filter(({ step }) => columnDropId(step) === id)
    .map(({ label }) => dragCopy.columnOf(label));
