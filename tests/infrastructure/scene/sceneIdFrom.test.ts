import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { sceneIdFrom } from '@/infrastructure/scene/sceneIdFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · sceneIdFrom', () => {
  it.each(['1', 'M2Rtau7'])('lê o texto %s como o id', (text) => {
    expect(outcomeOf(sceneIdFrom(text))).toEqual({ value: text });
  });

  it.each([7, null, undefined, {}, '', '   '])(
    'devolve MalformedResponse para %j, que não é um id',
    (value) => {
      expect(outcomeOf(sceneIdFrom(value))).toEqual({ error: malformedResponseError() });
    },
  );
});
