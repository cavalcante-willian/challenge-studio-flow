import { type ValidationErrorShape } from '@/domain/errors/validation/ValidationErrorShape';

/** O episódio informado não é um número inteiro positivo. */
export interface InvalidEpisodeNumber extends ValidationErrorShape {
  readonly kind: 'invalid-episode-number';
  readonly code: 'SFL-VAL-EPI-001';
}
