import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { stepsFromJson } from '@/infrastructure/step/stepsFromJson';

import { outcomeOf } from '@tests/support/outcomeOf';

const one = { id: 1, label: 'Roteirizado' };
const two = { id: 2, label: 'Finalizado' };

describe('infrastructure · step · stepsFromJson', () => {
  it('lê as etapas na ordem em que vieram, que é a do fluxo', () => {
    const outcome = outcomeOf(stepsFromJson([two, one]));
    expect('value' in outcome && outcome.value.map(({ id }) => id)).toEqual([2, 1]);
  });

  it('uma produção de uma etapa só é válida', () => {
    const outcome = outcomeOf(stepsFromJson([one]));
    expect('value' in outcome && outcome.value).toEqual([{ ...one, description: '' }]);
  });

  it.each([
    ['uma lista vazia', []],
    ['ids repetidos', [one, { ...two, id: 1 }]],
    ['uma etapa inválida entre as válidas', [one, { id: 2 }]],
    ['algo que não é uma lista', { 1: one }],
    ['nada', undefined],
    ['texto', 'cinco etapas'],
  ])('devolve MalformedResponse para %s', (_what, value) => {
    expect(outcomeOf(stepsFromJson(value))).toEqual({ error: malformedResponseError() });
  });
});
