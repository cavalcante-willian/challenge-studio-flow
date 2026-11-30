import { describe, expect, it } from 'vitest';

import { gapAtSlot } from '@/domain/scene/position/gapAtSlot';

const positions = [1024, 2048, 3072];

describe('domain · scene · position · gapAtSlot', () => {
  it('numa coluna vazia, vai de 0 a dois espaçamentos', () => {
    expect(gapAtSlot([], 0)).toEqual({ lower: 0, upper: 2048 });
  });

  it('antes da primeira cena, vai de 0 até a posição dela', () => {
    expect(gapAtSlot(positions, 0)).toEqual({ lower: 0, upper: 1024 });
  });

  it('entre duas cenas, vai da posição da anterior até a da seguinte', () => {
    expect(gapAtSlot(positions, 1)).toEqual({ lower: 1024, upper: 2048 });
    expect(gapAtSlot(positions, 2)).toEqual({ lower: 2048, upper: 3072 });
  });

  it('depois da última, vai da posição dela a dois espaçamentos acima', () => {
    expect(gapAtSlot(positions, 3)).toEqual({ lower: 3072, upper: 5120 });
  });

  it('com a cena seguinte longe, limita o vão a dois espaçamentos', () => {
    expect(gapAtSlot([10000], 0)).toEqual({ lower: 0, upper: 2048 });
    expect(gapAtSlot([1024, 10000], 1)).toEqual({ lower: 1024, upper: 3072 });
  });

  it('com cenas coladas, o vão não tem espaço', () => {
    expect(gapAtSlot([1024, 1025], 1)).toEqual({ lower: 1024, upper: 1025 });
  });
});
