import { type InvalidStepId } from '@/domain/errors/validation/InvalidStepId';
import { invalidStepIdError } from '@/domain/errors/validation/invalidStepIdError';
import { type Result } from '@/domain/result/Result';
import { fromAbsence } from '@/domain/result/fromAbsence';
import { type StepId } from '@/domain/step/StepId';
import { stepById } from '@/domain/step/stepById';

/** Lê um número vindo de fora como etapa do fluxo, ou `InvalidStepId` se não é uma delas. */
export const parseStepId = (value: number): Result<StepId, InvalidStepId> =>
  fromAbsence(stepById.get(value), invalidStepIdError);
