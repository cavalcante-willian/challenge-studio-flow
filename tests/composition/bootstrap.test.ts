// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { bootstrap } from '@/composition/bootstrap';
import { invalidEnvironmentError } from '@/domain/errors/validation/invalidEnvironmentError';

import { globalErrorTargetFake } from '@tests/fakes/globalErrorTargetFake';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('composition · bootstrap', () => {
  it('com um ambiente válido, devolve os casos de uso montados e o registrador', () => {
    const outcome = outcomeOf(
      bootstrap(globalErrorTargetFake(), { MODE: 'test', VITE_API_URL: 'http://api.test' }),
    );
    expect(
      'value' in outcome && [
        typeof outcome.value.useCases.loadProductions,
        typeof outcome.value.useCases.createScene,
        typeof outcome.value.useCases.moveScene,
        typeof outcome.value.useCases.updateScene,
        typeof outcome.value.log.record,
      ],
    ).toEqual(['function', 'function', 'function', 'function', 'function']);
  });

  it('com um ambiente válido, instala a captura global na janela', () => {
    const target = globalErrorTargetFake();
    bootstrap(target, { MODE: 'test', VITE_API_URL: 'http://api.test' });
    expect(target.listened).toEqual(['error', 'unhandledrejection']);
  });

  it('com um ambiente inválido, devolve o erro e não monta nem instala nada', () => {
    const target = globalErrorTargetFake();
    expect(outcomeOf(bootstrap(target, { MODE: 'test' }))).toEqual({
      error: invalidEnvironmentError('VITE_API_URL'),
    });
    expect(target.listened).toEqual([]);
  });

  it('sem fonte, lê o ambiente do Vite', () => {
    expect('value' in outcomeOf(bootstrap(globalErrorTargetFake()))).toBe(true);
  });
});
