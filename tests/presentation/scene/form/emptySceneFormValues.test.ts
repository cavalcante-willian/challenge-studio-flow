import { describe, expect, it } from 'vitest';

import { emptySceneFormValues } from '@/presentation/scene/form/emptySceneFormValues';

describe('presentation · scene · form · emptySceneFormValues', () => {
  it('é um formulário vazio, sem etapa: a cena nova nasce na primeira da produção', () => {
    expect(emptySceneFormValues).toEqual({
      title: '',
      description: '',
      episode: '',
      recordLocation: '',
      step: '',
    });
  });
});
