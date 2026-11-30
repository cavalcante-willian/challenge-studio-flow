import { type InvalidTransition } from '@/domain/errors/ruleViolation/InvalidTransition';
import { type NoRoomForPosition } from '@/domain/errors/ruleViolation/NoRoomForPosition';

/** Todos os erros de violação de regra. Um caso novo da categoria entra só nesta união. */
export type RuleViolationError = InvalidTransition | NoRoomForPosition;
