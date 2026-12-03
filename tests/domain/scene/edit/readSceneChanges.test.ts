import { describe, expect, it } from 'vitest';

import { DESCRIPTION_MAX_LENGTH } from '@/domain/scene/description/DESCRIPTION_MAX_LENGTH';
import { readSceneChanges } from '@/domain/scene/edit/readSceneChanges';
import { RECORD_LOCATION_MAX_LENGTH } from '@/domain/scene/location/RECORD_LOCATION_MAX_LENGTH';

import { outcomeOf } from '@tests/support/outcomeOf';

const fieldsOf = (input: Parameters<typeof readSceneChanges>[0]): string[] => {
  const outcome = outcomeOf(readSceneChanges(input));
  return 'error' in outcome ? Object.keys(outcome.error.fieldErrors) : [];
};

describe('domain · scene · edit · readSceneChanges', () => {
  it('lê só os campos que vieram, e a edição não tem a chave dos que não vieram', () => {
    const outcome = outcomeOf(readSceneChanges({ title: 'Novo', episode: '2' }));
    expect(outcome).toEqual({ value: { title: 'Novo', episode: 2 } });
    expect('value' in outcome && Object.keys(outcome.value)).toEqual(['title', 'episode']);
  });

  it('sem nenhum campo, é uma edição vazia, e não um erro', () => {
    expect(outcomeOf(readSceneChanges({}))).toEqual({ value: {} });
  });

  it('um campo que veio vazio é lido: apagar a descrição e o local é uma edição', () => {
    expect(outcomeOf(readSceneChanges({ description: '', recordLocation: '' }))).toEqual({
      value: { description: '', recordLocation: '' },
    });
  });

  it('não lê nem recusa um campo ausente: um título vazio só é recusado se veio', () => {
    expect(fieldsOf({ episode: '2' })).toEqual([]);
    expect(fieldsOf({ title: '' })).toEqual(['title']);
  });

  it('recusa o episódio que não é um inteiro positivo, no campo `episode`', () => {
    expect(fieldsOf({ episode: '-1' })).toEqual(['episode']);
  });

  it('não para no primeiro campo: devolve os erros de todos os campos recusados', () => {
    const input = {
      title: '',
      description: 'a'.repeat(DESCRIPTION_MAX_LENGTH + 1),
      episode: 'x',
      recordLocation: 'a'.repeat(RECORD_LOCATION_MAX_LENGTH + 1),
    };
    expect(fieldsOf(input)).toEqual(['title', 'description', 'episode', 'recordLocation']);
  });

  it('um campo recusado não esconde a leitura dos outros: só ele aparece no erro', () => {
    expect(fieldsOf({ title: 'Novo', episode: 'x', description: 'texto' })).toEqual(['episode']);
  });

  it('o erro é de formulário, com o código e a mensagem geral', () => {
    expect(outcomeOf(readSceneChanges({ title: '' }))).toMatchObject({
      error: { kind: 'validation-failed', code: 'SFL-VAL-FRM-001' },
    });
  });
});
