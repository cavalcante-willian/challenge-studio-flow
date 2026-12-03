import { createContext } from 'react';

import { type UseCases } from '@/application/UseCases';

/**
 * O contexto dos casos de uso. Não tem valor padrão que funcione: sem um `UseCasesProvider`, quem o
 * lê recebe `undefined`, e `useUseCases` falha com uma mensagem clara.
 */
export const UseCasesContext = createContext<UseCases | undefined>(undefined);
