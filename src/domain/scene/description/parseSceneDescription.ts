import { type InvalidDescription } from '@/domain/errors/validation/InvalidDescription';
import { invalidDescriptionError } from '@/domain/errors/validation/invalidDescriptionError';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { type SceneDescription } from '@/domain/scene/description/SceneDescription';
import { isSceneDescription } from '@/domain/scene/description/rule/isSceneDescription';
import { makeBrand } from '@/domain/value/makeBrand';

/**
 * O único ponto de criação de `SceneDescription`. A descrição é opcional, e o texto vazio é válido.
 * Tira os espaços das pontas uma vez e confere a regra; nada é removido do meio do texto.
 */
export const parseSceneDescription = (text: string): Result<SceneDescription, InvalidDescription> =>
  mapResult(requireThat(isSceneDescription, invalidDescriptionError)(text.trim()), (valid) =>
    makeBrand<string, 'SceneDescription'>(valid),
  );
