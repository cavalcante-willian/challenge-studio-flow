import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapResult } from '@/domain/result/mapResult';
import { type Scene } from '@/domain/scene/Scene';
import { recordFrom } from '@/infrastructure/json/recordFrom';
import { positionFrom } from '@/infrastructure/scene/positionFrom';
import { sceneIdFrom } from '@/infrastructure/scene/sceneIdFrom';
import { stepFrom } from '@/infrastructure/scene/stepFrom';

/**
 * A borda de entrada: lê o corpo, que chega como `unknown`, e só então o entrega como `Scene`. Um
 * campo ausente ou de tipo errado é `MalformedResponse`, e um campo que o domínio não conhece
 * (`columnId`, `version`) é ignorado: nada interno vaza para o estado porque o servidor o enviou.
 */
export const sceneFromJson = (body: unknown): Result<Scene, MalformedResponse> =>
  chainResult(recordFrom(body), (fields) =>
    chainResult(sceneIdFrom(fields.id), (id) =>
      chainResult(stepFrom(fields.step), (step) =>
        mapResult(positionFrom(fields.position), (position) => ({ id, step, position })),
      ),
    ),
  );
