import { type IntegrationErrorShape } from '@/domain/errors/integration/IntegrationErrorShape';

/** O servidor respondeu com um status que o cliente não sabe tratar. Guarda o status para o log. */
export interface UnexpectedStatus extends IntegrationErrorShape {
  readonly kind: 'unexpected-status';
  readonly code: 'SFL-INT-HTP-001';
  readonly status: number;
}
