import { describe, expect, it } from 'vitest';

import { hasNoControlExceptNewline } from '@/domain/text/rule/hasNoControlExceptNewline';

describe('domain · text · rule · hasNoControlExceptNewline', () => {
  it.each(['', 'uma linha', 'duas\nlinhas', '\n\n'])('aceita %j', (text) => {
    expect(hasNoControlExceptNewline(text)).toBe(true);
  });

  it.each(['a\tb', 'a\rb', 'a\u0000b', 'duas\nlinhas\tcom tab'])('recusa %j', (text) => {
    expect(hasNoControlExceptNewline(text)).toBe(false);
  });
});
