import { type InvalidPageSize } from '@/domain/errors/validation/InvalidPageSize';

/** Cria o erro de tamanho de página inválido. A mensagem não repete o valor recebido. */
export const invalidPageSizeError = (): InvalidPageSize => ({
  category: 'validation',
  kind: 'invalid-page-size',
  code: 'SFL-VAL-PAG-002',
  message: 'Tamanho de página inválido.',
  fieldErrors: {},
});
