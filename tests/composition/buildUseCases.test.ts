// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { buildUseCases } from '@/composition/buildUseCases';
import { columnDropTarget } from '@/domain/board/placement/columnDropTarget';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { scenePlacementSaverFake } from '@tests/fakes/scenePlacementSaverFake';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aScene } from '@tests/support/factories/aScene';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('composition · buildUseCases', () => {
  it('monta o `moveScene` com as portas dos adaptadores', async () => {
    const saver = scenePlacementSaverFake();
    const log = logRecorderFake();
    const { moveScene } = buildUseCases({ ids: idSourceFake(), log, saver });
    const scene = aScene({ step: 2 });
    const result = await moveScene({ scene, target: columnDropTarget(aColumnOf(3, [])) });
    expect({
      moved: outcomeOf(result).constructor === Object && 'value' in outcomeOf(result),
      saved: saver.saved.length,
      events: log.events.map(({ event }) => event),
    }).toEqual({ moved: true, saved: 1, events: ['scene.moved'] });
  });
});
