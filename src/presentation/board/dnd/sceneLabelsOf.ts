import { type ColumnView } from '@/presentation/board/ColumnView';
import { dragCopy } from '@/presentation/board/dnd/dragCopy';

/**
 * O nome da cena de um identificador de alvo, para o leitor de tela, numa lista de zero ou um
 * nome: "a cena Chegada". Um identificador que não é de cena do quadro não tem nome aqui.
 *
 * @param columns - as colunas como a tela as mostra
 * @param id - o identificador do alvo
 */
export const sceneLabelsOf = (columns: readonly ColumnView[], id: string): readonly string[] =>
  columns
    .flatMap(({ scenes }) => scenes)
    .filter((scene) => scene.id === id)
    .map((scene) => dragCopy.sceneOf(scene.title));
