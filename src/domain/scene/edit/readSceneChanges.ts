import { type ValidationFailed } from '@/domain/errors/validation/ValidationFailed';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { parseSceneDescription } from '@/domain/scene/description/parseSceneDescription';
import { type SceneChanges } from '@/domain/scene/edit/SceneChanges';
import { type SceneChangesInput } from '@/domain/scene/edit/SceneChangesInput';
import { parseEpisodeNumber } from '@/domain/scene/episode/parseEpisodeNumber';
import { parseRecordLocation } from '@/domain/scene/location/parseRecordLocation';
import { parseSceneTitle } from '@/domain/scene/title/parseSceneTitle';
import { bothValid } from '@/domain/validation/bothValid';
import { readOptionalField } from '@/domain/validation/readOptionalField';

/**
 * O ponto único de leitura do formulário de edição: valida **só os campos que vieram**, todos de
 * uma vez, e devolve a edição com valores do domínio, ou `ValidationFailed` com os `fieldErrors`
 * de todos os campos recusados. Um campo ausente não entra na edição: não é lido nem recusado. O
 * texto vazio de um campo que veio é lido como qualquer outro: apagar a descrição é uma edição.
 */
export const readSceneChanges = (
  input: SceneChangesInput,
): Result<SceneChanges, ValidationFailed> =>
  mapResult(
    bothValid(
      bothValid(
        readOptionalField(input.title, parseSceneTitle, (title) => ({ title })),
        readOptionalField(input.description, parseSceneDescription, (description) => ({
          description,
        })),
      ),
      bothValid(
        readOptionalField(input.episode, parseEpisodeNumber, (episode) => ({ episode })),
        readOptionalField(input.recordLocation, parseRecordLocation, (recordLocation) => ({
          recordLocation,
        })),
      ),
    ),
    ([[title, description], [episode, recordLocation]]) => ({
      ...title,
      ...description,
      ...episode,
      ...recordLocation,
    }),
  );
