import { describe, expect, it } from 'vitest';

import { DESCRIPTION_MAX_LENGTH } from '@/domain/scene/description/DESCRIPTION_MAX_LENGTH';

describe('domain · scene · description · DESCRIPTION_MAX_LENGTH', () => {
  it('é de 500 caracteres', () => {
    expect(DESCRIPTION_MAX_LENGTH).toBe(500);
  });
});
