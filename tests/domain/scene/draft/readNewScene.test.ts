import { describe, expect, it } from 'vitest';

import { DESCRIPTION_MAX_LENGTH } from '@/domain/scene/description/DESCRIPTION_MAX_LENGTH';
import { readNewScene } from '@/domain/scene/draft/readNewScene';
import { RECORD_LOCATION_MAX_LENGTH } from '@/domain/scene/location/RECORD_LOCATION_MAX_LENGTH';

import { outcomeOf } from '@tests/support/outcomeOf';

const valid = { title: 'A Chegada', description: '', episode: '3', recordLocation: '' };

const fieldsOf = (input: Parameters<typeof readNewScene>[0]): string[] => {
  const outcome = outcomeOf(readNewScene(input));
  return 'error' in outcome ? Object.keys(outcome.error.fieldErrors) : [];
};

describe('domain · scene · draft · readNewScene', () => {
  it('lê os quatro campos como valores do domínio, com o episódio já como número', () => {
    expect(outcomeOf(readNewScene(valid))).toEqual({
      value: { title: 'A Chegada', description: '', episode: 3, recordLocation: '' },
    });
  });

  it('a descrição e o local podem ser vazios, mas o título e o episódio não', () => {
    expect(fieldsOf({ ...valid, title: '', episode: '' })).toEqual(['title', 'episode']);
  });

  it('recusa um campo e diz qual: o título vazio é do campo `title`', () => {
    expect(fieldsOf({ ...valid, title: '' })).toEqual(['title']);
  });

  it('recusa o episódio que não é um inteiro positivo, no campo `episode`', () => {
    expect(fieldsOf({ ...valid, episode: '0' })).toEqual(['episode']);
    expect(fieldsOf({ ...valid, episode: 'dois' })).toEqual(['episode']);
  });

  it('recusa a descrição e o local longos demais, cada um no seu campo', () => {
    const input = {
      ...valid,
      description: 'a'.repeat(DESCRIPTION_MAX_LENGTH + 1),
      recordLocation: 'a'.repeat(RECORD_LOCATION_MAX_LENGTH + 1),
    };
    expect(fieldsOf(input)).toEqual(['description', 'recordLocation']);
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

  it('o erro é de formulário, com o código e a mensagem geral', () => {
    const outcome = outcomeOf(readNewScene({ ...valid, title: '' }));
    expect(outcome).toMatchObject({
      error: { kind: 'validation-failed', code: 'SFL-VAL-FRM-001' },
    });
  });

  it('não repete o texto digitado nas mensagens', () => {
    const outcome = outcomeOf(readNewScene({ ...valid, episode: 'segredo-123' }));
    expect(JSON.stringify(outcome)).not.toContain('segredo-123');
  });
});
