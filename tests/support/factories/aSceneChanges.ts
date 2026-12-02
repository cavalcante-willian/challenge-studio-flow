import { type SceneChanges } from '@/domain/scene/edit/SceneChanges';
import { makeBrand } from '@/domain/value/makeBrand';

/** Uma edição para os testes: um título novo e o episódio 2; `overrides` troca os campos. */
export const aSceneChanges = (overrides: SceneChanges = {}): SceneChanges => ({
  title: makeBrand<string, 'SceneTitle'>('Novo título'),
  episode: makeBrand<number, 'EpisodeNumber'>(2),
  ...overrides,
});
