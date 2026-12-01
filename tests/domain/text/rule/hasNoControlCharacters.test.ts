import { describe, expect, it } from 'vitest';

import { hasNoControlCharacters } from '@/domain/text/rule/hasNoControlCharacters';

describe('domain · text · rule · hasNoControlCharacters', () => {
  it.each(['', 'A Chegada', 'Estúdio Central', 'ação 🎬'])('aceita %j', (text) => {
    expect(hasNoControlCharacters(text)).toBe(true);
  });

  it.each(['a\tb', 'a\nb', 'a\rb', 'a\u0000b', 'a\u007fb'])('recusa %j', (text) => {
    expect(hasNoControlCharacters(text)).toBe(false);
  });
});
