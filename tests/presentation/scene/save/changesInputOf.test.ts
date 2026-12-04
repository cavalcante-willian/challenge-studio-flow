import { describe, expect, it } from 'vitest';

import { makeBrand } from '@/domain/value/makeBrand';
import { changesInputOf } from '@/presentation/scene/save/changesInputOf';

import { aScene } from '@tests/support/factories/aScene';
import { aSceneFormValues } from '@tests/support/factories/aSceneFormValues';

const scene = aScene({
  title: makeBrand<string, 'SceneTitle'>('Chegada'),
  episode: makeBrand<number, 'EpisodeNumber'>(1),
});

describe('presentation · scene · save · changesInputOf', () => {
  it('sem nada mudado, não há mudança', () => {
    expect(changesInputOf(scene, aSceneFormValues())).toEqual({});
  });

  it('traz só os campos de texto que a pessoa mudou', () => {
    expect(changesInputOf(scene, aSceneFormValues({ title: 'Partida', episode: '2' }))).toEqual({
      title: 'Partida',
      episode: '2',
    });
  });

  it('um campo esvaziado também é uma mudança, e o domínio é quem a aceita ou recusa', () => {
    expect(changesInputOf(scene, aSceneFormValues({ title: '' }))).toEqual({ title: '' });
  });

  it('a etapa não é um campo de texto da cena: mudá-la não entra na edição', () => {
    expect(changesInputOf(scene, aSceneFormValues({ step: '2' }))).toEqual({});
  });
});
