// @vitest-environment node
import { webcrypto } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { randomIdSource } from '@/infrastructure/id/randomIdSource';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

afterEach(() => vi.unstubAllGlobals());

describe('infrastructure · id · randomIdSource', () => {
  it('devolve um UUID v4', () => {
    expect(randomIdSource.next()).toMatch(UUID_V4);
  });

  it('não repete o identificador', () => {
    expect(randomIdSource.next()).not.toBe(randomIdSource.next());
  });

  it('é sempre um UUID v4, com a versão 4 e a variante 8, 9, a ou b', () => {
    const ids = Array.from({ length: 200 }, () => randomIdSource.next());
    expect(ids.filter((id) => !UUID_V4.test(id))).toEqual([]);
  });

  it('funciona sem `crypto.randomUUID`, que só existe em contexto seguro', () => {
    vi.stubGlobal('crypto', { getRandomValues: webcrypto.getRandomValues.bind(webcrypto) });
    expect(randomIdSource.next()).toMatch(UUID_V4);
  });

  it('usa os bytes aleatórios que recebe: bytes iguais dão o mesmo identificador', () => {
    vi.stubGlobal('crypto', { getRandomValues: (bytes: Uint8Array) => bytes.fill(255) });
    expect(randomIdSource.next()).toBe('ffffffff-ffff-4fff-bfff-ffffffffffff');
  });
});
