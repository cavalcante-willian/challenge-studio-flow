import { describe, expect, it } from 'vitest';

import { columnDropId } from '@/presentation/board/dnd/columnDropId';

describe('presentation · board · dnd · columnDropId', () => {
  it('prefixa a etapa com "column-"', () => {
    expect(columnDropId(3)).toBe('column-3');
  });

  it('cada etapa tem o seu identificador, e nenhum se repete', () => {
    const ids = [1, 2, 3, 4, 5, 30];
    expect(new Set(ids.map(columnDropId)).size).toBe(ids.length);
  });
});
