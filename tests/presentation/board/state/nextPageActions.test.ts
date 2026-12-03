import { describe, expect, it } from 'vitest';

import { nextPageActions } from '@/presentation/board/state/nextPageActions';

import { aTotalCount } from '@tests/support/factories/aTotalCount';

describe('presentation · board · state · nextPageActions', () => {
  it('monta as três ações da página seguinte, com a etapa', () => {
    expect([
      nextPageActions.requested(4),
      nextPageActions.loaded(4, [], aTotalCount(7)),
      nextPageActions.failed(4, 'x'),
    ]).toEqual([
      { kind: 'nextPageRequested', step: 4 },
      { kind: 'nextPageLoaded', step: 4, scenes: [], total: 7 },
      { kind: 'nextPageFailed', step: 4, message: 'x' },
    ]);
  });
});
