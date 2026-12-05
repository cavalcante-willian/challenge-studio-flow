import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { type Step } from '@/domain/step/Step';
import { isNonBlankText } from '@/domain/text/rule/isNonBlankText';
import { optionalTextFrom } from '@/infrastructure/json/optionalTextFrom';
import { recordFrom } from '@/infrastructure/json/recordFrom';
import { textFrom } from '@/infrastructure/json/textFrom';
import { stepFrom } from '@/infrastructure/scene/stepFrom';

/**
 * Lê uma etapa do JSON de uma produção: o `id` (inteiro de 1 em diante), o `label`, que não é
 * vazio, e a `description`, que ausente ou `null` vale o texto vazio.
 *
 * @param body - o objeto da etapa
 */
export const stepFromJson = (body: unknown): Result<Step, MalformedResponse> =>
  chainResult(recordFrom(body), (fields) =>
    chainResult(stepFrom(fields.id), (id) =>
      chainResult(
        chainResult(textFrom(fields.label), requireThat(isNonBlankText, malformedResponseError)),
        (label) =>
          mapResult(optionalTextFrom(fields.description), (description) => ({
            id,
            label,
            description,
          })),
      ),
    ),
  );
