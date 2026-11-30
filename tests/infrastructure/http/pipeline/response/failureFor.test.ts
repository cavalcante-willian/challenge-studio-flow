// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { failureFor } from '@/infrastructure/http/pipeline/response/failureFor';

import { aSceneId } from '@tests/support/factories/aSceneId';
import { anHttpRequest } from '@tests/support/factories/anHttpRequest';

describe('infrastructure · http · pipeline · response · failureFor', () => {
  it('o 404 vira o erro que a rota diz', () => {
    const request = anHttpRequest({ onNotFound: () => sceneNotFoundError(aSceneId('9')) });
    expect(failureFor(404, request)).toEqual(sceneNotFoundError(aSceneId('9')));
  });

  it.each([400, 401, 403, 409, 422, 500, 502, 503])(
    'o %i vira UnexpectedStatus com o próprio status',
    (status) => {
      expect(failureFor(status, anHttpRequest())).toEqual(unexpectedStatusError(status));
    },
  );

  it('só pergunta o que o 404 significa quando o status é 404', () => {
    const onNotFound = vi.fn(() => sceneNotFoundError(aSceneId('9')));
    failureFor(500, anHttpRequest({ onNotFound }));
    expect(onNotFound).not.toHaveBeenCalled();
  });
});
