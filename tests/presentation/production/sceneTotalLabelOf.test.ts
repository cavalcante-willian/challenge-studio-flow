import { describe, expect, it } from 'vitest';

import { productionCopy } from '@/presentation/production/productionCopy';
import { sceneTotalLabelOf } from '@/presentation/production/sceneTotalLabelOf';

describe('presentation · production · sceneTotalLabelOf', () => {
  it('enquanto conta, diz que está contando', () => {
    expect(sceneTotalLabelOf({ kind: 'loading' })).toBe(productionCopy.countingScenes);
  });

  it('se não conseguiu contar, diz que o total está indisponível', () => {
    expect(sceneTotalLabelOf({ kind: 'failure' })).toBe(productionCopy.totalUnavailable);
  });

  it('uma cena é "1 cena", no singular', () => {
    expect(sceneTotalLabelOf({ kind: 'ready', total: 1 })).toBe('1 cena');
  });

  it.each([
    [0, '0 cenas'],
    [2, '2 cenas'],
    [100, '100 cenas'],
  ])('%i cenas é "%s", no plural', (total, expected) => {
    expect(sceneTotalLabelOf({ kind: 'ready', total })).toBe(expected);
  });
});
