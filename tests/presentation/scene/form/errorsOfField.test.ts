import { describe, expect, it } from 'vitest';

import { errorsOfField } from '@/presentation/scene/form/errorsOfField';

describe('presentation · scene · form · errorsOfField', () => {
  it('dá as mensagens do campo, pelo nome', () => {
    expect(errorsOfField({ title: ['A.', 'B.'], episode: ['C.'] }, 'title')).toEqual(['A.', 'B.']);
  });

  it('um campo que o domínio não recusou não tem mensagem', () => {
    expect(errorsOfField({ title: ['A.'] }, 'episode')).toEqual([]);
  });

  it('sem nenhum erro, nenhum campo tem mensagem', () => {
    expect(errorsOfField({}, 'title')).toEqual([]);
  });
});
