import { describe, expect, it } from 'vitest';

import { DEFAULT_PAGE_SIZE } from '@/domain/page/DEFAULT_PAGE_SIZE';
import { firstPageLoaded } from '@/presentation/board/state/firstPageLoaded';
import { nextPageRequested } from '@/presentation/board/state/nextPageRequested';

import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aTotalCount } from '@tests/support/factories/aTotalCount';

describe('presentation · board · state · nextPageRequested', () => {
  it('o "carregar mais" passa a esperar, e a coluna segue pronta', () => {
    const ready = firstPageLoaded(aBoardViewState(), 2, [], aTotalCount(DEFAULT_PAGE_SIZE + 1));
    const state = nextPageRequested(ready, 2);
    expect(state.loads[2]).toMatchObject({ kind: 'ready', pages: 1, more: { kind: 'loading' } });
  });

  it('numa coluna que ainda não tem a primeira página, não muda nada', () => {
    const state = aBoardViewState();
    expect(nextPageRequested(state, 2).loads[2]).toEqual({ kind: 'idle' });
  });
});
