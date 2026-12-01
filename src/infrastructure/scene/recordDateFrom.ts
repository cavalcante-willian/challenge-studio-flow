import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapError } from '@/domain/result/mapError';
import { type RecordDate } from '@/domain/scene/recordDate/RecordDate';
import { parseRecordDate } from '@/domain/scene/recordDate/parseRecordDate';
import { optionalTextFrom } from '@/infrastructure/json/optionalTextFrom';

/**
 * Lê a `recordDate` do JSON como `RecordDate`. Ausente, `null` e texto vazio são a cena sem data;
 * um texto que não é uma data de calendário, ou outro tipo, é `MalformedResponse`.
 */
export const recordDateFrom = (value: unknown): Result<RecordDate, MalformedResponse> =>
  chainResult(optionalTextFrom(value), (text) =>
    mapError(parseRecordDate(text), malformedResponseError),
  );
