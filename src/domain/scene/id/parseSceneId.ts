import { type InvalidSceneId } from '@/domain/errors/validation/InvalidSceneId';
import { invalidSceneIdError } from '@/domain/errors/validation/invalidSceneIdError';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { type SceneId } from '@/domain/scene/id/SceneId';
import { isNonBlankText } from '@/domain/scene/id/rule/isNonBlankText';
import { makeBrand } from '@/domain/value/makeBrand';

/** O único ponto de criação de `SceneId`: confere que o texto não é vazio e só então o marca. */
export const parseSceneId = (text: string): Result<SceneId, InvalidSceneId> =>
  mapResult(requireThat(isNonBlankText, invalidSceneIdError)(text), (valid) =>
    makeBrand<string, 'SceneId'>(valid),
  );
