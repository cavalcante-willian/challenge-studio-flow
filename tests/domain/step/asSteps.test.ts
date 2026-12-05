import { describe, expect, it } from 'vitest';

import { asSteps } from '@/domain/step/asSteps';

import { aSteps } from '@tests/support/factories/aSteps';

describe('domain · step · asSteps', () => {
  it('uma lista com etapas é um só `Steps`, com as mesmas etapas, na mesma ordem', () => {
    expect(asSteps(aSteps())).toEqual([aSteps()]);
  });

  it('uma lista de uma etapa só também serve', () => {
    const one = aSteps().slice(0, 1);
    expect(asSteps(one)).toEqual([one]);
  });

  it('a lista vazia não é um `Steps`: não devolve nada', () => {
    expect(asSteps([])).toEqual([]);
  });
});
