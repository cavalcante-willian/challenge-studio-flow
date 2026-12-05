import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapError } from '@/domain/result/mapError';
import { type StepId } from '@/domain/step/StepId';
import { parseStepNumber } from '@/domain/step/parseStepNumber';
import { numberFrom } from '@/infrastructure/json/numberFrom';

/**
 * Lê o campo `step` do JSON como o id de uma etapa: um número inteiro de 1 em diante. A cena não
 * sabe de que etapas a produção dela é feita, e por isso só o formato se confere aqui; uma cena
 * numa etapa que a produção não tem não aparece em nenhuma coluna.
 */
export const stepFrom = (value: unknown): Result<StepId, MalformedResponse> =>
  chainResult(numberFrom(value), (number) =>
    mapError(parseStepNumber(number), malformedResponseError),
  );
