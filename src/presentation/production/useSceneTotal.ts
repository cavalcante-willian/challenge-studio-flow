import { useEffect, useState } from 'react';

import { matchKind } from '@/domain/match/matchKind';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { useUseCases } from '@/presentation/context/useUseCases';
import { type SceneTotalView } from '@/presentation/production/SceneTotalView';
import { sceneTotalLoadingView } from '@/presentation/production/sceneTotalLoadingView';
import { sceneTotalViewOf } from '@/presentation/production/sceneTotalViewOf';

/**
 * Liga o caso de uso que conta as cenas de uma produção ao estado de um cartão. Pede ao montar, e
 * de novo se a produção mudar. Uma contagem superada por outra mais nova não muda nada: a mais
 * nova é que fala. Nunca rejeita, porque a falha do caso de uso já vem como dado.
 *
 * @param productionId - a produção do cartão
 * @returns o total como o cartão o mostra
 */
export const useSceneTotal = (productionId: ProductionId): SceneTotalView => {
  const { loadSceneTotal } = useUseCases();
  const [view, setView] = useState<SceneTotalView>(sceneTotalLoadingView);

  useEffect(() => {
    void loadSceneTotal(productionId).then((outcome) =>
      matchKind(outcome, {
        completed: ({ value }) => setView(sceneTotalViewOf(value)),
        superseded: () => undefined,
      }),
    );
  }, [loadSceneTotal, productionId]);

  return view;
};
