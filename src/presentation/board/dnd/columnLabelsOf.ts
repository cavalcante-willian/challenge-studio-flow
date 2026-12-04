import { allStepIds } from '@/domain/step/allStepIds';
import { stepLabels } from '@/domain/step/stepLabels';
import { columnDropId } from '@/presentation/board/dnd/columnDropId';
import { dragCopy } from '@/presentation/board/dnd/dragCopy';

/**
 * O nome da coluna de um identificador de alvo, para o leitor de tela, numa lista de zero ou um
 * nome: "a coluna Em gravação". Um identificador que não é de coluna não tem nome aqui.
 *
 * @param id - o identificador do alvo
 */
export const columnLabelsOf = (id: string): readonly string[] =>
  allStepIds
    .filter((step) => columnDropId(step) === id)
    .map((step) => dragCopy.columnOf(stepLabels[step]));
