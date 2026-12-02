import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { unrecordedStamp } from '@/domain/scene/stamp/unrecordedStamp';
import { stampFrom } from '@/infrastructure/scene/stampFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · stampFrom', () => {
  it('lê um instante como o carimbo registrado', () => {
    const outcome = outcomeOf(stampFrom('2026-12-01T10:00:00.000Z'));
    expect('value' in outcome && outcome.value.asText()).toBe('2026-12-01T10:00:00.000Z');
  });

  it.each([undefined, null, ''])('lê %j como a cena nunca carimbada', (value) => {
    expect(outcomeOf(stampFrom(value))).toEqual({ value: unrecordedStamp });
  });

  it.each([1764583200000, true, '2026-12-01', 'ontem', '2026-12-01T10:00:00Z'])(
    'recusa %j com MalformedResponse',
    (value) => {
      expect(outcomeOf(stampFrom(value))).toEqual({ error: malformedResponseError() });
    },
  );
});
