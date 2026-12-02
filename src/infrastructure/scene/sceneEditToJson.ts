import { type Scene } from '@/domain/scene/Scene';
import { type SceneChanges } from '@/domain/scene/edit/SceneChanges';
import { type SceneEditPayload } from '@/infrastructure/scene/SceneEditPayload';

/**
 * A borda de saída da edição: monta só o que o `PATCH` envia, que são os campos da edição, cada um
 * como texto, e o carimbo da atualização da cena já editada. O id vai na rota, e o carimbo de
 * criação, a etapa e a posição não vão: o servidor os guarda, e a edição não os muda.
 */
export const sceneEditToJson = (changes: SceneChanges, { updatedAt }: Scene): SceneEditPayload => ({
  ...Object.fromEntries(Object.entries(changes).map(([field, value]) => [field, String(value)])),
  updatedAt: updatedAt.asText(),
});
