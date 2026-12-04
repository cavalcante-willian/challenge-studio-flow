import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { failure } from '@/domain/result/failure';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { useProductions } from '@/presentation/production/useProductions';

import { loadProductionsFake } from '@tests/fakes/loadProductionsFake';
import { flushMicrotasks } from '@tests/support/async/flushMicrotasks';
import { aProduction } from '@tests/support/factories/aProduction';
import { aUseCases } from '@tests/support/factories/aUseCases';

const setup = (loadProductions = loadProductionsFake()) =>
  renderHook(() => useProductions(), {
    wrapper: ({ children }) => (
      <UseCasesProvider useCases={aUseCases({ loadProductions })}>{children}</UseCasesProvider>
    ),
  });

describe('presentation · production · useProductions', () => {
  it('começa carregando e, quando as produções chegam, as entrega', async () => {
    const { result } = setup();
    expect(result.current.view).toEqual({ kind: 'loading' });
    await waitFor(() =>
      expect(result.current.view).toEqual({ kind: 'ready', productions: [aProduction()] }),
    );
  });

  it('a falha vira `failure`, com a mensagem do erro', async () => {
    const error = networkFailureError();
    const { result } = setup(
      loadProductionsFake(() => ({ kind: 'completed', value: failure(error) })),
    );
    await waitFor(() =>
      expect(result.current.view).toEqual({ kind: 'failure', message: error.message }),
    );
  });

  it('uma busca superada não muda o que a tela mostra', async () => {
    const load = loadProductionsFake(() => ({ kind: 'superseded' }));
    const { result } = setup(load);
    await waitFor(() => expect(load.calls()).toBe(1));
    await act(flushMicrotasks);
    expect(result.current.view).toEqual({ kind: 'loading' });
  });

  it('`reload` volta a carregar e busca de novo', async () => {
    const load = loadProductionsFake();
    const { result } = setup(load);
    await waitFor(() => expect(result.current.view.kind).toBe('ready'));
    act(() => result.current.reload());
    expect(result.current.view).toEqual({ kind: 'loading' });
    await waitFor(() => expect(result.current.view.kind).toBe('ready'));
    expect(load.calls()).toBe(2);
  });
});
