import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type Steps } from '@/domain/step/Steps';

/**
 * Uma produção: o que a pessoa escolhe para abrir o quadro, com o fluxo dela. Só se lê do servidor,
 * e por isso o nome e a descrição são o texto que ele devolve, sem regra de entrada própria: o nome
 * não é vazio, e a descrição, quando falta, é o texto vazio. As etapas são as da produção, na ordem
 * do fluxo, e há sempre ao menos uma.
 */
export interface Production {
  readonly id: ProductionId;
  readonly name: string;
  readonly description: string;
  readonly steps: Steps;
}
