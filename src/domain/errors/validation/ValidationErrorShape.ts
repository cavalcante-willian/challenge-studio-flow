import { type DomainErrorShape } from '@/domain/errors/DomainErrorShape';

/** O contrato dos erros de validação: o dado informado não serve, e a pessoa pode corrigi-lo. */
export interface ValidationErrorShape extends DomainErrorShape {
  readonly category: 'validation';
}
