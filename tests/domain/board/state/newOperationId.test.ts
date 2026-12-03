import { describe, expect, it } from 'vitest';

import { newOperationId } from '@/domain/board/state/newOperationId';

import { idSourceFake } from '@tests/fakes/idSourceFake';

describe('domain · board · state · newOperationId', () => {
  it('pede o identificador à porta, um por operação', () => {
    const ids = idSourceFake('op');
    expect([newOperationId(ids), newOperationId(ids)]).toEqual(['op-1', 'op-2']);
  });
});
