// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { knownSecretPatterns } from '@/infrastructure/log/mask/knownSecretPatterns';

describe('infrastructure · log · mask · knownSecretPatterns', () => {
  it('tem as três formas conhecidas: Bearer, JWT e credencial na consulta de uma URL', () => {
    expect(knownSecretPatterns).toHaveLength(3);
  });

  it('cada expressão é global, para trocar todas as ocorrências do texto', () => {
    expect(knownSecretPatterns.every(({ pattern }) => pattern.global)).toBe(true);
  });
});
