import { type InvalidSceneId } from '@/domain/errors/validation/InvalidSceneId';

/** Cria o erro de id de cena inválido. A mensagem não repete o texto recebido. */
export const invalidSceneIdError = (): InvalidSceneId => ({
  category: 'validation',
  kind: 'invalid-scene-id',
  code: 'SFL-VAL-SCN-001',
  message: 'Identificador de cena inválido.',
  fieldErrors: {},
});
