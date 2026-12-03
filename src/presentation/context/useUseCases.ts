import { useContext } from 'react';

import { type UseCases } from '@/application/UseCases';
import { UseCasesContext } from '@/presentation/context/UseCasesContext';
import { failWithoutUseCases } from '@/presentation/context/failWithoutUseCases';

/**
 * Os casos de uso, para um hook de tela ligá-los ao estado. Um componente não chama este hook: ele
 * recebe os dados e os eventos já prontos.
 *
 * @returns os casos de uso do provedor mais próximo
 * @throws quando não há um `UseCasesProvider` acima na árvore
 */
export const useUseCases = (): UseCases => useContext(UseCasesContext) ?? failWithoutUseCases();
