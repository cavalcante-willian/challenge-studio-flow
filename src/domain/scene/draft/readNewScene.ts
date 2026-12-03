import { type ValidationFailed } from '@/domain/errors/validation/ValidationFailed';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { parseSceneDescription } from '@/domain/scene/description/parseSceneDescription';
import { type NewScene } from '@/domain/scene/draft/NewScene';
import { type NewSceneInput } from '@/domain/scene/draft/NewSceneInput';
import { parseEpisodeNumber } from '@/domain/scene/episode/parseEpisodeNumber';
import { parseRecordLocation } from '@/domain/scene/location/parseRecordLocation';
import { parseSceneTitle } from '@/domain/scene/title/parseSceneTitle';
import { bothValid } from '@/domain/validation/bothValid';

/**
 * O ponto único de leitura do formulário de criação: valida os quatro campos, **todos de uma vez**,
 * e devolve a cena nova com valores do domínio, ou `ValidationFailed` com os `fieldErrors` de
 * todos os campos recusados. O título e o episódio são obrigatórios; a descrição e o local podem
 * ser vazios.
 */
export const readNewScene = (input: NewSceneInput): Result<NewScene, ValidationFailed> =>
  mapResult(
    bothValid(
      bothValid(parseSceneTitle(input.title), parseSceneDescription(input.description)),
      bothValid(parseEpisodeNumber(input.episode), parseRecordLocation(input.recordLocation)),
    ),
    ([[title, description], [episode, recordLocation]]) => ({
      title,
      description,
      episode,
      recordLocation,
    }),
  );
