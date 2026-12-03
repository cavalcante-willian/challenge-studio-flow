import { type InvalidDescription } from '@/domain/errors/validation/InvalidDescription';
import { type InvalidEnvironment } from '@/domain/errors/validation/InvalidEnvironment';
import { type InvalidEpisodeNumber } from '@/domain/errors/validation/InvalidEpisodeNumber';
import { type InvalidInstant } from '@/domain/errors/validation/InvalidInstant';
import { type InvalidPageNumber } from '@/domain/errors/validation/InvalidPageNumber';
import { type InvalidPageSize } from '@/domain/errors/validation/InvalidPageSize';
import { type InvalidPosition } from '@/domain/errors/validation/InvalidPosition';
import { type InvalidProductionId } from '@/domain/errors/validation/InvalidProductionId';
import { type InvalidRecordLocation } from '@/domain/errors/validation/InvalidRecordLocation';
import { type InvalidSceneId } from '@/domain/errors/validation/InvalidSceneId';
import { type InvalidSceneTitle } from '@/domain/errors/validation/InvalidSceneTitle';
import { type InvalidStepId } from '@/domain/errors/validation/InvalidStepId';
import { type InvalidTotalCount } from '@/domain/errors/validation/InvalidTotalCount';
import { type ValidationFailed } from '@/domain/errors/validation/ValidationFailed';

/** Todos os erros de validação. Um caso novo da categoria entra só nesta união. */
export type ValidationError =
  | InvalidDescription
  | InvalidEnvironment
  | InvalidEpisodeNumber
  | InvalidInstant
  | InvalidPageNumber
  | InvalidPageSize
  | InvalidPosition
  | InvalidProductionId
  | InvalidRecordLocation
  | InvalidSceneId
  | InvalidSceneTitle
  | InvalidStepId
  | InvalidTotalCount
  | ValidationFailed;
