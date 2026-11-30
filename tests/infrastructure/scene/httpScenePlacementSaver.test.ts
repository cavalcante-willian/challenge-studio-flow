import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { httpScenePlacementSaver } from '@/infrastructure/scene/httpScenePlacementSaver';

import { httpClientFake } from '@tests/fakes/httpClientFake';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { anActionId } from '@tests/support/factories/anActionId';
import { outcomeOf } from '@tests/support/outcomeOf';

const scene = aScene({ id: aSceneId('7'), step: 3, position: aPosition(2048) });
const CONFIRMED = { id: '7', step: 3, position: 2048 };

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
    const result = await httpScenePlacementSaver(http).savePlacement(scene, anActionId());
    expect(outcomeOf(result)).toEqual({ value: { id: '7', step: 3, position: 3000 } });
  });

  it('diz que um 404 é a cena que não existe mais, com o id da cena enviada', async () => {
    const http = httpClientFake((request) => failure(request.onNotFound()));
    const result = await httpScenePlacementSaver(http).savePlacement(scene, anActionId());
    expect(outcomeOf(result)).toEqual({ error: sceneNotFoundError(aSceneId('7')) });
  });

  it('devolve MalformedResponse quando a resposta não é uma cena válida', async () => {
    const http = httpClientFake(() => success({ id: '7', step: 9, position: 2048 }));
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
