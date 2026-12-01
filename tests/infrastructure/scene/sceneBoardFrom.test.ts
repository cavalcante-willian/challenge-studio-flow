import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { sceneBoardFrom } from '@/infrastructure/scene/sceneBoardFrom';

import { aSceneJson } from '@tests/support/factories/aSceneJson';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · sceneBoardFrom', () => {
  it('lê só a identidade, a etapa e a posição', () => {
    expect(outcomeOf(sceneBoardFrom(aSceneJson()))).toEqual({
      value: { id: '7', step: 3, position: 2048 },
    });
  });

  it.each([{ id: '' }, { step: 6 }, { position: -1 }, { id: undefined }])(
    'recusa %j com MalformedResponse',
    (change) => {
      expect(outcomeOf(sceneBoardFrom(aSceneJson(change)))).toEqual({
        error: malformedResponseError(),
      });
    },
  );
});
