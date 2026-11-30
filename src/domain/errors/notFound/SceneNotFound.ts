import { type NotFoundErrorShape } from '@/domain/errors/notFound/NotFoundErrorShape';
import { type SceneId } from '@/domain/scene/id/SceneId';

/** A cena não existe mais no servidor: foi removida depois de o quadro carregá-la. */
export interface SceneNotFound extends NotFoundErrorShape {
  readonly kind: 'scene-not-found';
  readonly code: 'SFL-NEN-SCN-001';
  readonly sceneId: SceneId;
}
