import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { sceneBoardFrom } from '@/infrastructure/scene/sceneBoardFrom';

import { aSceneJson } from '@tests/support/factories/aSceneJson';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · sceneBoardFrom', () => {
  it('lê só a identidade, a produção, a etapa e a posição', () => {
    expect(outcomeOf(sceneBoardFrom(aSceneJson()))).toEqual({
      value: { id: '7', productionId: '1', step: 3, position: 2048 },
    });
  });

  it.each([
    { id: '' },
    { productionId: '' },
    { productionId: undefined },
    { productionId: 1 },
    { step: 0 },
    { position: -1 },
    { id: undefined },
  ])('recusa %j com MalformedResponse', (change) => {
    expect(outcomeOf(sceneBoardFrom(aSceneJson(change)))).toEqual({
      error: malformedResponseError(),
    });
  });
});
