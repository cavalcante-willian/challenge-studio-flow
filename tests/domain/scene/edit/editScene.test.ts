import { describe, expect, it } from 'vitest';

import { editScene } from '@/domain/scene/edit/editScene';
import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';
import { makeBrand } from '@/domain/value/makeBrand';

import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneChanges } from '@tests/support/factories/aSceneChanges';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { anInstant } from '@tests/support/factories/anInstant';
import { plainScene } from '@tests/support/plainScene';

const AT = anInstant('2026-12-02T10:00:00.000Z');
const created = recordedStamp(anInstant('2026-01-02T03:04:05.006Z'));

describe('domain · scene · edit · editScene', () => {
  it('troca só os campos da edição e carimba a atualização com o instante dado', () => {
    const scene = aScene({ id: aSceneId('7'), step: 3, position: aPosition(2048) });
    expect(plainScene(editScene(scene, aSceneChanges(), AT))).toEqual({
      ...plainScene(scene),
      title: 'Novo título',
      episode: 2,
      updatedAt: AT,
    });
  });

  it('não toca o carimbo de criação, a identidade nem o lugar', () => {
    const scene = aScene({
      id: aSceneId('7'),
      step: 3,
      position: aPosition(2048),
      createdAt: created,
    });
    expect(editScene(scene, aSceneChanges(), AT)).toMatchObject({
      id: '7',
      step: 3,
      position: 2048,
    });
    expect(editScene(scene, aSceneChanges(), AT).createdAt).toBe(created);
  });

  it('troca o carimbo da atualização anterior pelo novo', () => {
    const before = recordedStamp(anInstant('2026-06-01T00:00:00.000Z'));
    const edited = editScene(aScene({ updatedAt: before }), aSceneChanges(), AT);
    expect(edited.updatedAt.asText()).toBe(AT);
  });

  it('não toca os campos que a edição não traz', () => {
    const scene = aScene({ description: makeBrand<string, 'SceneDescription'>('Texto antigo') });
    expect(editScene(scene, aSceneChanges(), AT).description).toBe('Texto antigo');
  });

  it('aceita o texto vazio como valor novo: apagar a descrição é uma edição', () => {
    const scene = aScene({ description: makeBrand<string, 'SceneDescription'>('Texto antigo') });
    const changes = { description: makeBrand<string, 'SceneDescription'>('') };
    expect(editScene(scene, changes, AT).description).toBe('');
  });

  it('não altera a cena recebida', () => {
    const scene = aScene();
    editScene(scene, aSceneChanges(), AT);
    expect(scene).toEqual(aScene());
  });
});
