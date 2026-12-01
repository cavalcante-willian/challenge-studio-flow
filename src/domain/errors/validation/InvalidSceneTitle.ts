import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** O título informado não serve: está vazio, é longo demais ou tem caractere de controle. */
export interface InvalidSceneTitle extends ValidationErrorShape {
  readonly kind: 'invalid-scene-title';
  readonly code: 'SFL-VAL-TTL-001';
}
