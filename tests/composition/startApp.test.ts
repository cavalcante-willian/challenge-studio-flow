// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { startApp } from '@/composition/startApp';

import { globalErrorTargetFake } from '@tests/fakes/globalErrorTargetFake';

const environment = { name: 'test', apiUrl: 'http://api.test' } as const;

describe('composition · startApp', () => {
  it('instala a captura global, uma vez por canal, na janela que recebe', () => {
    const target = globalErrorTargetFake();
    startApp(environment, target);
    expect(target.listened).toEqual(['error', 'unhandledrejection']);
  });

  it('entrega os casos de uso montados e o registrador de log', () => {
    const { useCases, log } = startApp(environment, globalErrorTargetFake());
    expect(Object.keys(useCases).sort()).toEqual([
      'createScene',
      'loadProductions',
      'loadSceneTotal',
      'loadScenes',
      'moveScene',
      'updateScene',
    ]);
    expect(typeof log.record).toBe('function');
  });
});
