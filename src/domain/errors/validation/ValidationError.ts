import { type InvalidCalendarDate } from '@/domain/errors/validation/InvalidCalendarDate';
import { type InvalidPosition } from '@/domain/errors/validation/InvalidPosition';
import { type RecordDateInPast } from '@/domain/errors/validation/RecordDateInPast';

/** Todos os erros de validação. Um caso novo da categoria entra só nesta união. */
export type ValidationError = InvalidCalendarDate | InvalidPosition | RecordDateInPast;
