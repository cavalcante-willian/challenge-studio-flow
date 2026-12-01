import { type InvalidSceneTitle } from '@/domain/errors/validation/InvalidSceneTitle';
import { SCENE_TITLE_MAX_LENGTH } from '@/domain/scene/title/SCENE_TITLE_MAX_LENGTH';

/** Cria o erro de título inválido, preso ao campo `title`, sem repetir o texto recebido. */
export const invalidSceneTitleError = (): InvalidSceneTitle => {
  const limit = `até ${SCENE_TITLE_MAX_LENGTH} caracteres`;
  const message = `Informe um título de ${limit}, sem caracteres de controle.`;
  return {
    category: 'validation',
    kind: 'invalid-scene-title',
    code: 'SFL-VAL-TTL-001',
    message,
    fieldErrors: { title: [message] },
  };
};
