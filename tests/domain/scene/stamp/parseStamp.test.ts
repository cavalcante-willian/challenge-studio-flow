import { describe, expect, it } from 'vitest';

import { invalidInstantError } from '@/domain/errors/validation/invalidInstantError';
import { parseStamp } from '@/domain/scene/stamp/parseStamp';
import { unrecordedStamp } from '@/domain/scene/stamp/unrecordedStamp';

import { outcomeOf } from '@tests/support/outcomeOf';

const textOf = (text: string): unknown => {
  const outcome = outcomeOf(parseStamp(text));
  return 'value' in outcome ? { text: outcome.value.asText() } : outcome;
};

describe('domain · scene · stamp · parseStamp', () => {
  it('lê um instante como o carimbo registrado, com o mesmo texto', () => {
    expect(textOf('2026-12-01T10:00:00.000Z')).toEqual({ text: '2026-12-01T10:00:00.000Z' });
  });

  it('lê o texto vazio como a cena nunca carimbada, e é o mesmo valor nulo de sempre', () => {
    expect(outcomeOf(parseStamp(''))).toEqual({ value: unrecordedStamp });
  });

  it.each([
    '2026-12-01',
    '2026-12-01T10:00:00Z',
    '2026-12-01T10:00:00.000+03:00',
    '2026-02-30T10:00:00.000Z',
    'ontem',
    ' ',
    ' 2026-12-01T10:00:00.000Z',
  ])('recusa %j com InvalidInstant: o carimbo é do sistema, e não se normaliza', (text) => {
    expect(textOf(text)).toEqual({ error: invalidInstantError() });
  });
});
