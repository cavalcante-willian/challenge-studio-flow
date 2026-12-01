// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { readEnvironment } from '@/composition/environment/readEnvironment';
import { invalidEnvironmentError } from '@/domain/errors/validation/invalidEnvironmentError';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('composition · environment · readEnvironment', () => {
  it('lê o modo e a URL da API da fonte', () => {
    const source = { MODE: 'production', VITE_API_URL: 'https://api.exemplo.com/v1', DEV: false };
    expect(outcomeOf(readEnvironment(source))).toEqual({
      value: { name: 'production', apiUrl: 'https://api.exemplo.com/v1' },
    });
  });

  it('recusa a URL ausente: a aplicação não sobe chamando `undefined`', () => {
    expect(outcomeOf(readEnvironment({ MODE: 'development' }))).toEqual({
      error: invalidEnvironmentError('VITE_API_URL'),
    });
  });

  it('recusa um modo desconhecido', () => {
    expect(
      outcomeOf(readEnvironment({ MODE: 'staging', VITE_API_URL: 'http://localhost:3001' })),
    ).toEqual({ error: invalidEnvironmentError('MODE') });
  });

  it('sem fonte, lê o `import.meta.env` do Vite (aqui, o modo e a URL do teste)', () => {
    expect(outcomeOf(readEnvironment())).toEqual({
      value: { name: 'test', apiUrl: 'http://api.test' },
    });
  });
});
