// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { sensitiveFieldNames } from '@/infrastructure/log/mask/sensitiveFieldNames';

describe('infrastructure · log · mask · sensitiveFieldNames', () => {
  it('é a lista fechada de nomes de campo cujo valor nunca vai ao log', () => {
    expect([...sensitiveFieldNames].sort()).toEqual([
      'apikey',
      'authorization',
      'cookie',
      'email',
      'password',
      'secret',
      'senha',
      'token',
    ]);
  });

  it('guarda cada nome em minúsculas e sem - nem _, como isSensitiveName o normaliza', () => {
    expect([...sensitiveFieldNames].every((name) => /^[a-z]+$/.test(name))).toBe(true);
  });
});
