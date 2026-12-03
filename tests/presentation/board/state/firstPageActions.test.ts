import { describe, expect, it } from 'vitest';

import { firstPageActions } from '@/presentation/board/state/firstPageActions';

import { aTotalCount } from '@tests/support/factories/aTotalCount';

describe('presentation · board · state · firstPageActions', () => {
  it('monta as três ações da primeira página, com a etapa', () => {
    expect([
      firstPageActions.requested(2),
      firstPageActions.loaded(2, [], aTotalCount(0)),
      firstPageActions.failed(2, 'x'),
    ]).toEqual([
      { kind: 'firstPageRequested', step: 2 },
      { kind: 'firstPageLoaded', step: 2, scenes: [], total: 0 },
      { kind: 'firstPageFailed', step: 2, message: 'x' },
    ]);
  });
});
