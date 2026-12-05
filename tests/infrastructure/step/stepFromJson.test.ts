import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { stepFromJson } from '@/infrastructure/step/stepFromJson';

import { outcomeOf } from '@tests/support/outcomeOf';

const body = { id: 3, label: 'Em gravação', description: 'Cenas em gravação' };

describe('infrastructure · step · stepFromJson', () => {
  it('lê o id, o nome e a descrição da etapa', () => {
    expect(outcomeOf(stepFromJson(body))).toEqual({ value: body });
  });

  it.each([undefined, null])('lê a descrição %j como o texto vazio', (description) => {
    expect(outcomeOf(stepFromJson({ ...body, description }))).toEqual({
      value: { ...body, description: '' },
    });
  });

  it('ignora um campo que o domínio não conhece', () => {
    const outcome = outcomeOf(stepFromJson({ ...body, color: 'azul' }));
    expect('value' in outcome && Object.keys(outcome.value)).toEqual([
      'id',
      'label',
      'description',
    ]);
  });

  it.each([
    ['sem id', { id: undefined }],
    ['com o id que é texto', { id: '3' }],
    ['com o id zero', { id: 0 }],
    ['com o id negativo', { id: -1 }],
    ['com o id quebrado', { id: 1.5 }],
    ['sem nome', { label: undefined }],
    ['com o nome vazio', { label: '  ' }],
    ['com o nome que não é texto', { label: 4 }],
    ['com a descrição que não é texto', { description: 7 }],
  ])('devolve MalformedResponse para uma etapa %s', (_what, overrides) => {
    expect(outcomeOf(stepFromJson({ ...body, ...overrides }))).toEqual({
      error: malformedResponseError(),
    });
  });

  it.each([null, undefined, [], 'texto', 3])('recusa o corpo %j que não é um objeto', (value) => {
    expect(outcomeOf(stepFromJson(value))).toEqual({ error: malformedResponseError() });
  });
});
