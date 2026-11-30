import { type RuleViolationError } from '@/domain/errors/ruleViolation/RuleViolationError';
import { type ValidationError } from '@/domain/errors/validation/ValidationError';

/** Todo erro que o domínio produz. Só muda quando surge uma categoria nova de falha. */
export type DomainError = RuleViolationError | ValidationError;
