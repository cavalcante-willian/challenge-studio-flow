import { type Scene } from '@/domain/scene/Scene';
import { type ScenePlacementPayload } from '@/infrastructure/scene/ScenePlacementPayload';

/** A borda de saída: monta, sempre na mesma ordem, só o que o `PATCH` de lugar envia. */
export const scenePlacementToJson = ({ step, position }: Scene): ScenePlacementPayload => ({
  step,
  position,
});
