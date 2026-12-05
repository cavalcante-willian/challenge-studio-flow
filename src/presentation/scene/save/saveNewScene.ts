import { type Board } from '@/domain/board/Board';
import { columnOf } from '@/domain/board/columnOf';
import { readNewScene } from '@/domain/scene/draft/readNewScene';
import { firstStepOf } from '@/domain/step/firstStepOf';
import { type SceneFormValues } from '@/presentation/scene/form/SceneFormValues';
import { type SaveDeps } from '@/presentation/scene/save/SaveDeps';
import { type SaveOutcome } from '@/presentation/scene/save/SaveOutcome';
import { saveResults } from '@/presentation/scene/save/saveResults';

/**
 * Envia o formulário de uma cena nova. O domínio lê os campos e recusa os que não servem, todos de
 * uma vez, e nada é pedido ao servidor. Com os campos aceitos, o caso de uso cria a cena ao fim da
 * primeira coluna. Criar não é mostrado antes da confirmação: só quando o servidor confirma, a cena
 * é contada ao quadro. Nunca rejeita.
 *
 * @param deps - os casos de uso e onde contar o que o servidor confirmou
 * @param board - o quadro como a tela o mostra, de onde sai a coluna da primeira etapa
 * @param values - o que a pessoa digitou
 */
export const saveNewScene = (
  deps: SaveDeps,
  board: Board,
  values: SceneFormValues,
): Promise<SaveOutcome> =>
  readNewScene(values).resolve(
    async (draft) =>
      (
        await deps.createScene({
          draft,
          productionId: deps.productionId,
          column: columnOf(board, firstStepOf(deps.steps)),
        })
      ).resolve((scene) => {
        deps.saved(scene);
        return saveResults.saved;
      }, saveResults.failed),
    (invalid) => Promise.resolve(saveResults.invalid(invalid)),
  );
