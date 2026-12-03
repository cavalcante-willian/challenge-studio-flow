import { type Production } from '@/domain/production/Production';

import { aProductionId } from '@tests/support/factories/aProductionId';

/** Uma produção para os testes: id `1`, nome `Renascer` e uma descrição; `overrides` troca. */
export const aProduction = (overrides: Partial<Production> = {}): Production => ({
  id: aProductionId('1'),
  name: 'Renascer',
  description: 'A story about a man and his dog',
  ...overrides,
});
