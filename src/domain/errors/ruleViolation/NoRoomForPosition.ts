// editorconfig-checker-disable-next-line
import { type RuleViolationErrorShape } from '@/domain/errors/ruleViolation/RuleViolationErrorShape';

/**
 * Não cabe um inteiro entre as duas posições vizinhas do ponto onde a cena foi solta. A coluna
 * precisa ser renumerada antes de tentar de novo.
 */
export interface NoRoomForPosition extends RuleViolationErrorShape {
  readonly kind: 'no-room-for-position';
  readonly code: 'SFL-REG-POS-001';
}
