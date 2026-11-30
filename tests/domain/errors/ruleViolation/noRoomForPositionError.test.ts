import { describe, expect, expectTypeOf, it } from 'vitest';

import { type DomainError } from '@/domain/errors/DomainError';
import { type NoRoomForPosition } from '@/domain/errors/ruleViolation/NoRoomForPosition';
import { noRoomForPositionError } from '@/domain/errors/ruleViolation/noRoomForPositionError';

describe('domain · errors · ruleViolation · noRoomForPositionError', () => {
  it('é uma violação de regra com código e mensagem estáveis', () => {
    expect(noRoomForPositionError()).toEqual({
      category: 'rule-violation',
      kind: 'no-room-for-position',
      code: 'SFL-REG-POS-001',
      message: 'Não foi possível reordenar a cena agora. Tente de novo.',
      fieldErrors: {},
    });
  });

  it('é um erro de domínio', () => {
    expectTypeOf(noRoomForPositionError()).toEqualTypeOf<NoRoomForPosition>();
    expectTypeOf<NoRoomForPosition>().toExtend<DomainError>();
  });
});
