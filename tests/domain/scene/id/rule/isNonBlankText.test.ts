import { describe, expect, it } from 'vitest';

import { isNonBlankText } from '@/domain/scene/id/rule/isNonBlankText';

describe('domain · scene · id · rule · isNonBlankText', () => {
  it.each(['1', 'M2Rtau7', ' a ', '0'])('aceita %j', (text) => {
    expect(isNonBlankText(text)).toBe(true);
  });

  it.each(['', ' ', '   ', '\t', '\n'])('recusa %j, vazio ou só de espaços', (text) => {
    expect(isNonBlankText(text)).toBe(false);
  });
});
