import { useCallback, useEffect, useState } from 'react';

import { matchKind } from '@/domain/match/matchKind';
import { useUseCases } from '@/presentation/context/useUseCases';
import { type ProductionsView } from '@/presentation/production/ProductionsView';
import { type UseProductionsResult } from '@/presentation/production/UseProductionsResult';
import { productionsLoadingView } from '@/presentation/production/productionsLoadingView';
import { productionsViewOf } from '@/presentation/production/productionsViewOf';

/**
 * Liga o caso de uso que carrega as produções ao estado da tela. Pede ao montar, e de novo quando a
 * pessoa pede. Uma busca superada por outra mais nova não muda nada: a mais nova é que fala. Nunca
 * rejeita, porque a falha do caso de uso já vem como dado.
 *
 * @returns as produções como a tela as mostra, e o pedido de buscar de novo
 */
export const useProductions = (): UseProductionsResult => {
  const { loadProductions } = useUseCases();
  const [view, setView] = useState<ProductionsView>(productionsLoadingView);

  const load = useCallback((): void => {
    void loadProductions().then((outcome) =>
      matchKind(outcome, {
        completed: ({ value }) => setView(productionsViewOf(value)),
        superseded: () => undefined,
      }),
    );
  }, [loadProductions]);
  const reload = useCallback((): void => {
    setView(productionsLoadingView);
    load();
  }, [load]);

  useEffect(load, [load]);

  return { view, reload };
};
