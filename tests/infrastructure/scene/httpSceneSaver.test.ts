import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';
import { httpSceneSaver } from '@/infrastructure/scene/httpSceneSaver';

import { httpClientFake } from '@tests/fakes/httpClientFake';
import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneChanges } from '@tests/support/factories/aSceneChanges';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aSceneJson } from '@tests/support/factories/aSceneJson';
import { anActionId } from '@tests/support/factories/anActionId';
import { anInstant } from '@tests/support/factories/anInstant';
import { outcomeOf } from '@tests/support/outcomeOf';
import { plainScene } from '@tests/support/plainScene';

const edited = aScene({
  id: aSceneId('7'),
  step: 3,
  position: aPosition(2048),
  updatedAt: recordedStamp(anInstant('2026-12-02T10:00:00.000Z')),
});
const CONFIRMED = aSceneJson({ title: 'Novo título', episode: '2' });

describe('infrastructure · scene · httpSceneSaver', () => {
  it('envia um PATCH em /scenes/{id} só com os campos da edição, e o gesto da pessoa', async () => {
    const http = httpClientFake(() => success(CONFIRMED));
    await httpSceneSaver(http).saveEdit(edited, aSceneChanges(), anActionId('g-5'));
    expect(http.requests).toMatchObject([
      {
        method: 'PATCH',
        path: '/scenes/7',
        body: { title: 'Novo título', episode: '2', updatedAt: '2026-12-02T10:00:00.000Z' },
        actionId: 'g-5',
      },
    ]);
  });

  it('não reenvia a etapa nem a posição, que a edição não muda', async () => {
    const http = httpClientFake(() => success(CONFIRMED));
    await httpSceneSaver(http).saveEdit(edited, aSceneChanges(), anActionId());
    expect(http.requests.map(({ body }) => body)).toEqual([
      { title: 'Novo título', episode: '2', updatedAt: '2026-12-02T10:00:00.000Z' },
    ]);
  });

  it('codifica o id na rota, para um id com barra não mudar o caminho', async () => {
    const http = httpClientFake(() => success({ ...CONFIRMED, id: 'a/b' }));
    await httpSceneSaver(http).saveEdit(
      aScene({ id: aSceneId('a/b') }),
      aSceneChanges(),
      anActionId(),
    );
    expect(http.requests.map(({ path }) => path)).toEqual(['/scenes/a%2Fb']);
  });

  it('devolve a cena como o servidor a confirmou, já validada', async () => {
    const http = httpClientFake(() => success({ ...CONFIRMED, position: 3000, columnId: 'c-3' }));
    const outcome = outcomeOf(
      await httpSceneSaver(http).saveEdit(edited, aSceneChanges(), anActionId()),
    );
    expect('value' in outcome && plainScene(outcome.value)).toMatchObject({
      id: '7',
      title: 'Novo título',
      episode: 2,
      position: 3000,
    });
  });

  it('diz que um 404 é a cena que não existe mais, com o id da cena enviada', async () => {
    const http = httpClientFake((request) => failure(request.onNotFound()));
    const result = await httpSceneSaver(http).saveEdit(edited, aSceneChanges(), anActionId());
    expect(outcomeOf(result)).toEqual({ error: sceneNotFoundError(aSceneId('7')) });
  });

  it('devolve MalformedResponse quando a resposta não é uma cena válida', async () => {
    const http = httpClientFake(() => success(aSceneJson({ step: 9 })));
    const result = await httpSceneSaver(http).saveEdit(edited, aSceneChanges(), anActionId());
    expect(outcomeOf(result)).toEqual({ error: malformedResponseError() });
  });

  it.each([networkFailureError(), unexpectedStatusError(500), malformedResponseError()])(
    'repassa a falha do cliente HTTP como veio (%s)',
    async (error) => {
      const http = httpClientFake(() => failure(error));
      const result = await httpSceneSaver(http).saveEdit(edited, aSceneChanges(), anActionId());
      expect(outcomeOf(result)).toEqual({ error });
    },
  );
});
