import { describe, expect, it } from 'vitest';

import { sceneFromDraft } from '@/domain/scene/draft/sceneFromDraft';
import { makeBrand } from '@/domain/value/makeBrand';

import { aNewScene } from '@tests/support/factories/aNewScene';
import { aPosition } from '@tests/support/factories/aPosition';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { anInstant } from '@tests/support/factories/anInstant';
import { plainScene } from '@tests/support/plainScene';

const AT = anInstant('2026-12-03T10:00:00.000Z');

describe('domain · scene · draft · sceneFromDraft', () => {
  it('dá ao rascunho o id, a posição, a primeira etapa e os dois carimbos', () => {
    const scene = sceneFromDraft(aNewScene(), aSceneId('nova'), aPosition(4096), AT);
    expect(plainScene(scene)).toEqual({
      id: 'nova',
      title: 'Cena nova',
      description: '',
      step: 1,
      position: 4096,
      episode: 3,
      recordLocation: '',
      createdAt: AT,
      updatedAt: AT,
    });
  });

  it('leva todos os campos que a pessoa escreveu, sem mudá-los', () => {
    const draft = aNewScene({
      title: makeBrand<string, 'SceneTitle'>('A Chegada'),
      description: makeBrand<string, 'SceneDescription'>('João chega'),
      episode: makeBrand<number, 'EpisodeNumber'>(7),
      recordLocation: makeBrand<string, 'RecordLocation'>('Estúdio'),
    });
    expect(plainScene(sceneFromDraft(draft, aSceneId('x'), aPosition(1024), AT))).toMatchObject({
      title: 'A Chegada',
      description: 'João chega',
      episode: 7,
      recordLocation: 'Estúdio',
    });
  });

  it('criar é a primeira atualização: o carimbo de criação e o da atualização são o mesmo', () => {
    const scene = sceneFromDraft(aNewScene(), aSceneId('x'), aPosition(1024), AT);
    expect(scene.createdAt.asText()).toBe(scene.updatedAt.asText());
  });

  it('nasce sempre na primeira etapa', () => {
    expect(sceneFromDraft(aNewScene(), aSceneId('x'), aPosition(1024), AT).step).toBe(1);
  });
});
