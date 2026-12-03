import { type InvalidProductionId } from '@/domain/errors/validation/InvalidProductionId';

/** Cria o erro de id de produção inválido. A mensagem não repete o texto recebido. */
export const invalidProductionIdError = (): InvalidProductionId => ({
  category: 'validation',
  kind: 'invalid-production-id',
  code: 'SFL-VAL-PRD-001',
  message: 'Identificador de produção inválido.',
  fieldErrors: {},
});
