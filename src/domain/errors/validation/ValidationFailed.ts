import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/**
 * Um ou mais campos do formulário não servem. Junta, em um erro só, os `fieldErrors` de todos os
 * campos recusados, para a tela mostrar cada mensagem junto ao seu campo de uma vez, em vez de
 * recusar um campo por tentativa.
 */
export interface ValidationFailed extends ValidationErrorShape {
  readonly kind: 'validation-failed';
  readonly code: 'SFL-VAL-FRM-001';
}
