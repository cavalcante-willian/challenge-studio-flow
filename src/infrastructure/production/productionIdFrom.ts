import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { parseProductionId } from '@/domain/production/id/parseProductionId';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapError } from '@/domain/result/mapError';
import { textFrom } from '@/infrastructure/json/textFrom';

/** Lê o `id` do JSON como `ProductionId`: texto não vazio, ou `MalformedResponse`. */
export const productionIdFrom = (value: unknown): Result<ProductionId, MalformedResponse> =>
  chainResult(textFrom(value), (text) => mapError(parseProductionId(text), malformedResponseError));
