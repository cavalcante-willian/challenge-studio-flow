import { describe, expect, it } from 'vitest';

import { makeBrand } from '@/domain/value/makeBrand';
import { sceneFormValuesOf } from '@/presentation/scene/form/sceneFormValuesOf';

import { aScene } from '@tests/support/factories/aScene';

describe('presentation · scene · form · sceneFormValuesOf', () => {
  it('abre com o texto que a cena tem hoje em cada campo, e a etapa atual', () => {
    const scene = aScene({
      title: makeBrand<string, 'SceneTitle'>('Chegada'),
      description: makeBrand<string, 'SceneDescription'>('Ela chega ao estúdio.'),
      episode: makeBrand<number, 'EpisodeNumber'>(12),
      recordLocation: makeBrand<string, 'RecordLocation'>('Estúdio B'),
      step: 3,
    });
    expect(sceneFormValuesOf(scene)).toEqual({
      title: 'Chegada',
      description: 'Ela chega ao estúdio.',
      episode: '12',
      recordLocation: 'Estúdio B',
      step: '3',
    });
  });

  it('uma cena sem descrição nem local abre com os campos vazios', () => {
    const values = sceneFormValuesOf(aScene());
    expect([values.description, values.recordLocation]).toEqual(['', '']);
  });
});
