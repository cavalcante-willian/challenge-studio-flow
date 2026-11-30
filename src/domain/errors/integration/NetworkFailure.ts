import { type IntegrationErrorShape } from '@/domain/errors/integration/IntegrationErrorShape';

/** A requisição não chegou ao servidor, ou a resposta não chegou de volta. */
export interface NetworkFailure extends IntegrationErrorShape {
  readonly kind: 'network-failure';
  readonly code: 'SFL-INT-NET-001';
}
