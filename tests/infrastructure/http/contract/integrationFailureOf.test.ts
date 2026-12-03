import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { integrationFailureOf } from '@/infrastructure/http/contract/integrationFailureOf';

import { aSceneId } from '@tests/support/factories/aSceneId';

describe('infrastructure · http · contract · integrationFailureOf', () => {
  it.each([networkFailureError(), unexpectedStatusError(500), malformedResponseError()])(
    'deixa passar a falha de integração como veio (%s)',
    (error) => {
      expect(integrationFailureOf(error)).toBe(error);
    },
  );

  it('uma falha de recurso que sumiu, que uma listagem não tem, vira um 404 inesperado', () => {
    expect(integrationFailureOf(sceneNotFoundError(aSceneId('7')))).toEqual(
      unexpectedStatusError(404),
    );
  });
});
