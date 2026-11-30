import { type SceneNotFound } from '@/domain/errors/notFound/SceneNotFound';
import { type SceneId } from '@/domain/scene/id/SceneId';

/** Cria o erro de cena que não existe mais. A mensagem não repete o id. */
export const sceneNotFoundError = (sceneId: SceneId): SceneNotFound => ({
  category: 'not-found',
  kind: 'scene-not-found',
  code: 'SFL-NEN-SCN-001',
  message: 'Esta cena não existe mais. O quadro será atualizado.',
  fieldErrors: {},
  sceneId,
});
