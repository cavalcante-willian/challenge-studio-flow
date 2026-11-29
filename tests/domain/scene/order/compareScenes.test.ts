import { describe, expect, it } from 'vitest';

import { compareScenes } from '@/domain/scene/order/compareScenes';

import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

const scene = (id: string, position: number): ReturnType<typeof aScene> =>
  aScene({ id: aSceneId(id), position: aPosition(position) });

describe('domain · scene · order · compareScenes', () => {
  it('ordena pela posição', () => {
    expect(compareScenes(scene('b', 1024), scene('a', 2048))).toBeLessThan(0);
    expect(compareScenes(scene('a', 2048), scene('b', 1024))).toBeGreaterThan(0);
  });

  it('desempata pelo id quando a posição é a mesma', () => {
    expect(compareScenes(scene('a', 1024), scene('b', 1024))).toBeLessThan(0);
    expect(compareScenes(scene('b', 1024), scene('a', 1024))).toBeGreaterThan(0);
  });

  it('compara o id como texto, e não como número', () => {
    expect(compareScenes(scene('10', 1024), scene('2', 1024))).toBeLessThan(0);
  });

  it('dá zero para a mesma cena', () => {
    expect(compareScenes(scene('a', 1024), scene('a', 1024))).toBe(0);
  });
});
