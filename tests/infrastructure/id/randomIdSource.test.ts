// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { randomIdSource } from '@/infrastructure/id/randomIdSource';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('infrastructure · id · randomIdSource', () => {
  it('devolve um UUID v4', () => {
    expect(randomIdSource.next()).toMatch(UUID_V4);
  });

  it('não repete o identificador', () => {
    expect(randomIdSource.next()).not.toBe(randomIdSource.next());
  });
});
