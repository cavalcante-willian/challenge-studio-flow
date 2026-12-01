import { describe, expect, it } from 'vitest';

import { isInstant } from '@/domain/time/instant/rule/isInstant';

describe('domain · time · instant · rule · isInstant', () => {
  it.each(['2025-06-05T23:23:13.281Z', '2024-02-29T00:00:00.000Z'])('aceita %s', (text) => {
    expect(isInstant(text)).toBe(true);
  });

  it.each([
    ['o formato errado', '2025-06-05'],
    ['o dia que não existe', '2025-02-30T10:00:00.000Z'],
    ['a hora fora da faixa', '2025-06-05T24:00:00.000Z'],
    ['o minuto fora da faixa', '2025-06-05T10:60:00.000Z'],
    ['o segundo fora da faixa', '2025-06-05T10:00:60.000Z'],
  ])('recusa %s', (_reason, text) => {
    expect(isInstant(text)).toBe(false);
  });
});
