import { type NewScene } from '@/domain/scene/draft/NewScene';
import { makeBrand } from '@/domain/value/makeBrand';

/** Uma cena nova para os testes: título `Cena nova`, episódio 3, sem descrição nem local. */
export const aNewScene = (overrides: Partial<NewScene> = {}): NewScene => ({
  title: makeBrand<string, 'SceneTitle'>('Cena nova'),
  description: makeBrand<string, 'SceneDescription'>(''),
  episode: makeBrand<number, 'EpisodeNumber'>(3),
  recordLocation: makeBrand<string, 'RecordLocation'>(''),
  ...overrides,
});
