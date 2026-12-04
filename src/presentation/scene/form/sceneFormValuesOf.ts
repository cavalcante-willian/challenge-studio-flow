import { type Scene } from '@/domain/scene/Scene';
import { type SceneFormValues } from '@/presentation/scene/form/SceneFormValues';

/**
 * Os valores com que o formulário de uma cena que já existe abre: cada campo com o texto que a cena
 * tem hoje, e a etapa atual.
 *
 * @param scene - a cena aberta
 */
export const sceneFormValuesOf = (scene: Scene): SceneFormValues => ({
  title: scene.title,
  description: scene.description,
  episode: String(scene.episode),
  recordLocation: scene.recordLocation,
  step: String(scene.step),
});
