import { describe, expect, it } from 'vitest';

import { isBefore } from '@/domain/scene/order/isBefore';

import { aPosition } from '@tests/support/factories/aPosition';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';

const scene = (id: string, position: number): ReturnType<typeof aScene> =>
  aScene({ id: aSceneId(id), position: aPosition(position) });

describe('domain · scene · order · isBefore', () => {
  it('é verdadeiro para a cena de posição menor', () => {
    expect(isBefore(scene('a', 1024), scene('b', 2048))).toBe(true);
  });

  it('é falso para a de posição maior', () => {
    expect(isBefore(scene('a', 2048), scene('b', 1024))).toBe(false);
  });

  it('desempata pelo id', () => {
    expect(isBefore(scene('a', 1024), scene('b', 1024))).toBe(true);
    expect(isBefore(scene('b', 1024), scene('a', 1024))).toBe(false);
  });

  it('uma cena não vem antes de si mesma', () => {
    expect(isBefore(scene('a', 1024), scene('a', 1024))).toBe(false);
  });
});
