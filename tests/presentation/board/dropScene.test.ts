import { describe, expect, it } from 'vitest';

import { counterIdSource } from '@/presentation/board/counterIdSource';
import { dropScene } from '@/presentation/board/dropScene';
import { type BoardAction } from '@/presentation/board/state/BoardAction';

import { moveSceneFake } from '@tests/fakes/moveSceneFake';
import { aBoard } from '@tests/support/factories/aBoard';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aSteps } from '@tests/support/factories/aSteps';

const board = aBoard([aColumnOf(1, [['a', 1024]]), aColumnOf(2, [['b', 1024]])]);

const drop = async (activeId: string, overId: string) => {
  const moveScene = moveSceneFake();
  const dispatched: BoardAction[] = [];
  await dropScene(
    {
      moveScene,
      steps: aSteps(),
      ids: counterIdSource('m'),
      dispatch: (a) => dispatched.push(a),
      reload: () => undefined,
    },
    board,
    activeId,
    overId,
  );
  return { moveScene, dispatched };
};

describe('presentation · board · dropScene', () => {
  it('soltar sobre a etapa seguinte faz o movimento: mostra, grava e confirma', async () => {
    const { moveScene, dispatched } = await drop('a', 'column-2');
    expect(dispatched.map(({ kind }) => kind)).toEqual(['moveRequested', 'moveSucceeded']);
    expect(moveScene.commands).toHaveLength(1);
  });

  it('soltar sobre uma cena da mesma coluna é reordenar, e também grava', async () => {
    const { moveScene } = await drop('a', 'column-1');
    expect(moveScene.commands).toHaveLength(1);
  });

  it.each([
    ['uma etapa que pula', 'a', 'column-3'],
    ['voltar uma etapa', 'b', 'column-1'],
    ['a cena sobre ela mesma', 'a', 'a'],
    ['uma cena que não existe', 'z', 'column-2'],
    ['um alvo que não existe', 'a', 'z'],
  ])(
    '%s: a cena volta ao lugar, sem alarme e sem pedido ao servidor',
    async (_what, active, over) => {
      const { moveScene, dispatched } = await drop(active, over);
      expect([dispatched, moveScene.commands]).toEqual([[], []]);
    },
  );
});
