import { type Board } from '@/domain/board/Board';
import { columnOf } from '@/domain/board/columnOf';
import { columnDropTarget } from '@/domain/board/placement/columnDropTarget';
import { type Scene } from '@/domain/scene/Scene';
import { parseStepId } from '@/domain/step/parseStepId';
import { type SaveDeps } from '@/presentation/scene/save/SaveDeps';
import { type SaveOutcome } from '@/presentation/scene/save/SaveOutcome';
import { saveResults } from '@/presentation/scene/save/saveResults';

/**
 * Leva a cena à etapa escolhida no formulário, pelo caso de uso de mover, que confere a regra do
 * fluxo: a cena vai ao fim da coluna da etapa. Na mesma etapa, não há o que mover e nada é pedido.
 * Só conta o que o servidor confirmou, e a falha vira a mensagem do erro. Nunca rejeita.
 *
 * @param deps - os casos de uso e onde contar o que o servidor confirmou
 * @param board - o quadro como a tela o mostra, de onde sai a coluna de destino
 * @param scene - a cena, já com a edição que o servidor confirmou
 * @param step - a etapa escolhida, como texto
 */
export const moveStep = (
  deps: SaveDeps,
  board: Board,
  scene: Scene,
  step: string,
): Promise<SaveOutcome> =>
  parseStepId(deps.steps, Number(step)).resolve(
    (target) =>
      target === scene.step
        ? Promise.resolve(saveResults.saved)
        : deps
            .moveScene({
              scene,
              target: columnDropTarget(columnOf(board, target)),
              steps: deps.steps,
            })
            .then((moved) =>
              moved.resolve((confirmed) => {
                deps.saved(confirmed);
                return saveResults.saved;
              }, saveResults.failed),
            ),
    (error) => Promise.resolve(saveResults.failed(error)),
  );
