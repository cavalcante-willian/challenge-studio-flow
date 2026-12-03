import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { productionFromJson } from '@/infrastructure/production/productionFromJson';

import { aProductionJson } from '@tests/support/factories/aProductionJson';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · production · productionFromJson', () => {
  it('lê o id, o nome e a descrição', () => {
    expect(outcomeOf(productionFromJson(aProductionJson()))).toEqual({
      value: { id: '1', name: 'Renascer', description: 'A story about a man and his dog' },
    });
  });

  it.each([undefined, null])('lê a descrição %j como o texto vazio', (description) => {
    expect(outcomeOf(productionFromJson(aProductionJson({ description })))).toEqual({
      value: { id: '1', name: 'Renascer', description: '' },
    });
  });

  it('ignora um campo que o domínio não conhece', () => {
    const outcome = outcomeOf(productionFromJson(aProductionJson({ seasons: 3 })));
    expect('value' in outcome && Object.keys(outcome.value)).toEqual(['id', 'name', 'description']);
  });

  it.each([
    ['sem id', { id: undefined }],
    ['com o id vazio', { id: '' }],
    ['com o id que não é texto', { id: 1 }],
    ['sem nome', { name: undefined }],
    ['com o nome vazio', { name: '   ' }],
    ['com a descrição que não é texto', { description: 7 }],
  ])('devolve MalformedResponse para uma produção %s', (_what, overrides) => {
    expect(outcomeOf(productionFromJson(aProductionJson(overrides)))).toEqual({
      error: malformedResponseError(),
    });
  });

  it.each([null, undefined, [], 'texto', 3])('recusa o corpo %j que não é um objeto', (body) => {
    expect(outcomeOf(productionFromJson(body))).toEqual({ error: malformedResponseError() });
  });
});
