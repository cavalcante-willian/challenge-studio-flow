import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { type TotalCount } from '@/domain/page/TotalCount';
import { type Result } from '@/domain/result/Result';
import { type HttpSuccess } from '@/infrastructure/http/contract/HttpSuccess';
import { TOTAL_COUNT_HEADER } from '@/infrastructure/scene/TOTAL_COUNT_HEADER';
import { totalCountFrom } from '@/infrastructure/scene/totalCountFrom';

/**
 * Lê o total de cenas da resposta do pedido que só conta. O corpo, que traz uma cena, não é lido:
 * o que vale é o cabeçalho, e um cabeçalho ausente ou inválido é resposta malformada.
 *
 * @param success - a resposta de sucesso
 * @returns o total, ou `MalformedResponse`
 */
export const sceneTotalFrom = (success: HttpSuccess): Result<TotalCount, MalformedResponse> =>
  totalCountFrom(success.header(TOTAL_COUNT_HEADER));
