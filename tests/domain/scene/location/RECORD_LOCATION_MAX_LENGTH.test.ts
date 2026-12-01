import { describe, expect, it } from 'vitest';

import { RECORD_LOCATION_MAX_LENGTH } from '@/domain/scene/location/RECORD_LOCATION_MAX_LENGTH';

describe('domain · scene · location · RECORD_LOCATION_MAX_LENGTH', () => {
  it('é de 80 caracteres', () => {
    expect(RECORD_LOCATION_MAX_LENGTH).toBe(80);
  });
});
