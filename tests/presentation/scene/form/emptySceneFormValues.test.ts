import { describe, expect, it } from 'vitest';

import { emptySceneFormValues } from '@/presentation/scene/form/emptySceneFormValues';

describe('presentation · scene · form · emptySceneFormValues', () => {
  it('é um formulário vazio, na primeira etapa, onde toda cena nova nasce', () => {
    expect(emptySceneFormValues).toEqual({
      title: '',
      description: '',
      episode: '',
      recordLocation: '',
      step: '1',
    });
  });
});
