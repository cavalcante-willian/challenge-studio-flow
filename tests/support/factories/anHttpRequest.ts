import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { type HttpRequest } from '@/infrastructure/http/contract/HttpRequest';

import { aSceneId } from '@tests/support/factories/aSceneId';
import { anActionId } from '@tests/support/factories/anActionId';

/** Um pedido HTTP para os testes: `PATCH /scenes/7`, e um 404 que vira `SceneNotFound`. */
export const anHttpRequest = (overrides: Partial<HttpRequest> = {}): HttpRequest => ({
  method: 'PATCH',
  path: '/scenes/7',
  query: {},
  body: { step: 3, position: 2048 },
  actionId: anActionId(),
  onNotFound: () => sceneNotFoundError(aSceneId('7')),
  ...overrides,
});
