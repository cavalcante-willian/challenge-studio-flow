import { type DomainErrorShape } from '@/domain/errors/DomainErrorShape';

/** O contrato dos erros da conversa com o servidor: quem os recebe pode oferecer tentar de novo. */
export interface IntegrationErrorShape extends DomainErrorShape {
  readonly category: 'integration';
}
