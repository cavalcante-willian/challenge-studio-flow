import { describe, expect, it } from 'vitest';

import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';
import { makeBrand } from '@/domain/value/makeBrand';
import { sceneEditToJson } from '@/infrastructure/scene/sceneEditToJson';

import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneChanges } from '@tests/support/factories/aSceneChanges';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { anInstant } from '@tests/support/factories/anInstant';

const UPDATED = '2026-12-02T10:00:00.000Z';

const edited = aScene({
  id: aSceneId('7'),
  step: 3,
  position: aPosition(2048),
  createdAt: recordedStamp(anInstant('2026-01-02T03:04:05.006Z')),
  updatedAt: recordedStamp(anInstant(UPDATED)),
});

describe('infrastructure · scene · sceneEditToJson', () => {
  it('monta os campos da edição e o carimbo da atualização', () => {
    expect(sceneEditToJson(aSceneChanges(), edited)).toEqual({
      title: 'Novo título',
      episode: '2',
      updatedAt: UPDATED,
    });
  });

  it('envia o episódio como texto, como o contrato o guarda, e não como número', () => {
    const body = sceneEditToJson(aSceneChanges(), edited);
    expect(typeof body.episode).toBe('string');
  });

  it('não muda os campos que já são texto', () => {
    const changes = aSceneChanges({ title: makeBrand<string, 'SceneTitle'>('42') });
    expect(sceneEditToJson(changes, edited).title).toBe('42');
  });

  it('leva só os campos que a edição traz, mesmo que a cena tenha outros', () => {
    const changes = { recordLocation: makeBrand<string, 'RecordLocation'>('Praça') };
    expect(sceneEditToJson(changes, edited)).toEqual({
      recordLocation: 'Praça',
      updatedAt: UPDATED,
    });
  });

  it('leva o texto vazio como valor, porque apagar a descrição é uma edição', () => {
    const changes = { description: makeBrand<string, 'SceneDescription'>('') };
    expect(sceneEditToJson(changes, edited)).toEqual({ description: '', updatedAt: UPDATED });
  });

  it('não leva o id, a etapa, a posição nem o carimbo de criação', () => {
    const keys = Object.keys(sceneEditToJson(aSceneChanges(), edited));
    expect(keys.filter((key) => ['id', 'step', 'position', 'createdAt'].includes(key))).toEqual([]);
  });
});
