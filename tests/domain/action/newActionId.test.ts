import { describe, expect, expectTypeOf, it } from 'vitest';

import { type ActionId } from '@/domain/action/ActionId';
import { newActionId } from '@/domain/action/newActionId';

import { idSourceFake } from '@tests/fakes/idSourceFake';

describe('domain · action · newActionId', () => {
  it('usa o identificador que a porta devolve', () => {
    expect(newActionId(idSourceFake('gesto'))).toBe('gesto-1');
  });

  it('pede um identificador novo a cada gesto', () => {
    const ids = idSourceFake();
    expect([newActionId(ids), newActionId(ids)]).toEqual(['action-1', 'action-2']);
  });

  it('devolve o tipo marcado, que não se confunde com um texto solto', () => {
    expectTypeOf(newActionId(idSourceFake())).toEqualTypeOf<ActionId>();
    // @ts-expect-error um texto solto não é um ActionId
    const bare: ActionId = 'action-1';
    expect(bare).toBe('action-1');
  });
});
