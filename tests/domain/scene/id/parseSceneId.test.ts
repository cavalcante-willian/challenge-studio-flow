import { describe, expect, it } from 'vitest';

import { invalidSceneIdError } from '@/domain/errors/validation/invalidSceneIdError';
import { parseSceneId } from '@/domain/scene/id/parseSceneId';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · scene · id · parseSceneId', () => {
  it.each(['1', 'M2Rtau7', '20355dae-487d-419f-83c0-246845d83d84'])(
    'lê %s como o próprio id',
    (text) => {
      expect(outcomeOf(parseSceneId(text))).toEqual({ value: text });
    },
  );

  it.each(['', '   '])('recusa %j com InvalidSceneId', (text) => {
    expect(outcomeOf(parseSceneId(text))).toEqual({ error: invalidSceneIdError() });
  });
});
