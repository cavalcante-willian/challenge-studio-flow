import { describe, expect, it } from 'vitest';

import { columnOf } from '@/domain/board/columnOf';
import { makeBrand } from '@/domain/value/makeBrand';
import { sceneSaved } from '@/presentation/board/state/sceneSaved';

import { boardIds } from '@tests/support/boardIds';
import { aBoard } from '@tests/support/factories/aBoard';
import { aBoardViewState } from '@tests/support/factories/aBoardViewState';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aPendingMove } from '@tests/support/factories/aPendingMove';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

const base = () =>
  aBoardViewState({
    board: { confirmed: aBoard([aColumnOf(1, [['a', 1024]])]), pending: [] },
    notice: ['Falhou antes.'],
  });

describe('presentation · board · state · sceneSaved', () => {
  it('uma cena nova entra na coluna da etapa dela, na ordem', () => {
    const state = sceneSaved(base(), aScene({ id: aSceneId('b'), step: 1 }));
    expect(boardIds(state.board.confirmed)[1]).toEqual(['a', 'b']);
  });

  it('uma cena editada troca a que havia, e não aparece duas vezes', () => {
    const edited = aScene({
      id: aSceneId('a'),
      step: 1,
      title: makeBrand<string, 'SceneTitle'>('Partida'),
    });
    const state = sceneSaved(base(), edited);
    expect(columnOf(state.board.confirmed, 1).scenes).toEqual([edited]);
  });

  it('uma cena que o servidor moveu passa para a coluna nova', () => {
    const state = sceneSaved(base(), aScene({ id: aSceneId('a'), step: 2 }));
    expect(boardIds(state.board.confirmed)).toEqual({ 1: [], 2: ['a'], 3: [], 4: [], 5: [] });
  });

  it('os movimentos pendentes e o aviso não mudam: criar e editar não passam por eles', () => {
    const move = aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 });
    const withPending = { ...base(), board: { ...base().board, pending: [move] } };
    const state = sceneSaved(withPending, aScene({ id: aSceneId('b'), step: 1 }));
    expect([state.board.pending, state.notice]).toEqual([[move], ['Falhou antes.']]);
  });

  it('o carregamento das colunas não muda', () => {
    const state = sceneSaved(base(), aScene({ id: aSceneId('b'), step: 1 }));
    expect(state.loads).toEqual(base().loads);
  });
});
