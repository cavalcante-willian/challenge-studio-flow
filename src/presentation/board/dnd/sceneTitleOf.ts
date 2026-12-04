import { type ColumnView } from '@/presentation/board/ColumnView';

/**
 * O título da cena de um identificador, para o leitor de tela. Uma cena que não está no quadro
 * tem o título vazio.
 *
 * @param columns - as colunas como a tela as mostra
 * @param id - o identificador da cena
 */
export const sceneTitleOf = (columns: readonly ColumnView[], id: string): string =>
  columns
    .flatMap(({ scenes }) => scenes)
    .filter((scene) => scene.id === id)
    .map((scene) => scene.title)
    .join('');
