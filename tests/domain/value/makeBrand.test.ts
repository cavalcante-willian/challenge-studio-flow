import { describe, expect, expectTypeOf, it } from 'vitest';

import { type Brand } from '@/domain/value/Brand';
import { makeBrand } from '@/domain/value/makeBrand';

type Meters = Brand<number, 'Meters'>;
type Seconds = Brand<number, 'Seconds'>;

describe('domain · value · makeBrand', () => {
  it('devolve o mesmo valor, sem custo em execução', () => {
    expect(makeBrand<number, 'Meters'>(12)).toBe(12);
  });

  it('dá ao valor o tipo marcado', () => {
    expectTypeOf(makeBrand<number, 'Meters'>(12)).toEqualTypeOf<Meters>();
  });

  it('não deixa trocar um tipo marcado por outro nem por um valor solto', () => {
    // @ts-expect-error metros não são segundos
    const wrongUnit: Seconds = makeBrand<number, 'Meters'>(1);
    // @ts-expect-error um número solto não é metros
    const bareNumber: Meters = 1;
    expect([wrongUnit, bareNumber]).toEqual([1, 1]);
  });
});
