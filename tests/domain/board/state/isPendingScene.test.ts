import { describe, expect, it } from 'vitest';

import { isPendingScene } from '@/domain/board/state/isPendingScene';

import { aBoard } from '@tests/support/factories/aBoard';
import { aPendingMove } from '@tests/support/factories/aPendingMove';
import { aSceneId } from '@tests/support/factories/aSceneId';

const state = {
  confirmed: aBoard(),
  pending: [aPendingMove({ id: 'm1', sceneId: 'a', step: 2, position: 1024 })],
};

describe('domain · board · state · isPendingScene', () => {
  it('é verdade para a cena que tem um movimento pendente', () => {
    expect(isPendingScene(state, aSceneId('a'))).toBe(true);
  });

  it('é falso para uma cena sem movimento pendente, e para o estado sem nenhum', () => {
    expect(isPendingScene(state, aSceneId('b'))).toBe(false);
    expect(isPendingScene({ ...state, pending: [] }, aSceneId('a'))).toBe(false);
  });
});
