import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { isDigitsOnly } from '@/infrastructure/json/rule/isDigitsOnly';

/**
 * Lê um texto de algarismos, como o de um cabeçalho, como o número que ele escreve, ou
 * `MalformedResponse`. O texto vazio, o com sinal, o com ponto e o em notação científica são
 * recusados: `Number("")` seria zero, e um total que não foi enviado não pode virar zero.
 */
export const countFrom = (text: string): Result<number, MalformedResponse> =>
  mapResult(requireThat(isDigitsOnly, malformedResponseError)(text), Number);
