import { type ReactNode } from 'react';

import { type UseCases } from '@/application/UseCases';

/** As props de um `UseCasesProvider`. */
export interface UseCasesProviderProps {
  /** Os casos de uso já montados pela composição. O provedor os recebe, e nunca os constrói. */
  readonly useCases: UseCases;
  /** A árvore que pode pedir os casos de uso. */
  readonly children: ReactNode;
}
