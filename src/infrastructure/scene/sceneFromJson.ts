import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapResult } from '@/domain/result/mapResult';
import { type Scene } from '@/domain/scene/Scene';
import { recordFrom } from '@/infrastructure/json/recordFrom';
import { sceneBoardFrom } from '@/infrastructure/scene/sceneBoardFrom';
import { sceneDetailsFrom } from '@/infrastructure/scene/sceneDetailsFrom';
import { sceneStampsFrom } from '@/infrastructure/scene/sceneStampsFrom';

/**
 * A borda de entrada: lê o corpo, que chega como `unknown`, e só então o entrega como `Scene`. Um
 * campo obrigatório ausente ou de tipo errado é `MalformedResponse`, e um campo que o domínio não
 * conhece (`columnId`, `version`) é ignorado: nada interno vaza para o estado porque o servidor o
 * enviou. A descrição, a data, o local e os carimbos são opcionais, e ausentes valem o mesmo que
 * vazios.
 */
export const sceneFromJson = (body: unknown): Result<Scene, MalformedResponse> =>
  chainResult(recordFrom(body), (fields) =>
    chainResult(sceneBoardFrom(fields), (board) =>
      chainResult(sceneDetailsFrom(fields), (details) =>
        mapResult(sceneStampsFrom(fields), (stamps) => ({ ...board, ...details, ...stamps })),
      ),
    ),
  );
