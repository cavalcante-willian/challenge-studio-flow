import { describe, expect, it } from 'vitest';

import { sceneFromDraft } from '@/domain/scene/draft/sceneFromDraft';
import { makeBrand } from '@/domain/value/makeBrand';

import { aNewScene } from '@tests/support/factories/aNewScene';
import { aPosition } from '@tests/support/factories/aPosition';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { anInstant } from '@tests/support/factories/anInstant';
import { plainScene } from '@tests/support/plainScene';

const AT = anInstant('2026-12-03T10:00:00.000Z');
const PRODUCTION = aProductionId('2');

const draftScene = (draft = aNewScene()) =>
  sceneFromDraft(draft, PRODUCTION, 1, aSceneId('x'), aPosition(1024), AT);

describe('domain · scene · draft · sceneFromDraft', () => {
  it('dá ao rascunho a produção, a etapa, o id, a posição e os dois carimbos', () => {
    const scene = sceneFromDraft(aNewScene(), PRODUCTION, 1, aSceneId('nova'), aPosition(4096), AT);
    expect(plainScene(scene)).toEqual({
      id: 'nova',
      productionId: '2',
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

  it('a cena pertence à produção que veio de fora, e não a outra', () => {
    expect(draftScene().productionId).toBe('2');
  });

  it('leva todos os campos que a pessoa escreveu, sem mudá-los', () => {
    const draft = aNewScene({
      title: makeBrand<string, 'SceneTitle'>('A Chegada'),
      description: makeBrand<string, 'SceneDescription'>('João chega'),
      episode: makeBrand<number, 'EpisodeNumber'>(7),
      recordLocation: makeBrand<string, 'RecordLocation'>('Estúdio'),
    });
    expect(plainScene(draftScene(draft))).toMatchObject({
      title: 'A Chegada',
      description: 'João chega',
      episode: 7,
      recordLocation: 'Estúdio',
    });
  });

  it('criar é a primeira atualização: o carimbo de criação e o da atualização são o mesmo', () => {
    const scene = draftScene();
    expect(scene.createdAt.asText()).toBe(scene.updatedAt.asText());
  });

  it('nasce na etapa que veio de fora, que é a primeira do fluxo da produção', () => {
    expect([
      draftScene().step,
      sceneFromDraft(aNewScene(), PRODUCTION, 7, aSceneId('x'), aPosition(1024), AT).step,
    ]).toEqual([1, 7]);
  });
});
