import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapResult } from '@/domain/result/mapResult';
import { type Scene } from '@/domain/scene/Scene';
import { productionIdFrom } from '@/infrastructure/production/productionIdFrom';
import { positionFrom } from '@/infrastructure/scene/positionFrom';
import { sceneIdFrom } from '@/infrastructure/scene/sceneIdFrom';
import { stepFrom } from '@/infrastructure/scene/stepFrom';

/**
 * Lê do objeto o que o quadro precisa de uma cena: a identidade, a produção, a etapa e a posição.
 */
export const sceneBoardFrom = (
  fields: Readonly<Record<string, unknown>>,
): Result<Pick<Scene, 'id' | 'productionId' | 'step' | 'position'>, MalformedResponse> =>
  chainResult(sceneIdFrom(fields['id']), (id) =>
    chainResult(productionIdFrom(fields['productionId']), (productionId) =>
      chainResult(stepFrom(fields['step']), (step) =>
        mapResult(positionFrom(fields['position']), (position) => ({
          id,
          productionId,
          step,
          position,
        })),
      ),
    ),
  );
