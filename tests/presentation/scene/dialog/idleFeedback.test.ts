import { describe, expect, it } from 'vitest';

import { idleFeedback } from '@/presentation/scene/dialog/idleFeedback';

describe('presentation · scene · dialog · idleFeedback', () => {
  it('antes de qualquer envio, não há erro, nem mensagem, nem gravação em andamento', () => {
    expect(idleFeedback).toEqual({ fieldErrors: {}, messages: [], saving: false });
  });
});
