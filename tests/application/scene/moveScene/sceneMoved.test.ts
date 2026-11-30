import { describe, expect, it } from 'vitest';

import { sceneMoved } from '@/application/scene/moveScene/sceneMoved';
import { newActionId } from '@/domain/action/newActionId';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

const original = aScene({ id: aSceneId('7'), step: 2, position: aPosition(1024) });
const confirmed = { ...original, step: 3 as const, position: aPosition(2048) };

describe('application · scene · moveScene · sceneMoved', () => {
  it('registra o evento scene.moved em info, com o gesto, a cena e as duas etapas', () => {
    const log = logRecorderFake();
    sceneMoved(log, newActionId(idSourceFake('gesto')), original, confirmed);
    expect(log.events).toEqual([
      {
        level: 'info',
        event: 'scene.moved',
        fields: { actionId: 'gesto-1', sceneId: '7', from: 2, to: 3 },
      },
    ]);
  });

  it('registra a etapa de origem e a de destino, mesmo quando a cena só muda de posição', () => {
    const log = logRecorderFake();
    const reordered = { ...original, position: aPosition(3072) };
    sceneMoved(log, newActionId(idSourceFake()), original, reordered);
    expect(log.events[0]?.fields).toMatchObject({ from: 2, to: 2 });
  });

  it('não leva a posição nem a cena inteira', () => {
    const log = logRecorderFake();
    sceneMoved(log, newActionId(idSourceFake()), original, confirmed);
    expect(log.events.flatMap(({ fields }) => Object.keys(fields)).sort()).toEqual([
      'actionId',
      'from',
      'sceneId',
      'to',
    ]);
  });
});
