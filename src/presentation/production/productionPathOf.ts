import { type ProductionId } from '@/domain/production/id/ProductionId';

/**
 * O caminho do quadro de uma produção. O id vai codificado, porque é texto que veio do servidor.
 *
 * @param id - a produção
 * @returns o caminho, como `/producoes/1`
 */
export const productionPathOf = (id: ProductionId): string =>
  `/producoes/${encodeURIComponent(id)}`;
