import { describe, expect, it } from 'vitest';

import { unrecordedStamp } from '@/domain/scene/stamp/unrecordedStamp';

describe('domain · scene · stamp · unrecordedStamp', () => {
  it('tem o texto vazio: não inventa uma data de criação', () => {
    expect(unrecordedStamp.asText()).toBe('');
  });
});
