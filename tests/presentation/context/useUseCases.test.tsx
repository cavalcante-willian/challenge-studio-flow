import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { useUseCases } from '@/presentation/context/useUseCases';

import { aUseCases } from '@tests/support/factories/aUseCases';

describe('presentation · context · useUseCases', () => {
  it('devolve os casos de uso do provedor mais próximo', () => {
    const useCases = aUseCases();
    const { result } = renderHook(() => useUseCases(), {
      wrapper: ({ children }) => (
        <UseCasesProvider useCases={useCases}>{children}</UseCasesProvider>
      ),
    });
    expect(result.current).toBe(useCases);
  });

  it('o provedor de dentro vale mais que o de fora', () => {
    const outer = aUseCases();
    const inner = aUseCases();
    const { result } = renderHook(() => useUseCases(), {
      wrapper: ({ children }) => (
        <UseCasesProvider useCases={outer}>
          <UseCasesProvider useCases={inner}>{children}</UseCasesProvider>
        </UseCasesProvider>
      ),
    });
    expect(result.current).toBe(inner);
  });

  it('sem um provedor, falha com a mensagem que diz o que falta', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => renderHook(() => useUseCases())).toThrow(
      'useUseCases precisa de um UseCasesProvider acima na árvore.',
    );
  });
});
