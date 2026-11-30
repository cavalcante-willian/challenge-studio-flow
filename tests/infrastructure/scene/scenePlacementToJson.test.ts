import { describe, expect, it } from 'vitest';

import { scenePlacementToJson } from '@/infrastructure/scene/scenePlacementToJson';

import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

describe('infrastructure · scene · scenePlacementToJson', () => {
  it('monta só a etapa e a posição', () => {
    const scene = aScene({ id: aSceneId('7'), step: 3, position: aPosition(2048) });
    expect(scenePlacementToJson(scene)).toEqual({ step: 3, position: 2048 });
  });

  it('não leva o id: ele vai na rota, e não no corpo', () => {
    expect(Object.keys(scenePlacementToJson(aScene()))).toEqual(['step', 'position']);
  });

  it('serializa sempre na mesma ordem, para duas requisições iguais terem o mesmo corpo', () => {
    const scene = aScene({ step: 2, position: aPosition(1024) });
    expect(JSON.stringify(scenePlacementToJson(scene))).toBe('{"step":2,"position":1024}');
  });
});
