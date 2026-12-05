import { type UseCases } from '@/application/UseCases';
import { latestOnly } from '@/application/async/latestOnly';
import { serialByKey } from '@/application/async/serialByKey';
import { serializedBySceneId } from '@/application/async/serializedBySceneId';
// editorconfig-checker-disable-next-line
import { createLoadProductions } from '@/application/production/loadProductions/createLoadProductions';
import { createCreateScene } from '@/application/scene/createScene/createCreateScene';
import { createLoadSceneTotal } from '@/application/scene/loadSceneTotal/createLoadSceneTotal';
import { createLoadScenes } from '@/application/scene/loadScenes/createLoadScenes';
import { createMoveScene } from '@/application/scene/moveScene/createMoveScene';
import { createUpdateScene } from '@/application/scene/updateScene/createUpdateScene';
import { type Adapters } from '@/composition/Adapters';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';

/**
 * Monta os casos de uso com os adaptadores: cada um recebe só as portas de que precisa.
 *
 * @remarks
 * As escritas de uma cena (mover e editar) passam pela **mesma** fila, uma instância criada aqui:
 * duas escritas da mesma cena rodam uma por vez. A leitura de uma coluna passa por `latestOnly`,
 * com a coluna como chave: se a mesma coluna é pedida de novo antes de a primeira resposta chegar,
 * só a mais nova vale, e colunas diferentes não se superam. O sinal do pedido chega até o `fetch`,
 * e a requisição velha para de esperar. As produções passam por `latestOnly` com uma chave só: a
 * última busca vence. O total de cenas de uma produção também passa por `latestOnly`, com a
 * produção como chave. A leitura não espera a fila das escritas. Criar uma cena
 * não passa pela fila: o id é novo, e não há outra escrita da mesma cena a ordenar.
 */
export const buildUseCases = ({
  counter,
  fetcher,
  ids,
  instants,
  log,
  placementSaver,
  productionFetcher,
  sceneCreator,
  sceneSaver,
}: Adapters): UseCases => {
  const serial = serialByKey();
  const loadScenes = createLoadScenes({ fetcher, ids, log });
  const loadSceneTotal = createLoadSceneTotal({ counter, ids, log });
  const loadProductions = createLoadProductions({ fetcher: productionFetcher, ids, log });
  return {
    loadProductions: latestOnly(
      (signal) => loadProductions(signal),
      () => 'productions',
    ),
    loadScenes: latestOnly(
      (signal, query: ScenePageQuery) => loadScenes(query, signal),
      (query) => String(query.step),
    ),
    loadSceneTotal: latestOnly(
      (signal, productionId: ProductionId) => loadSceneTotal(productionId, signal),
      (productionId) => productionId,
    ),
    createScene: createCreateScene({ creator: sceneCreator, ids, instants, log }),
    moveScene: serializedBySceneId(
      serial,
      createMoveScene({ ids, instants, log, saver: placementSaver }),
    ),
    updateScene: serializedBySceneId(
      serial,
      createUpdateScene({ ids, instants, log, saver: sceneSaver }),
    ),
  };
};
