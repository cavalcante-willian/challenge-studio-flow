import { describe, expect, it } from 'vitest';

import { requireThat } from '@/domain/rule/requireThat';

const isPositive = (value: number): boolean => value > 0;
const requirePositive = requireThat(isPositive, (value: number) => `não positivo: ${value}`);

describe('domain · rule · requireThat', () => {
  it('devolve a própria entrada quando a regra é atendida', () => {
    expect(
      requirePositive(3).resolve<unknown>(
        (value) => ({ value }),
        (error) => ({ error }),
      ),
    ).toEqual({ value: 3 });
  });

  it('devolve o erro montado a partir da entrada quando a regra não é atendida', () => {
    expect(
      requirePositive(-2).resolve<unknown>(
        (value) => ({ value }),
        (error) => ({ error }),
      ),
    ).toEqual({ error: 'não positivo: -2' });
  });
});
