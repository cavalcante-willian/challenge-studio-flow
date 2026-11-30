import { type IntegrationErrorShape } from '@/domain/errors/integration/IntegrationErrorShape';

/** O servidor respondeu com sucesso, mas o corpo não tem o formato que o cliente espera. */
export interface MalformedResponse extends IntegrationErrorShape {
  readonly kind: 'malformed-response';
  readonly code: 'SFL-INT-RES-001';
}
