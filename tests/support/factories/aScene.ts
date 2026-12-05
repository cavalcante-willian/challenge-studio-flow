import { type Scene } from '@/domain/scene/Scene';
import { unrecordedStamp } from '@/domain/scene/stamp/unrecordedStamp';
import { makeBrand } from '@/domain/value/makeBrand';

import { aPosition } from '@tests/support/factories/aPosition';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aSceneId } from '@tests/support/factories/aSceneId';

/**
 * Uma cena para os testes: id `1`, produção `1`, título `Cena`, etapa 1, posição 1024, episódio 1,
 * sem descrição nem local, e nunca carimbada; cada campo se troca por `overrides`.
 */
export const aScene = (overrides: Partial<Scene> = {}): Scene => ({
  id: aSceneId('1'),
  productionId: aProductionId('1'),
  title: makeBrand<string, 'SceneTitle'>('Cena'),
  description: makeBrand<string, 'SceneDescription'>(''),
  step: 1,
  position: aPosition(1024),
  episode: makeBrand<number, 'EpisodeNumber'>(1),
  recordLocation: makeBrand<string, 'RecordLocation'>(''),
  createdAt: unrecordedStamp,
  updatedAt: unrecordedStamp,
  ...overrides,
});
