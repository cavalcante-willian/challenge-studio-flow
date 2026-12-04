import { describe, expect, it } from 'vitest';

import { allStepIds } from '@/domain/step/allStepIds';
import { columnDropId } from '@/presentation/board/dnd/columnDropId';

describe('presentation · board · dnd · columnDropId', () => {
  it('prefixa a etapa com "column-"', () => {
    expect(columnDropId(3)).toBe('column-3');
  });

  it('cada etapa tem o seu identificador, e nenhum se repete', () => {
    expect(new Set(allStepIds.map(columnDropId)).size).toBe(allStepIds.length);
  });
});
