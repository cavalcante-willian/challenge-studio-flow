import { describe, expect, it } from 'vitest';

import { createUpdateScene } from '@/application/scene/updateScene/createUpdateScene';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { sceneNotFoundError } from '@/domain/errors/notFound/sceneNotFoundError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';

import { idSourceFake } from '@tests/fakes/idSourceFake';
import { instantSourceFake } from '@tests/fakes/instantSourceFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { sceneSaverFake } from '@tests/fakes/sceneSaverFake';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneChanges } from '@tests/support/factories/aSceneChanges';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { anInstant } from '@tests/support/factories/anInstant';
import { outcomeOf } from '@tests/support/outcomeOf';
import { plainScene } from '@tests/support/plainScene';

const AT = anInstant('2026-12-02T10:00:00.000Z');
const scene = aScene({
  id: aSceneId('a'),
  step: 2,
  createdAt: recordedStamp(anInstant('2026-01-02T03:04:05.006Z')),
});

const setup = (saver = sceneSaverFake()) => {
  const log = logRecorderFake();
  const instants = instantSourceFake(AT);
  return { saver, log, update: createUpdateScene({ saver, log, ids: idSourceFake(), instants }) };
};

describe('application · scene · updateScene · createUpdateScene', () => {
  describe('a edição', () => {
    it('grava a cena com os campos novos e o carimbo da atualização, e a devolve', async () => {
      const { saver, update } = setup();
      const result = await update({ scene, changes: aSceneChanges() });
      const expected = { ...plainScene(scene), title: 'Novo título', episode: 2, updatedAt: AT };
      expect(saver.saved.map(({ edited }) => plainScene(edited))).toEqual([expected]);
      expect(result.resolve(plainScene, () => undefined)).toEqual(expected);
    });

    it('entrega à porta o que a edição muda, para ela enviar só isso', async () => {
      const changes = aSceneChanges();
      const { saver, update } = setup();
      await update({ scene, changes });
      expect(saver.saved.map((saved) => saved.changes)).toEqual([changes]);
    });

    it('não toca o carimbo de criação, a etapa nem a posição', async () => {
      const { saver, update } = setup();
      await update({ scene, changes: aSceneChanges() });
      expect(saver.saved.map(({ edited }) => plainScene(edited))).toMatchObject([
        { createdAt: '2026-01-02T03:04:05.006Z', step: 2, position: 1024 },
      ]);
    });

    it('devolve a cena como o servidor a confirmou, e não a que foi enviada', async () => {
      const confirmed = aScene({ id: aSceneId('a'), step: 2 });
      const { update } = setup(sceneSaverFake(() => success(confirmed)));
      const result = await update({ scene, changes: aSceneChanges() });
      expect(outcomeOf(result)).toEqual({ value: confirmed });
    });

    it('não altera a cena recebida', async () => {
      const before = plainScene(scene);
      const { update } = setup();
      await update({ scene, changes: aSceneChanges() });
      expect(plainScene(scene)).toEqual(before);
    });
  });

  describe('a edição vazia', () => {
    it('devolve a cena como está, sem gravar nada, sem carimbar e sem registrar', async () => {
      const { saver, log, update } = setup();
      const result = await update({ scene, changes: {} });
      expect(outcomeOf(result)).toEqual({ value: scene });
      expect(saver.saved).toEqual([]);
      expect(log.events).toEqual([]);
    });

    it('não gasta um ActionId', async () => {
      const saver = sceneSaverFake();
      const update = createUpdateScene({
        saver,
        log: logRecorderFake(),
        ids: idSourceFake('gesto'),
        instants: instantSourceFake(AT),
      });
      await update({ scene, changes: {} });
      await update({ scene, changes: aSceneChanges() });
      expect(saver.actionIds).toEqual(['gesto-1']);
    });
  });

  describe('as respostas do servidor', () => {
    it.each([
      ['a cena não existe mais', sceneNotFoundError(scene.id)],
      ['a rede falha', networkFailureError()],
      ['o status é inesperado', unexpectedStatusError(500)],
      ['a resposta vem mal formada', malformedResponseError()],
    ])('devolve a falha como veio quando %s', async (_when, error) => {
      const { saver, update } = setup(sceneSaverFake(() => failure(error)));
      const result = await update({ scene, changes: aSceneChanges() });
      expect(outcomeOf(result)).toEqual({ error });
      expect(saver.saved).toHaveLength(1);
    });
  });

  describe('o gesto e o log', () => {
    it('cria um ActionId por edição e o entrega à porta de gravação', async () => {
      const saver = sceneSaverFake();
      const update = createUpdateScene({
        saver,
        log: logRecorderFake(),
        ids: idSourceFake('gesto'),
        instants: instantSourceFake(AT),
      });
      await update({ scene, changes: aSceneChanges() });
      await update({ scene, changes: aSceneChanges() });
      expect(saver.actionIds).toEqual(['gesto-1', 'gesto-2']);
    });

    it('registra scene.updated em info quando o servidor confirma, com os campos', async () => {
      const { log, update } = setup();
      await update({ scene, changes: aSceneChanges() });
      expect(log.events).toEqual([
        {
          level: 'info',
          event: 'scene.updated',
          fields: { actionId: 'action-1', sceneId: 'a', fields: 'episode,title' },
        },
      ]);
    });

    it.each([
      ['a cena não existe mais', sceneNotFoundError(scene.id), 'warn', 'not-found'],
      ['a rede falha', networkFailureError(), 'error', 'integration'],
      ['o status é inesperado', unexpectedStatusError(500), 'error', 'integration'],
      ['a resposta vem mal formada', malformedResponseError(), 'error', 'integration'],
    ])(
      'registra scene.update_rejected no nível da categoria quando %s',
      async (_when, error, level, category) => {
        const { log, update } = setup(sceneSaverFake(() => failure(error)));
        await update({ scene, changes: aSceneChanges() });
        expect(log.events).toEqual([
          {
            level,
            event: 'scene.update_rejected',
            fields: {
              actionId: 'action-1',
              sceneId: 'a',
              code: error.code,
              category,
              fields: 'episode,title',
            },
          },
        ]);
      },
    );

    it('registra um evento só por edição, e nunca os valores', async () => {
      const { log, update } = setup();
      await update({ scene, changes: aSceneChanges() });
      expect(log.events).toHaveLength(1);
      expect(JSON.stringify(log.events)).not.toContain('Novo título');
    });

    it('não altera o resultado ao registrá-lo', async () => {
      const error = networkFailureError();
      const { update } = setup(sceneSaverFake(() => failure(error)));
      const result = await update({ scene, changes: aSceneChanges() });
      expect(outcomeOf(result)).toEqual({ error });
    });
  });
});
