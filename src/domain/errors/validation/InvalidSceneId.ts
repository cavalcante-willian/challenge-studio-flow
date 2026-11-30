import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** O texto informado não pode ser o id de uma cena: está vazio ou só tem espaços. */
export interface InvalidSceneId extends ValidationErrorShape {
  readonly kind: 'invalid-scene-id';
  readonly code: 'SFL-VAL-SCN-001';
}
