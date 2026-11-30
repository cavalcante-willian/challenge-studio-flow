import { describe, expectTypeOf, it } from 'vitest';

import { type Position } from '@/domain/scene/position/Position';

describe('domain · scene · position · Position', () => {
  it('é um número marcado, que continua sendo lido como número', () => {
    expectTypeOf<Position>().toExtend<number>();
  });

  it('não aceita um número solto', () => {
    // @ts-expect-error o número precisa passar por parsePosition
    const bare: Position = 1024;
    expectTypeOf(bare).toEqualTypeOf<Position>();
  });
});
