import { describe, expect, it } from 'vitest';

import { counterIdSource } from '@/presentation/board/counterIdSource';

describe('presentation · board · counterIdSource', () => {
  it('dá identificadores em sequência, com o prefixo', () => {
    const ids = counterIdSource('move');
    expect([ids.next(), ids.next(), ids.next()]).toEqual(['move-1', 'move-2', 'move-3']);
  });

  it('nunca repete um identificador', () => {
    const ids = counterIdSource('x');
    const all = Array.from({ length: 50 }, () => ids.next());
    expect(new Set(all).size).toBe(50);
  });

  it('cada fonte tem o seu contador', () => {
    const first = counterIdSource('a');
    const second = counterIdSource('a');
    first.next();
    first.next();
    expect(second.next()).toBe('a-1');
  });
});
