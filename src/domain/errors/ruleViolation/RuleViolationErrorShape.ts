import { type DomainErrorShape } from '@/domain/errors/DomainErrorShape';

/** O contrato dos erros de violação de regra: a categoria fica fixa, escrita uma vez só aqui. */
export interface RuleViolationErrorShape extends DomainErrorShape {
  readonly category: 'rule-violation';
}
