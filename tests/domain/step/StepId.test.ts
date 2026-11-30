import { describe, expectTypeOf, it } from 'vitest';

import { type StepId } from '@/domain/step/StepId';

describe('domain · step · StepId', () => {
  it('é a união fechada das cinco etapas', () => {
    expectTypeOf<StepId>().toEqualTypeOf<1 | 2 | 3 | 4 | 5>();
  });

  it('não aceita número fora do fluxo', () => {
    // @ts-expect-error a etapa 6 não existe no fluxo
    const outOfFlow: StepId = 6;
    expectTypeOf(outOfFlow).toEqualTypeOf<StepId>();
  });
});
