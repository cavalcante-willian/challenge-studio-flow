import { describe, expect, it } from 'vitest';

import { feedbackOf } from '@/presentation/scene/dialog/feedbackOf';
import { idleFeedback } from '@/presentation/scene/dialog/idleFeedback';

describe('presentation · scene · dialog · feedbackOf', () => {
  it('um envio que gravou não deixa erro nem gravação em andamento', () => {
    expect(feedbackOf({ kind: 'saved' })).toEqual(idleFeedback);
  });

  it('os campos que o domínio recusou viram os erros de campo, e só eles', () => {
    expect(feedbackOf({ kind: 'invalid', fieldErrors: { title: ['A.'] } })).toEqual({
      fieldErrors: { title: ['A.'] },
      messages: [],
      saving: false,
    });
  });

  it('uma gravação que falhou vira a mensagem, e nenhum erro de campo', () => {
    expect(feedbackOf({ kind: 'failed', message: 'Sem conexão.' })).toEqual({
      fieldErrors: {},
      messages: ['Sem conexão.'],
      saving: false,
    });
  });
});
