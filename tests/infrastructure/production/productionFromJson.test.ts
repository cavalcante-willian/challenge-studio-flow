import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { productionFromJson } from '@/infrastructure/production/productionFromJson';

import { aProductionJson } from '@tests/support/factories/aProductionJson';
import { aSteps } from '@tests/support/factories/aSteps';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · production · productionFromJson', () => {
  it('lê o id, o nome, a descrição e as etapas, na ordem do fluxo', () => {
    expect(outcomeOf(productionFromJson(aProductionJson()))).toEqual({
      value: {
        id: '1',
        name: 'Renascer',
        description: 'A story about a man and his dog',
        steps: aSteps(),
      },
    });
  });

  it.each([undefined, null])('lê a descrição %j como o texto vazio', (description) => {
    const outcome = outcomeOf(productionFromJson(aProductionJson({ description })));
    expect('value' in outcome && outcome.value.description).toBe('');
  });

  it('ignora um campo que o domínio não conhece, como o autor', () => {
    const outcome = outcomeOf(
      productionFromJson(aProductionJson({ author: 'Equipe', seasons: 3 })),
    );
    expect('value' in outcome && Object.keys(outcome.value)).toEqual([
      'id',
      'name',
      'description',
      'steps',
    ]);
  });

  it('o fluxo é o da lista: a ordem das etapas é a que veio, e não a dos ids', () => {
    const steps = [
      { id: 30, label: 'Primeira' },
      { id: 10, label: 'Segunda' },
    ];
    const outcome = outcomeOf(productionFromJson(aProductionJson({ steps })));
    expect('value' in outcome && outcome.value.steps.map(({ id }) => id)).toEqual([30, 10]);
  });

  it.each([
    ['sem id', { id: undefined }],
    ['com o id vazio', { id: '' }],
    ['com o id que não é texto', { id: 1 }],
    ['sem nome', { name: undefined }],
    ['com o nome vazio', { name: '   ' }],
    ['com a descrição que não é texto', { description: 7 }],
    ['sem etapas', { steps: undefined }],
    ['com a lista de etapas vazia', { steps: [] }],
    ['com as etapas que não são uma lista', { steps: 'cinco' }],
  ])('devolve MalformedResponse para uma produção %s', (_what, overrides) => {
    expect(outcomeOf(productionFromJson(aProductionJson(overrides)))).toEqual({
      error: malformedResponseError(),
    });
  });

  it.each([null, undefined, [], 'texto', 3])('recusa o corpo %j que não é um objeto', (body) => {
    expect(outcomeOf(productionFromJson(body))).toEqual({ error: malformedResponseError() });
  });
});
