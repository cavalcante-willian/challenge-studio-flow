import { describe, expect, it } from 'vitest';

import { isAtMostLength } from '@/domain/text/rule/isAtMostLength';

describe('domain · text · rule · isAtMostLength', () => {
  const atMost3 = isAtMostLength(3);

  it.each(['', 'ab', 'abc'])('aceita %j, que cabe em três caracteres', (text) => {
    expect(atMost3(text)).toBe(true);
  });

  it('recusa o texto de quatro caracteres', () => {
    expect(atMost3('abcd')).toBe(false);
  });

  it('conta caracteres, e não unidades de UTF-16: um emoji vale um', () => {
    expect([atMost3('🎬🎬🎬'), atMost3('🎬🎬🎬🎬')]).toEqual([true, false]);
  });
});
