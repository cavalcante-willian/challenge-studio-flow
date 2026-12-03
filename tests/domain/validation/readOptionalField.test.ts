import { describe, expect, it } from 'vitest';

import { invalidSceneTitleError } from '@/domain/errors/validation/invalidSceneTitleError';
import { parseSceneTitle } from '@/domain/scene/title/parseSceneTitle';
import { readOptionalField } from '@/domain/validation/readOptionalField';

import { outcomeOf } from '@tests/support/outcomeOf';

const read = (text: string | undefined): unknown =>
  outcomeOf(readOptionalField(text, parseSceneTitle, (title) => ({ title })));

describe('domain · validation · readOptionalField', () => {
  it('ausente, não é lido nem recusado: o resultado não tem nenhuma chave', () => {
    expect(read(undefined)).toEqual({ value: {} });
  });

  it('presente e válido, põe o valor lido na chave do campo', () => {
    expect(read('A Chegada')).toEqual({ value: { title: 'A Chegada' } });
  });

  it('presente e inválido, devolve o erro do campo', () => {
    expect(read('')).toEqual({ error: invalidSceneTitleError() });
  });

  it('o texto vazio é um texto: quem decide se vale é o `parse`', () => {
    const outcome = outcomeOf(
      readOptionalField(
        '',
        (text) => parseSceneTitle(`x${text}`),
        (title) => ({ title }),
      ),
    );
    expect(outcome).toEqual({ value: { title: 'x' } });
  });
});
