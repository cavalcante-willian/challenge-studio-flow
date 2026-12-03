import { describe, expect, it } from 'vitest';

import { DEFAULT_PAGE_SIZE } from '@/domain/page/DEFAULT_PAGE_SIZE';
import { firstPageLoaded } from '@/presentation/board/state/firstPageLoaded';
import { nextPageLoaded } from '@/presentation/board/state/nextPageLoaded';

import { boardIds } from '@tests/support/boardIds';
import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aTotalCount } from '@tests/support/factories/aTotalCount';

const sceneIn = (id: string, position: number) =>
  aScene({ id: aSceneId(id), step: 2, position: aPosition(position) });

const withFirstPage = () =>
  firstPageLoaded(aBoardViewState(), 2, [sceneIn('a', 1024)], aTotalCount(DEFAULT_PAGE_SIZE + 2));

describe('presentation · board · state · nextPageLoaded', () => {
  it('as cenas da página se juntam às que a coluna já tinha, na ordem dela', () => {
    const state = nextPageLoaded(
      withFirstPage(),
      2,
      [sceneIn('b', 2048)],
      aTotalCount(DEFAULT_PAGE_SIZE + 2),
    );
    expect(boardIds(state.board.confirmed)[2]).toEqual(['a', 'b']);
  });

  it('uma cena repetida não aparece duas vezes', () => {
    const state = nextPageLoaded(
      withFirstPage(),
      2,
      [sceneIn('a', 1024)],
      aTotalCount(DEFAULT_PAGE_SIZE + 2),
    );
    expect(boardIds(state.board.confirmed)[2]).toEqual(['a']);
  });

  it('a coluna passa a ter uma página a mais, e o total é o que o servidor disse agora', () => {
    const state = nextPageLoaded(withFirstPage(), 2, [], aTotalCount(DEFAULT_PAGE_SIZE + 3));
    expect(state.loads[2]).toMatchObject({ kind: 'ready', pages: 2, total: DEFAULT_PAGE_SIZE + 3 });
  });

  it('com o total coberto, não oferece mais nada', () => {
    const state = nextPageLoaded(withFirstPage(), 2, [], aTotalCount(DEFAULT_PAGE_SIZE + 2));
    expect(state.loads[2]).toMatchObject({ more: { kind: 'none' } });
  });

  it('ainda faltando itens, oferece a página seguinte', () => {
    const state = nextPageLoaded(withFirstPage(), 2, [], aTotalCount(DEFAULT_PAGE_SIZE * 2 + 1));
    expect(state.loads[2]).toMatchObject({ more: { kind: 'available', page: 3 } });
  });
});
