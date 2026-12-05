import { type InvalidStepId } from '@/domain/errors/validation/InvalidStepId';
import { invalidStepIdError } from '@/domain/errors/validation/invalidStepIdError';
import { type Result } from '@/domain/result/Result';
import { fromAbsence } from '@/domain/result/fromAbsence';
import { type Step } from '@/domain/step/Step';
import { type StepId } from '@/domain/step/StepId';

/**
 * Lê um número vindo de fora como uma etapa da produção, ou `InvalidStepId` se a produção não tem
 * uma etapa com esse id.
 *
 * @param steps - as etapas da produção
 * @param value - o número lido
 */
export const parseStepId = (steps: readonly Step[], value: number): Result<StepId, InvalidStepId> =>
  fromAbsence(
    steps.map((step) => step.id).find((id) => id === value),
    invalidStepIdError,
  );
