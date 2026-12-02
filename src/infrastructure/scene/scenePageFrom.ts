import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapResult } from '@/domain/result/mapResult';
import { type ScenePage } from '@/domain/scene/page/ScenePage';
import { type HttpSuccess } from '@/infrastructure/http/contract/HttpSuccess';
import { TOTAL_COUNT_HEADER } from '@/infrastructure/scene/TOTAL_COUNT_HEADER';
import { scenesFromJson } from '@/infrastructure/scene/scenesFromJson';
import { totalCountFrom } from '@/infrastructure/scene/totalCountFrom';

/**
 * Lê a resposta de uma listagem como `ScenePage`: as cenas vêm do corpo, e o total, do cabeçalho
 * de total. Qualquer um dos dois inválido ou ausente é `MalformedResponse`.
 */
export const scenePageFrom = (success: HttpSuccess): Result<ScenePage, MalformedResponse> =>
  chainResult(scenesFromJson(success.body), (scenes) =>
    mapResult(totalCountFrom(success.header(TOTAL_COUNT_HEADER)), (total) => ({ scenes, total })),
  );
