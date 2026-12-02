import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { sceneDetailsFrom } from '@/infrastructure/scene/sceneDetailsFrom';

import { aSceneJson } from '@tests/support/factories/aSceneJson';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · sceneDetailsFrom', () => {
  it('lê o título, a descrição, o episódio e o local, e nada do quadro nem dos carimbos', () => {
    expect(outcomeOf(sceneDetailsFrom(aSceneJson()))).toEqual({
      value: {
        title: 'A Chegada',
        description: 'João chega à cidade',
        episode: 1,
        recordLocation: 'Estúdio Central',
      },
    });
  });

  it.each([{ title: '' }, { episode: 1 }, { description: 5 }, { recordLocation: 5 }])(
    'recusa %j com MalformedResponse',
    (change) => {
      expect(outcomeOf(sceneDetailsFrom(aSceneJson(change)))).toEqual({
        error: malformedResponseError(),
      });
    },
  );
});
