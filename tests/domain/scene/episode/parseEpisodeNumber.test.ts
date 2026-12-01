import { describe, expect, it } from 'vitest';

import { invalidEpisodeNumberError } from '@/domain/errors/validation/invalidEpisodeNumberError';
import { parseEpisodeNumber } from '@/domain/scene/episode/parseEpisodeNumber';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · scene · episode · parseEpisodeNumber', () => {
  it.each([
    ['1', 1],
    ['10', 10],
    [' 7 ', 7],
  ])('lê o texto %j como o número %d', (text, number) => {
    expect(outcomeOf(parseEpisodeNumber(text))).toEqual({ value: number });
  });

  it.each(['', '0', '-1', '1.5', 'um', '01', '9999999999'])(
    'recusa %j com InvalidEpisodeNumber',
    (text) => {
      expect(outcomeOf(parseEpisodeNumber(text))).toEqual({ error: invalidEpisodeNumberError() });
    },
  );
});
