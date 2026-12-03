import { describe, expect, it } from 'vitest';

import { matchKind } from '@/domain/match/matchKind';
import { type BoardAction } from '@/presentation/board/state/BoardAction';
import { boardTransitions } from '@/presentation/board/state/boardTransitions';

import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aTotalCount } from '@tests/support/factories/aTotalCount';

const actions: readonly BoardAction[] = [
  { kind: 'firstPageRequested', step: 2 },
  { kind: 'firstPageLoaded', step: 2, scenes: [], total: aTotalCount(0) },
  { kind: 'firstPageFailed', step: 2, message: 'x' },
  { kind: 'nextPageRequested', step: 2 },
  { kind: 'nextPageLoaded', step: 2, scenes: [], total: aTotalCount(0) },
  { kind: 'nextPageFailed', step: 2, message: 'x' },
];

describe('presentation · board · state · boardTransitions', () => {
  it('tem uma entrada por ação, e cada uma devolve um estado', () => {
    const state = aBoardViewState();
    expect(
      actions.map((action) => matchKind(action, boardTransitions(state)).loads[2].kind),
    ).toEqual(['loading', 'ready', 'failure', 'idle', 'idle', 'idle']);
  });
});
