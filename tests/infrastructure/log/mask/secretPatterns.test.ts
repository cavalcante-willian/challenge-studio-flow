// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { secretPatterns } from '@/infrastructure/log/mask/secretPatterns';

describe('infrastructure · log · mask · secretPatterns', () => {
  it('tem as três formas conhecidas: Bearer, JWT e credencial na consulta de uma URL', () => {
    expect(secretPatterns).toHaveLength(3);
  });

  it('cada expressão é global, para trocar todas as ocorrências do texto', () => {
    expect(secretPatterns.every(({ pattern }) => pattern.global)).toBe(true);
  });
});
