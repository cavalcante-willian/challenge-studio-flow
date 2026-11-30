import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapError } from '@/domain/result/mapError';
import { type StepId } from '@/domain/step/StepId';
import { parseStepId } from '@/domain/step/parseStepId';
import { numberFrom } from '@/infrastructure/json/numberFrom';

/** Lê o `step` do JSON como etapa do fluxo: um número de 1 a 5, ou `MalformedResponse`. */
export const stepFrom = (value: unknown): Result<StepId, MalformedResponse> =>
  chainResult(numberFrom(value), (number) => mapError(parseStepId(number), malformedResponseError));
