// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { buildUseCases } from '@/composition/buildUseCases';
import { columnDropTarget } from '@/domain/board/placement/columnDropTarget';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { instantSourceFake } from '@tests/fakes/instantSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { sceneFetcherFake } from '@tests/fakes/sceneFetcherFake';
import { scenePlacementSaverFake } from '@tests/fakes/scenePlacementSaverFake';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aScene } from '@tests/support/factories/aScene';
import { aScenePageQuery } from '@tests/support/factories/aScenePageQuery';
import { anInstant } from '@tests/support/factories/anInstant';
import { outcomeOf } from '@tests/support/outcomeOf';

const setup = () => {
  const fetcher = sceneFetcherFake();
  const saver = scenePlacementSaverFake();
  const log = logRecorderFake();
  return {
    fetcher,
    saver,
    log,
    useCases: buildUseCases({
      fetcher,
      ids: idSourceFake(),
      instants: instantSourceFake(anInstant('2026-12-01T10:00:00.000Z')),
      log,
      saver,
    }),
  };
};

describe('composition · buildUseCases', () => {
  it('monta o `moveScene` com as portas dos adaptadores', async () => {
    const { saver, log, useCases } = setup();
    const scene = aScene({ step: 2 });
    const result = await useCases.moveScene({ scene, target: columnDropTarget(aColumnOf(3, [])) });
    expect({
      moved: 'value' in outcomeOf(result),
      saved: saver.saved.length,
      events: log.events.map(({ event }) => event),
    }).toEqual({ moved: true, saved: 1, events: ['scene.moved'] });
  });

  it('monta o `loadScenes` com as portas dos adaptadores', async () => {
    const { fetcher, log, useCases } = setup();
    const result = await useCases.loadScenes(aScenePageQuery({ step: 4 }));
    expect({
      loaded: 'value' in outcomeOf(result),
      queries: fetcher.queries.map(({ step }) => step),
      events: log.events.map(({ event }) => event),
    }).toEqual({ loaded: true, queries: [4], events: ['scenes.loaded'] });
  });
});
