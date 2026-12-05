import { type Production } from '@/domain/production/Production';
import { type ProductionId } from '@/domain/production/id/ProductionId';

/**
 * A produção de um id, entre as que a lista tem. É uma lista de zero ou uma produção, e por isso
 * quem a usa não decide nada: lista vazia é "ainda não sei o nome" ou "não existe".
 *
 * @param productions - as produções que a tela tem
 * @param id - o id procurado
 * @returns zero ou uma produção
 */
export const productionOfId = (
  productions: readonly Production[],
  id: ProductionId,
): readonly Production[] => productions.filter((production) => production.id === id).slice(0, 1);
