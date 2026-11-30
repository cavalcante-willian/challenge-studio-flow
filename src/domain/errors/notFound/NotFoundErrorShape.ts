import { type DomainErrorShape } from '@/domain/errors/DomainErrorShape';

/** O contrato dos erros de recurso que não existe mais: quem os recebe deve recarregar os dados. */
export interface NotFoundErrorShape extends DomainErrorShape {
  readonly category: 'not-found';
}
