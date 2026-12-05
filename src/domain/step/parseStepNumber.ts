import { type InvalidStepId } from '@/domain/errors/validation/InvalidStepId';
import { invalidStepIdError } from '@/domain/errors/validation/invalidStepIdError';
import { type Result } from '@/domain/result/Result';
import { requireThat } from '@/domain/rule/requireThat';
import { type StepId } from '@/domain/step/StepId';
import { isStepNumber } from '@/domain/step/rule/isStepNumber';

/**
 * Lê um número como id de etapa pelo formato (um inteiro de 1 em diante), sem saber de que produção
 * ele é. Quem sabe se a produção tem essa etapa é `parseStepId`, que olha a lista dela.
 *
 * @param value - o número lido
 */
export const parseStepNumber = (value: number): Result<StepId, InvalidStepId> =>
  requireThat(isStepNumber, invalidStepIdError)(value);
