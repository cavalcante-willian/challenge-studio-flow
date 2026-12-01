import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type TotalCount } from '@/domain/page/TotalCount';
import { parseTotalCount } from '@/domain/page/parseTotalCount';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { fromAbsence } from '@/domain/result/fromAbsence';
import { mapError } from '@/domain/result/mapError';
import { countFrom } from '@/infrastructure/json/countFrom';

/**
 * Lê o total da lista a partir do cabeçalho de total. Um cabeçalho ausente, ou que não é um inteiro
 * não negativo, é `MalformedResponse`: sem o total, o contador da coluna mentiria.
 */
export const totalCountFrom = (header: string | null): Result<TotalCount, MalformedResponse> =>
  chainResult(
    chainResult(fromAbsence(header ?? undefined, malformedResponseError), countFrom),
    (count) => mapError(parseTotalCount(count), malformedResponseError),
  );
