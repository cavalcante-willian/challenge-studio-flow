import { describe, expect, it } from 'vitest';

import { isRecordLocation } from '@/domain/scene/location/rule/isRecordLocation';

describe('domain · scene · location · rule · isRecordLocation', () => {
  it.each(['', 'Estúdio Central', 'a'.repeat(80)])('aceita %j', (text) => {
    expect(isRecordLocation(text)).toBe(true);
  });

  it.each([
    ['longo demais', 'a'.repeat(81)],
    ['com tabulação', 'a\tb'],
    ['com quebra de linha', 'a\nb'],
  ])('recusa o local %s', (_what, text) => {
    expect(isRecordLocation(text)).toBe(false);
  });
});
