import { describe, expectTypeOf, it } from 'vitest';

import { type StepId } from '@/domain/step/StepId';

describe('domain · step · StepId', () => {
  it('é um número: o id da etapa dentro da produção', () => {
    expectTypeOf<StepId>().toEqualTypeOf<number>();
  });
});
