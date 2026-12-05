import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { useSceneTotal } from '@/presentation/production/useSceneTotal';

import { loadSceneTotalFake } from '@tests/fakes/loadSceneTotalFake';
import { flushMicrotasks } from '@tests/support/async/flushMicrotasks';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aTotalCount } from '@tests/support/factories/aTotalCount';
import { aUseCases } from '@tests/support/factories/aUseCases';

const setup = (loadSceneTotal: ReturnType<typeof loadSceneTotalFake>, id = aProductionId('1')) =>
  renderHook((productionId) => useSceneTotal(productionId), {
    initialProps: id,
    wrapper: ({ children }) => (
      <UseCasesProvider useCases={aUseCases({ loadSceneTotal })}>{children}</UseCasesProvider>
    ),
  });

describe('presentation · production · useSceneTotal', () => {
  it('começa contando e, quando o total chega, o entrega', async () => {
    const { result } = setup(
      loadSceneTotalFake(() => ({ kind: 'completed', value: success(aTotalCount(7)) })),
    );
    expect(result.current).toEqual({ kind: 'loading' });
    await waitFor(() => expect(result.current).toEqual({ kind: 'ready', total: 7 }));
  });

  it('pede o total da produção que recebeu', async () => {
    const load = loadSceneTotalFake();
    setup(load, aProductionId('4'));
    await waitFor(() => expect(load.requested).toContain('4'));
  });

  it('a falha vira `failure`', async () => {
    const { result } = setup(
      loadSceneTotalFake(() => ({ kind: 'completed', value: failure(networkFailureError()) })),
    );
    await waitFor(() => expect(result.current).toEqual({ kind: 'failure' }));
  });

  it('uma contagem superada não muda o que o cartão mostra', async () => {
    const load = loadSceneTotalFake(() => ({ kind: 'superseded' }));
    const { result } = setup(load);
    await waitFor(() => expect(load.requested).not.toHaveLength(0));
    await act(flushMicrotasks);
    expect(result.current).toEqual({ kind: 'loading' });
  });

  it('se a produção muda, conta de novo', async () => {
    const load = loadSceneTotalFake();
    const { rerender } = setup(load, aProductionId('1'));
    await waitFor(() => expect(load.requested).toContain('1'));
    rerender(aProductionId('2'));
    await waitFor(() => expect(load.requested).toContain('2'));
  });
});
