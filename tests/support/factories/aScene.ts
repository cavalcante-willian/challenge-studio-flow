import { type Scene } from '@/domain/scene/Scene';

import { aPosition } from '@tests/support/factories/aPosition';
import { aSceneId } from '@tests/support/factories/aSceneId';

/** Uma cena para os testes: etapa 1, posição 1024, id `1`; cada campo se troca por `overrides`. */
export const aScene = (overrides: Partial<Scene> = {}): Scene => ({
  id: aSceneId('1'),
  step: 1,
  position: aPosition(1024),
  ...overrides,
});
