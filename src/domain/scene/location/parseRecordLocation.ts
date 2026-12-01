import { type InvalidRecordLocation } from '@/domain/errors/validation/InvalidRecordLocation';
import { invalidRecordLocationError } from '@/domain/errors/validation/invalidRecordLocationError';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { type RecordLocation } from '@/domain/scene/location/RecordLocation';
import { isRecordLocation } from '@/domain/scene/location/rule/isRecordLocation';
import { makeBrand } from '@/domain/value/makeBrand';

/**
 * O único ponto de criação de `RecordLocation`. O local é opcional, e o texto vazio é válido. Tira
 * os espaços das pontas uma vez e confere a regra; nada é removido do meio do texto.
 */
export const parseRecordLocation = (text: string): Result<RecordLocation, InvalidRecordLocation> =>
  mapResult(requireThat(isRecordLocation, invalidRecordLocationError)(text.trim()), (valid) =>
    makeBrand<string, 'RecordLocation'>(valid),
  );
