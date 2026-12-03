import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { requireThat } from '@/domain/rule/requireThat';
import { isNonBlankText } from '@/domain/text/rule/isNonBlankText';
import { textFrom } from '@/infrastructure/json/textFrom';

/** Lê o `name` do JSON: texto com algum caractere que não é espaço, ou `MalformedResponse`. */
export const productionNameFrom = (value: unknown): Result<string, MalformedResponse> =>
  chainResult(textFrom(value), requireThat(isNonBlankText, malformedResponseError));
