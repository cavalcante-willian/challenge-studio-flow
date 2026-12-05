import { describe, expect, it } from 'vitest';

import { createCreateScene } from '@/application/scene/createScene/createCreateScene';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { invalidPositionError } from '@/domain/errors/validation/invalidPositionError';
import { invalidSceneIdError } from '@/domain/errors/validation/invalidSceneIdError';
import { type IdSource } from '@/domain/ports/IdSource';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { instantSourceFake } from '@tests/fakes/instantSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { sceneCreatorFake } from '@tests/fakes/sceneCreatorFake';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aNewScene } from '@tests/support/factories/aNewScene';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aScene } from '@tests/support/factories/aScene';
import { anInstant } from '@tests/support/factories/anInstant';
import { outcomeOf } from '@tests/support/outcomeOf';
import { plainScene } from '@tests/support/plainScene';

const AT = anInstant('2026-12-03T10:00:00.000Z');
const productionId = aProductionId('7');
const column = aColumnOf(1, [
  ['a', 1024],
  ['b', 2048],
]);

const setupWith = (creator: ReturnType<typeof sceneCreatorFake>, ids: IdSource) => {
  const log = logRecorderFake();
  return {
    creator,
    log,
    create: createCreateScene({ creator, log, ids, instants: instantSourceFake(AT) }),
  };
};

const setup = (creator = sceneCreatorFake()) => setupWith(creator, idSourceFake('gesto'));

describe('application · scene · createScene · createCreateScene', () => {
  describe('a cena criada', () => {
    it('nasce na primeira etapa, ao fim da coluna, com o id novo e os dois carimbos', async () => {
      const { creator, create } = setup();
      await create({ draft: aNewScene(), productionId, column });
      expect(creator.saved.map(plainScene)).toEqual([
        {
          id: 'gesto-2',
          productionId: '7',
          title: 'Cena nova',
          description: '',
          step: 1,
          position: 3072,
          episode: 3,
          recordLocation: '',
          createdAt: AT,
          updatedAt: AT,
        },
      ]);
    });

    it('devolve a cena como o servidor a confirmou, e não a que foi enviada', async () => {
      const confirmed = aScene({ id: aScene().id, position: aScene().position });
      const { create } = setup(sceneCreatorFake(() => success(confirmed)));
      const result = await create({ draft: aNewScene(), productionId, column });
      expect(outcomeOf(result)).toEqual({ value: confirmed });
    });

    it('numa coluna vazia, a cena é a primeira, na primeira posição', async () => {
      const { creator, create } = setup();
      await create({ draft: aNewScene(), productionId, column: aColumnOf(1, []) });
      expect(creator.saved.map(({ position }) => position)).toEqual([1024]);
    });

    it('gera um id de cena e um ActionId, nesta ordem, e entrega o gesto à gravação', async () => {
      const { creator, create } = setup();
      await create({ draft: aNewScene(), productionId, column });
      expect(creator.actionIds).toEqual(['gesto-1']);
      expect(creator.saved.map(({ id }) => id)).toEqual(['gesto-2']);
    });
  });

  describe('as falhas', () => {
    it.each([
      ['a rede falha', networkFailureError()],
      ['o status é inesperado', unexpectedStatusError(500)],
      ['a resposta vem mal formada', malformedResponseError()],
    ])('devolve a falha como veio quando %s', async (_when, error) => {
      const { creator, create } = setup(sceneCreatorFake(() => failure(error)));
      const result = await create({ draft: aNewScene(), productionId, column });
      expect(outcomeOf(result)).toEqual({ error });
      expect(creator.saved).toHaveLength(1);
    });

    it('não grava nada quando a posição do fim da coluna não cabe', async () => {
      const full = aColumnOf(1, [['a', Number.MAX_SAFE_INTEGER]]);
      const { creator, create } = setup();
      const result = await create({ draft: aNewScene(), productionId, column: full });
      expect(outcomeOf(result)).toEqual({ error: invalidPositionError() });
      expect(creator.saved).toEqual([]);
    });

    it('não grava nada quando o identificador novo não vale', async () => {
      const values = ['gesto-1', '  '];
      const ids: IdSource = { next: () => values.shift() ?? '' };
      const { creator, create } = setupWith(sceneCreatorFake(), ids);
      const result = await create({ draft: aNewScene(), productionId, column });
      expect(outcomeOf(result)).toEqual({ error: invalidSceneIdError() });
      expect(creator.saved).toEqual([]);
    });
  });

  describe('o log', () => {
    it('registra scene.created em info quando o servidor confirma, sem o título', async () => {
      const { log, create } = setup();
      await create({ draft: aNewScene(), productionId, column });
      expect(log.events).toEqual([
        {
          level: 'info',
          event: 'scene.created',
          fields: { actionId: 'gesto-1', sceneId: 'gesto-2', step: 1 },
        },
      ]);
      expect(JSON.stringify(log.events)).not.toContain('Cena nova');
    });

    it.each([
      ['a rede falha', networkFailureError(), 'error'],
      ['a resposta vem mal formada', malformedResponseError(), 'error'],
    ])(
      'registra scene.create_rejected no nível da categoria quando %s',
      async (_w, error, level) => {
        const { log, create } = setup(sceneCreatorFake(() => failure(error)));
        await create({ draft: aNewScene(), productionId, column });
        expect(log.events).toEqual([
          {
            level,
            event: 'scene.create_rejected',
            fields: { actionId: 'gesto-1', code: error.code, category: error.category },
          },
        ]);
      },
    );

    it('registra a recusa por posição como info, sem chamar o servidor', async () => {
      const full = aColumnOf(1, [['a', Number.MAX_SAFE_INTEGER]]);
      const { log, create } = setup();
      await create({ draft: aNewScene(), productionId, column: full });
      expect(log.events.map(({ level, event }) => [level, event])).toEqual([
        ['info', 'scene.create_rejected'],
      ]);
    });

    it('não altera o resultado ao registrá-lo', async () => {
      const error = networkFailureError();
      const { create } = setup(sceneCreatorFake(() => failure(error)));
      expect(outcomeOf(await create({ draft: aNewScene(), productionId, column }))).toEqual({
        error,
      });
    });
  });
});
