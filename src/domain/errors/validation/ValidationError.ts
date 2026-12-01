import { type InvalidCalendarDate } from '@/domain/errors/validation/InvalidCalendarDate';
import { type InvalidEnvironment } from '@/domain/errors/validation/InvalidEnvironment';
import { type InvalidInstant } from '@/domain/errors/validation/InvalidInstant';
import { type InvalidPosition } from '@/domain/errors/validation/InvalidPosition';
import { type InvalidSceneId } from '@/domain/errors/validation/InvalidSceneId';
import { type InvalidStepId } from '@/domain/errors/validation/InvalidStepId';
import { type RecordDateInPast } from '@/domain/errors/validation/RecordDateInPast';

/** Todos os erros de validação. Um caso novo da categoria entra só nesta união. */
export type ValidationError =
  | InvalidCalendarDate
  | InvalidEnvironment
  | InvalidInstant
  | InvalidPosition
  | InvalidSceneId
  | InvalidStepId
  | RecordDateInPast;
