import { type InvalidTotalCount } from '@/domain/errors/validation/InvalidTotalCount';

/** Cria o erro de total inválido. A mensagem não repete o valor recebido. */
export const invalidTotalCountError = (): InvalidTotalCount => ({
  category: 'validation',
  kind: 'invalid-total-count',
  code: 'SFL-VAL-PAG-003',
  message: 'Total de itens inválido.',
  fieldErrors: {},
});
