import { type IntegrationError } from '@/domain/errors/integration/IntegrationError';
import { type NotFoundError } from '@/domain/errors/notFound/NotFoundError';
import { type RuleViolationError } from '@/domain/errors/ruleViolation/RuleViolationError';
import { type ValidationError } from '@/domain/errors/validation/ValidationError';

/** Todo erro que o domínio produz. Só muda quando surge uma categoria nova de falha. */
export type DomainError = IntegrationError | NotFoundError | RuleViolationError | ValidationError;
