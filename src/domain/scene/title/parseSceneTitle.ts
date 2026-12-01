import { type InvalidSceneTitle } from '@/domain/errors/validation/InvalidSceneTitle';
import { invalidSceneTitleError } from '@/domain/errors/validation/invalidSceneTitleError';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { type SceneTitle } from '@/domain/scene/title/SceneTitle';
import { isSceneTitle } from '@/domain/scene/title/rule/isSceneTitle';
import { makeBrand } from '@/domain/value/makeBrand';

/**
 * O único ponto de criação de `SceneTitle`. Tira os espaços das pontas uma vez, para que
 * `"  Cena  "` e `"Cena"` sejam o mesmo título, e só então confere a regra. Normalizar não é
 * limpar: o que a regra recusa é recusado, e nada é removido do meio do texto.
 */
export const parseSceneTitle = (text: string): Result<SceneTitle, InvalidSceneTitle> =>
  mapResult(requireThat(isSceneTitle, invalidSceneTitleError)(text.trim()), (valid) =>
    makeBrand<string, 'SceneTitle'>(valid),
  );
