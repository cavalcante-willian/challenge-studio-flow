import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';
import { httpScenePlacementSaver } from '@/infrastructure/scene/httpScenePlacementSaver';

import { httpClientFake } from '@tests/fakes/httpClientFake';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aSceneJson } from '@tests/support/factories/aSceneJson';
import { anActionId } from '@tests/support/factories/anActionId';
import { anInstant } from '@tests/support/factories/anInstant';
import { outcomeOf } from '@tests/support/outcomeOf';
import { plainScene } from '@tests/support/plainScene';

const scene = aScene({ id: aSceneId('7'), step: 3, position: aPosition(2048) });
const CONFIRMED = aSceneJson({ title: 'Cena' });

describe('infrastructure · scene · httpScenePlacementSaver', () => {
  it('envia um PATCH em /scenes/{id} só com a etapa e a posição, e o gesto da pessoa', async () => {
    const http = httpClientFake(() => success(CONFIRMED));
    await httpScenePlacementSaver(http).savePlacement(scene, anActionId('g-5'));
    expect(http.requests).toMatchObject([
      {
        method: 'PATCH',
        path: '/scenes/7',
        body: { step: 3, position: 2048 },
        actionId: 'g-5',
      },
    ]);
  });

  it('envia o carimbo da atualização, e não o de criação', async () => {
    const stamped = aScene({
      id: aSceneId('7'),
      step: 3,
      position: aPosition(2048),
      createdAt: recordedStamp(anInstant('2026-01-02T03:04:05.006Z')),
      updatedAt: recordedStamp(anInstant('2026-12-01T10:00:00.000Z')),
    });
    const http = httpClientFake(() => success(CONFIRMED));
    await httpScenePlacementSaver(http).savePlacement(stamped, anActionId());
    expect(http.requests.map(({ body }) => body)).toEqual([
      { step: 3, position: 2048, updatedAt: '2026-12-01T10:00:00.000Z' },
    ]);
  });

  it('codifica o id na rota, para um id com barra não mudar o caminho', async () => {
    const http = httpClientFake(() => success({ ...CONFIRMED, id: 'a/b' }));
    await httpScenePlacementSaver(http).savePlacement(
      aScene({ id: aSceneId('a/b') }),
      anActionId(),
    );
    expect(http.requests.map(({ path }) => path)).toEqual(['/scenes/a%2Fb']);
  });

  it('devolve a cena como o servidor a confirmou, já validada', async () => {
    const http = httpClientFake(() => success({ ...CONFIRMED, position: 3000, columnId: 'c-3' }));
    const outcome = outcomeOf(
      await httpScenePlacementSaver(http).savePlacement(scene, anActionId()),
    );
    expect('value' in outcome && plainScene(outcome.value)).toEqual({
      id: '7',
      title: 'Cena',
      description: 'João chega à cidade',
      step: 3,
      position: 3000,
      episode: 1,
      recordDate: '2025-07-20',
      recordLocation: 'Estúdio Central',
      createdAt: '',
      updatedAt: '',
    });
  });

  it('diz que um 404 é a cena que não existe mais, com o id da cena enviada', async () => {
    const http = httpClientFake((request) => failure(request.onNotFound()));
    const result = await httpScenePlacementSaver(http).savePlacement(scene, anActionId());
    expect(outcomeOf(result)).toEqual({ error: sceneNotFoundError(aSceneId('7')) });
  });

  it('devolve MalformedResponse quando a resposta não é uma cena válida', async () => {
    const http = httpClientFake(() => success(aSceneJson({ step: 9 })));
    const result = await httpScenePlacementSaver(http).savePlacement(scene, anActionId());
    expect(outcomeOf(result)).toEqual({ error: malformedResponseError() });
  });

  it.each([networkFailureError(), unexpectedStatusError(500), malformedResponseError()])(
    'repassa a falha do cliente HTTP como veio (%s)',
    async (error) => {
      const http = httpClientFake(() => failure(error));
      const result = await httpScenePlacementSaver(http).savePlacement(scene, anActionId());
      expect(outcomeOf(result)).toEqual({ error });
    },
  );
});
