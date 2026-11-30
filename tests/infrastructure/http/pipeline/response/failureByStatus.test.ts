// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { failureByStatus } from '@/infrastructure/http/pipeline/response/failureByStatus';

import { aSceneId } from '@tests/support/factories/aSceneId';
import { anHttpRequest } from '@tests/support/factories/anHttpRequest';

describe('infrastructure · http · pipeline · response · failureByStatus', () => {
  it('só o 404 tem significado próprio', () => {
    expect([...failureByStatus.keys()]).toEqual([404]);
  });

  it('o 404 é o que a rota diz que ele significa', () => {
    const onNotFound = vi.fn(() => sceneNotFoundError(aSceneId('9')));
    const handler = failureByStatus.get(404);
    expect(handler?.(anHttpRequest({ onNotFound }))).toEqual(sceneNotFoundError(aSceneId('9')));
    expect(onNotFound).toHaveBeenCalledTimes(1);
  });
});
