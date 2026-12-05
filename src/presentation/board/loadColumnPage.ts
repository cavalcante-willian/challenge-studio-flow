import { type LoadLatestScenes } from '@/application/scene/loadScenes/LoadLatestScenes';
import { matchKind } from '@/domain/match/matchKind';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { pageQueryOf } from '@/domain/scene/page/pageQueryOf';
import { type StepId } from '@/domain/step/StepId';
import { type BoardAction } from '@/presentation/board/state/BoardAction';
import { type PageActions } from '@/presentation/board/state/PageActions';

/**
 * Pede uma página de uma coluna e conta ao quadro o que aconteceu: que pediu, e depois que chegou
 * ou que falhou. Um pedido superado por outro mais novo da mesma coluna não conta nada, porque o
 * mais novo é que fala por ela. Nunca rejeita.
 *
 * @param loadScenes - o caso de uso que carrega, em que o último pedido da coluna vence
 * @param productionId - a produção do quadro
 * @param dispatch - por onde as ações chegam ao reducer
 * @param actions - as ações da primeira página ou das seguintes
 * @param step - a etapa da coluna
 * @param page - o número da página, a partir de 1
 */
export const loadColumnPage = (
  loadScenes: LoadLatestScenes,
  productionId: ProductionId,
  dispatch: (action: BoardAction) => void,
  actions: PageActions,
  step: StepId,
  page: number,
): Promise<void> => {
  dispatch(actions.requested(step));
  return pageQueryOf(productionId, step, page).resolve(
    (query) =>
      loadScenes(query).then((outcome) =>
        matchKind(outcome, {
          completed: ({ value }) =>
            value.resolve(
              ({ scenes, total }) => dispatch(actions.loaded(step, scenes, total)),
              ({ message }) => dispatch(actions.failed(step, message)),
            ),
          superseded: () => undefined,
        }),
      ),
    ({ message }) => Promise.resolve(dispatch(actions.failed(step, message))),
  );
};
