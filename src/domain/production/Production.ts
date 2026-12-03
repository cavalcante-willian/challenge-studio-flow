import { type ProductionId } from '@/domain/production/id/ProductionId';

/**
 * Uma produção: o que a pessoa escolhe para abrir o quadro. Só se lê do servidor, e por isso o nome
 * e a descrição são o texto que ele devolve, sem regra de entrada própria: o nome não é vazio, e a
 * descrição, quando falta, é o texto vazio.
 */
export interface Production {
  readonly id: ProductionId;
  readonly name: string;
  readonly description: string;
}
