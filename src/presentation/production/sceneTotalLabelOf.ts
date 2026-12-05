import { matchKind } from '@/domain/match/matchKind';
import { type SceneTotalView } from '@/presentation/production/SceneTotalView';
import { productionCopy } from '@/presentation/production/productionCopy';

/**
 * O texto do total de cenas de um cartão de produção: "1 cena", "N cenas", e uma frase própria
 * enquanto conta e quando não conseguiu contar.
 *
 * @param view - o total como o cartão o tem
 * @returns o texto
 */
export const sceneTotalLabelOf = (view: SceneTotalView): string =>
  matchKind<SceneTotalView, string>(view, {
    loading: () => productionCopy.countingScenes,
    failure: () => productionCopy.totalUnavailable,
    ready: ({ total }) =>
      total === 1 ? productionCopy.oneScene : `${String(total)} ${productionCopy.scenesSuffix}`,
  });
