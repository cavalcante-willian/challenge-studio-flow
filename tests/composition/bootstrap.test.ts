// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { bootstrap } from '@/composition/bootstrap';
import { invalidEnvironmentError } from '@/domain/errors/validation/invalidEnvironmentError';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('composition · bootstrap', () => {
  it('com um ambiente válido, devolve os casos de uso montados', () => {
    const outcome = outcomeOf(bootstrap({ MODE: 'test', VITE_API_URL: 'http://api.test' }));
    expect(
      'value' in outcome && [
        typeof outcome.value.loadProductions,
        typeof outcome.value.createScene,
        typeof outcome.value.moveScene,
        typeof outcome.value.updateScene,
      ],
    ).toEqual(['function', 'function', 'function', 'function']);
  });

  it('com um ambiente inválido, devolve o erro e não monta nada', () => {
    expect(outcomeOf(bootstrap({ MODE: 'test' }))).toEqual({
      error: invalidEnvironmentError('VITE_API_URL'),
    });
  });

  it('sem fonte, lê o ambiente do Vite', () => {
    expect('value' in outcomeOf(bootstrap())).toBe(true);
  });
});
