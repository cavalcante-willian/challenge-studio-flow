import { type LoadProductions } from '@/application/production/loadProductions/LoadProductions';
// editorconfig-checker-disable-next-line
import { type LoadProductionsDeps } from '@/application/production/loadProductions/LoadProductionsDeps';
// editorconfig-checker-disable-next-line
import { productionsLoadFailed } from '@/application/production/loadProductions/productionsLoadFailed';
// editorconfig-checker-disable-next-line
import { productionsLoadSuperseded } from '@/application/production/loadProductions/productionsLoadSuperseded';
import { productionsLoaded } from '@/application/production/loadProductions/productionsLoaded';
import { newActionId } from '@/domain/action/newActionId';

/** Monta o caso de uso `loadProductions` com as portas de que ele precisa. */
export const createLoadProductions =
  ({ fetcher, log, ids }: LoadProductionsDeps): LoadProductions =>
  async (signal) => {
    const actionId = newActionId(ids);
    const result = await fetcher.fetchAll(actionId, signal);
    // Uma busca superada não é falha nem sucesso: o resultado dela vai ser descartado, e o que
    // chegou não deve virar evento de erro
    if (signal.aborted) {
      productionsLoadSuperseded(log, actionId);
      return result;
    }
    // O evento sai quando o resultado é conhecido, e olhar o resultado não o altera
    result.resolve(
      (productions) => productionsLoaded(log, actionId, productions),
      (error) => productionsLoadFailed(log, actionId, error),
    );
    return result;
  };
