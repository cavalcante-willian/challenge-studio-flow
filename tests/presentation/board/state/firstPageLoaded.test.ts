import { describe, expect, it } from 'vitest';

import { DEFAULT_PAGE_SIZE } from '@/domain/page/DEFAULT_PAGE_SIZE';
import { columnLoadOf } from '@/presentation/board/state/columnLoadOf';
import { firstPageLoaded } from '@/presentation/board/state/firstPageLoaded';

import { boardIds } from '@tests/support/boardIds';
import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aTotalCount } from '@tests/support/factories/aTotalCount';

const sceneIn = (id: string) => aScene({ id: aSceneId(id), step: 2 });

describe('presentation · board · state · firstPageLoaded', () => {
  it('as cenas passam a ser o confirmado da etapa', () => {
    const state = firstPageLoaded(
      aBoardViewState(),
      2,
      [sceneIn('a'), sceneIn('b')],
      aTotalCount(2),
    );
    expect(boardIds(state.board.confirmed)[2]).toEqual(['a', 'b']);
  });

  it('uma recarga troca as cenas da coluna, e não as junta às que havia', () => {
    const first = firstPageLoaded(aBoardViewState(), 2, [sceneIn('a')], aTotalCount(1));
    const second = firstPageLoaded(first, 2, [sceneIn('b')], aTotalCount(1));
    expect(boardIds(second.board.confirmed)[2]).toEqual(['b']);
  });

  it('a coluna fica pronta, com uma página e o total do servidor', () => {
    const state = firstPageLoaded(aBoardViewState(), 2, [sceneIn('a')], aTotalCount(1));
    expect(state.loads[2]).toEqual({ kind: 'ready', pages: 1, total: 1, more: { kind: 'none' } });
  });

  it('com mais itens que a página, oferece a seguinte', () => {
    const state = firstPageLoaded(
      aBoardViewState(),
      2,
      [sceneIn('a')],
      aTotalCount(DEFAULT_PAGE_SIZE + 5),
    );
    expect(state.loads[2]).toMatchObject({ more: { kind: 'available', page: 2 } });
  });

  it('uma coluna sem cenas é uma coluna pronta e vazia, e não uma falha', () => {
    const state = firstPageLoaded(aBoardViewState(), 4, [], aTotalCount(0));
    expect([columnLoadOf(state.loads, 4).kind, boardIds(state.board.confirmed)[4]]).toEqual([
      'ready',
      [],
    ]);
  });

  it('as outras colunas não mudam', () => {
    const state = firstPageLoaded(aBoardViewState(), 2, [sceneIn('a')], aTotalCount(1));
    expect([columnLoadOf(state.loads, 1).kind, columnLoadOf(state.loads, 3).kind]).toEqual([
      'idle',
      'idle',
    ]);
  });
});
