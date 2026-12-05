import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { collectResults } from '@/domain/result/collectResults';
import { fromAbsence } from '@/domain/result/fromAbsence';
import { requireThat } from '@/domain/rule/requireThat';
import { type Steps } from '@/domain/step/Steps';
import { asSteps } from '@/domain/step/asSteps';
import { hasUniqueStepIds } from '@/domain/step/rule/hasUniqueStepIds';
import { arrayFrom } from '@/infrastructure/json/arrayFrom';
import { stepFromJson } from '@/infrastructure/step/stepFromJson';

/**
 * Lê as etapas de uma produção: uma lista de etapas, na ordem do fluxo, que não é vazia e em que
 * nenhum id se repete. Uma etapa inválida, uma lista vazia e ids repetidos tornam a resposta
 * malformada, porque uma produção sem fluxo, ou com etapas que não se distinguem, não tem onde pôr
 * uma cena.
 *
 * @param value - o campo `steps` da produção
 */
export const stepsFromJson = (value: unknown): Result<Steps, MalformedResponse> =>
  chainResult(
    chainResult(arrayFrom(value), (items) => collectResults(items.map(stepFromJson))),
    (steps) =>
      chainResult(requireThat(hasUniqueStepIds, malformedResponseError)(steps), (unique) =>
        fromAbsence(asSteps(unique)[0], malformedResponseError),
      ),
  );
