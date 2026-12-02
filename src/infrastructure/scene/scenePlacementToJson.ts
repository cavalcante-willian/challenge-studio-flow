import { type Scene } from '@/domain/scene/Scene';
import { type ScenePlacementPayload } from '@/infrastructure/scene/ScenePlacementPayload';

/**
 * A borda de saída: monta, sempre na mesma ordem, só o que o `PATCH` de lugar envia: a etapa, a
 * posição e o carimbo da atualização. O carimbo de criação não vai: o servidor o guarda, e ele não
 * muda.
 */
export const scenePlacementToJson = ({
  step,
  position,
  updatedAt,
}: Scene): ScenePlacementPayload => ({
  step,
  position,
  updatedAt: updatedAt.asText(),
});
