// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { instantOrThrow } from '@/infrastructure/time/instantOrThrow';

describe('infrastructure · time · instantOrThrow', () => {
  it('marca o texto no formato do instante', () => {
    expect(instantOrThrow('2026-11-27T15:25:46.276Z')).toBe('2026-11-27T15:25:46.276Z');
  });

  it('lança quando o texto não é um instante', () => {
    expect(() => instantOrThrow('+275760-09-13T00:00:00.000Z')).toThrow(/fora da faixa/);
  });
});
