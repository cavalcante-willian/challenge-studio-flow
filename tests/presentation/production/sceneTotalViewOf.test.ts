import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { sceneTotalViewOf } from '@/presentation/production/sceneTotalViewOf';

import { aTotalCount } from '@tests/support/factories/aTotalCount';

describe('presentation · production · sceneTotalViewOf', () => {
  it('o total que chegou vira `ready`, com o número', () => {
    expect(sceneTotalViewOf(success(aTotalCount(12)))).toEqual({ kind: 'ready', total: 12 });
  });

  it('o zero também é um total: vira `ready`, e não falha', () => {
    expect(sceneTotalViewOf(success(aTotalCount(0)))).toEqual({ kind: 'ready', total: 0 });
  });

  it('a falha vira `failure`, sem a mensagem do erro', () => {
    expect(sceneTotalViewOf(failure(networkFailureError()))).toEqual({ kind: 'failure' });
  });
});
