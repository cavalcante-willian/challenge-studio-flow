import { type InvalidInstant } from '@/domain/errors/validation/InvalidInstant';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { success } from '@/domain/result/success';
import { type Stamp } from '@/domain/scene/stamp/Stamp';
import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';
import { unrecordedStamp } from '@/domain/scene/stamp/unrecordedStamp';
import { parseInstant } from '@/domain/time/instant/parseInstant';

/**
 * Lê um carimbo que veio de fora: o texto vazio é a cena nunca carimbada, e qualquer outro texto
 * precisa ser um instante (`InvalidInstant` se não é). Não tira os espaços: o carimbo é do
 * sistema, e um texto com espaço nas pontas não foi escrito por ele.
 */
export const parseStamp = (text: string): Result<Stamp, InvalidInstant> => {
  if (text === '') return success<Stamp, InvalidInstant>(unrecordedStamp);
  return mapResult(parseInstant(text), recordedStamp);
};
