// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { classify } from '@/infrastructure/http/pipeline/response/classify';

import { aSceneId } from '@tests/support/factories/aSceneId';
import { anHttpRequest } from '@tests/support/factories/anHttpRequest';
import { htmlResponse, jsonResponse } from '@tests/support/http/responses';
import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · http · pipeline · response · classify', () => {
  it.each([200, 201])('deixa passar a resposta %i, sem olhar o corpo', (status) => {
    const response = jsonResponse({ a: 1 }, status);
    expect(outcomeOf(classify(response, anHttpRequest()))).toEqual({ value: response });
    expect(response.bodyUsed).toBe(false);
  });

  it('classifica o 404 pelo que a rota diz que ele significa', () => {
    const request = anHttpRequest({ onNotFound: () => sceneNotFoundError(aSceneId('7')) });
    expect(outcomeOf(classify(jsonResponse({}, 404), request))).toEqual({
      error: sceneNotFoundError(aSceneId('7')),
    });
  });

  it('classifica um 500 em HTML como UnexpectedStatus, sem ler o corpo', () => {
    const response = htmlResponse(500);
    expect(outcomeOf(classify(response, anHttpRequest()))).toEqual({
      error: unexpectedStatusError(500),
    });
    expect(response.bodyUsed).toBe(false);
  });

  it('não leva o corpo de erro para o erro de domínio', () => {
    const result = outcomeOf(classify(htmlResponse(500), anHttpRequest()));
    expect(JSON.stringify(result)).not.toContain('/srv/api');
  });
});
