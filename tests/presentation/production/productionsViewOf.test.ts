import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { productionsViewOf } from '@/presentation/production/productionsViewOf';

import { aProduction } from '@tests/support/factories/aProduction';

describe('presentation · production · productionsViewOf', () => {
  it('as produções que chegaram viram `ready`, com a lista', () => {
    const productions = [aProduction()];
    expect(productionsViewOf(success(productions))).toEqual({ kind: 'ready', productions });
  });

  it('a falha vira `failure`, com a mensagem do erro e nada mais dele', () => {
    const error = networkFailureError();
    expect(productionsViewOf(failure(error))).toEqual({ kind: 'failure', message: error.message });
  });
});
