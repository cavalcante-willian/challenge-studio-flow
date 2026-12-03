import { type Brand } from '@/domain/value/Brand';

/** A identidade de uma produção. Não se confunde com o id de uma cena nem com o de outra coisa. */
export type ProductionId = Brand<string, 'ProductionId'>;
