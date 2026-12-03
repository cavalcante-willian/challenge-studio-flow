import { type ReactElement } from 'react';

import { UseCasesContext } from '@/presentation/context/UseCasesContext';
import { type UseCasesProviderProps } from '@/presentation/context/UseCasesProviderProps';

/**
 * Entrega à árvore os casos de uso que a composição montou. É o único dado que o contexto leva: o
 * valor não muda enquanto a aplicação roda, e por isso não faz ninguém renderizar de novo.
 *
 * @param props - os casos de uso e a árvore
 * @returns a árvore, dentro do contexto
 */
export const UseCasesProvider = ({ useCases, children }: UseCasesProviderProps): ReactElement => (
  <UseCasesContext value={useCases}>{children}</UseCasesContext>
);
