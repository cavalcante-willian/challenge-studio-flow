import { type InvalidPageNumber } from '@/domain/errors/validation/InvalidPageNumber';

/** Cria o erro de número de página inválido. A mensagem não repete o valor recebido. */
export const invalidPageNumberError = (): InvalidPageNumber => ({
  category: 'validation',
  kind: 'invalid-page-number',
  code: 'SFL-VAL-PAG-001',
  message: 'Número de página inválido.',
  fieldErrors: {},
});
