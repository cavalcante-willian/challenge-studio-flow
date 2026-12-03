import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';
import { httpSceneCreator } from '@/infrastructure/scene/httpSceneCreator';

import { httpClientFake } from '@tests/fakes/httpClientFake';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aSceneJson } from '@tests/support/factories/aSceneJson';
import { anActionId } from '@tests/support/factories/anActionId';
import { anInstant } from '@tests/support/factories/anInstant';
import { outcomeOf } from '@tests/support/outcomeOf';
import { plainScene } from '@tests/support/plainScene';

const AT = anInstant('2026-12-03T10:00:00.000Z');
const created = aScene({
  id: aSceneId('nova'),
  position: aPosition(4096),
  createdAt: recordedStamp(AT),
  updatedAt: recordedStamp(AT),
});
const CONFIRMED = aSceneJson({ id: 'nova', position: 4096, createdAt: AT, updatedAt: AT });

describe('infrastructure · scene · httpSceneCreator', () => {
  it('envia um POST em /scenes com a cena inteira e o gesto da pessoa', async () => {
    const http = httpClientFake(() => success(CONFIRMED));
    await httpSceneCreator(http).saveNew(created, anActionId('g-6'));
    expect(http.requests).toMatchObject([
      {
        method: 'POST',
        path: '/scenes',
        query: {},
        body: { id: 'nova', step: 1, position: 4096, createdAt: AT, updatedAt: AT },
        actionId: 'g-6',
      },
    ]);
  });

  it('manda o episódio como texto no corpo', async () => {
    const http = httpClientFake(() => success(CONFIRMED));
    await httpSceneCreator(http).saveNew(created, anActionId());
    expect(http.requests.map(({ body }) => (body as { episode: unknown }).episode)).toEqual(['1']);
  });

  it('devolve a cena como o servidor a confirmou, já validada', async () => {
    const http = httpClientFake(() => success({ ...CONFIRMED, columnId: 'c-1' }));
    const outcome = outcomeOf(await httpSceneCreator(http).saveNew(created, anActionId()));
    expect('value' in outcome && plainScene(outcome.value)).toMatchObject({
      id: 'nova',
      position: 4096,
      createdAt: AT,
      updatedAt: AT,
    });
  });

  it('diz que um 404 é um status inesperado: criar não tem recurso que suma', async () => {
    const http = httpClientFake((request) => failure(request.onNotFound()));
    const result = await httpSceneCreator(http).saveNew(created, anActionId());
    expect(outcomeOf(result)).toEqual({ error: unexpectedStatusError(404) });
  });

  it('devolve MalformedResponse quando a resposta não é uma cena válida', async () => {
    const http = httpClientFake(() => success(aSceneJson({ step: 9 })));
    const result = await httpSceneCreator(http).saveNew(created, anActionId());
    expect(outcomeOf(result)).toEqual({ error: malformedResponseError() });
  });

  it.each([networkFailureError(), unexpectedStatusError(500), malformedResponseError()])(
    'repassa a falha do cliente HTTP como veio (%s)',
    async (error) => {
      const http = httpClientFake(() => failure(error));
      const result = await httpSceneCreator(http).saveNew(created, anActionId());
      expect(outcomeOf(result)).toEqual({ error });
    },
  );
});
