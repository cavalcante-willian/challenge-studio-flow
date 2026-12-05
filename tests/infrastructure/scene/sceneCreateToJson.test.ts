import { describe, expect, it } from 'vitest';

import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';
import { makeBrand } from '@/domain/value/makeBrand';
import { sceneCreateToJson } from '@/infrastructure/scene/sceneCreateToJson';

import { aPosition } from '@tests/support/factories/aPosition';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { anInstant } from '@tests/support/factories/anInstant';

const CREATED = '2026-12-03T10:00:00.000Z';

const created = aScene({
  id: aSceneId('nova'),
  productionId: aProductionId('2'),
  title: makeBrand<string, 'SceneTitle'>('A Chegada'),
  description: makeBrand<string, 'SceneDescription'>('João chega'),
  episode: makeBrand<number, 'EpisodeNumber'>(3),
  recordLocation: makeBrand<string, 'RecordLocation'>('Estúdio'),
  step: 1,
  position: aPosition(4096),
  createdAt: recordedStamp(anInstant(CREATED)),
  updatedAt: recordedStamp(anInstant(CREATED)),
});

describe('infrastructure · scene · sceneCreateToJson', () => {
  it('monta a cena inteira, com o episódio como texto e os carimbos como texto ISO', () => {
    expect(sceneCreateToJson(created)).toEqual({
      id: 'nova',
      productionId: '2',
      title: 'A Chegada',
      description: 'João chega',
      episode: '3',
      recordLocation: 'Estúdio',
      step: 1,
      position: 4096,
      createdAt: CREATED,
      updatedAt: CREATED,
    });
  });

  it('manda o episódio como texto, e não como número, porque o contrato o guarda assim', () => {
    expect(typeof sceneCreateToJson(created).episode).toBe('string');
  });

  it('leva o texto vazio da descrição e do local como valor', () => {
    const empty = aScene({ createdAt: created.createdAt, updatedAt: created.updatedAt });
    expect(sceneCreateToJson(empty)).toMatchObject({ description: '', recordLocation: '' });
  });

  it('não leva o `columnId` nem a `version`, que o domínio não conhece', () => {
    const keys = Object.keys(sceneCreateToJson(created));
    expect(keys.filter((key) => ['columnId', 'version'].includes(key))).toEqual([]);
  });

  it('serializa sempre na mesma ordem, para duas requisições iguais terem o mesmo corpo', () => {
    expect(Object.keys(sceneCreateToJson(created))).toEqual([
      'id',
      'productionId',
      'title',
      'description',
      'episode',
      'recordLocation',
      'step',
      'position',
      'createdAt',
      'updatedAt',
    ]);
  });
});
