import { type InvalidStepId } from '@/domain/errors/validation/InvalidStepId';

/** Cria o erro de etapa inválida. A mensagem não repete o número recebido. */
export const invalidStepIdError = (): InvalidStepId => ({
  category: 'validation',
  kind: 'invalid-step-id',
  code: 'SFL-VAL-STP-001',
  message: 'Etapa inválida.',
  fieldErrors: {},
});
