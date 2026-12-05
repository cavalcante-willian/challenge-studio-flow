import { type Production } from '@/domain/production/Production';

import { aProductionId } from '@tests/support/factories/aProductionId';
import { aSteps } from '@tests/support/factories/aSteps';

/**
 * Uma produção para os testes: id `1`, nome `Renascer`, uma descrição e as cinco etapas de
 * `aSteps`; `overrides` troca.
 */
export const aProduction = (overrides: Partial<Production> = {}): Production => ({
  id: aProductionId('1'),
  name: 'Renascer',
  description: 'A story about a man and his dog',
  steps: aSteps(),
  ...overrides,
});
