import { type Scene } from '@/domain/scene/Scene';
import { type SceneChangesInput } from '@/domain/scene/edit/SceneChangesInput';
import { type SceneFormValues } from '@/presentation/scene/form/SceneFormValues';
import { sceneFormValuesOf } from '@/presentation/scene/form/sceneFormValuesOf';

/**
 * Só o que a pessoa mudou: a edição lê e grava os campos de texto que o formulário trouxe
 * diferentes dos da cena, e deixa os outros sem tocar. A etapa não é um campo de texto da cena:
 * mover tem o seu caso de uso.
 *
 * @param scene - a cena aberta, como está
 * @param values - o que a pessoa digitou
 */
export const changesInputOf = (scene: Scene, values: SceneFormValues): SceneChangesInput => {
  const current = sceneFormValuesOf(scene);
  const fields = ['title', 'description', 'episode', 'recordLocation'] as const;
  return Object.fromEntries(
    fields
      .filter((field) => values[field] !== current[field])
      .map((field) => [field, values[field]]),
  );
};
