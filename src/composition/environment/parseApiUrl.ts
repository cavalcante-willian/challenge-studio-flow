import { isApiBaseUrl } from '@/composition/environment/rule/isApiBaseUrl';
import { type InvalidEnvironment } from '@/domain/errors/validation/InvalidEnvironment';
import { invalidEnvironmentError } from '@/domain/errors/validation/invalidEnvironmentError';
import { type Result } from '@/domain/result/Result';
import { requireThat } from '@/domain/rule/requireThat';

/**
 * Lê a base da API (`VITE_API_URL`): uma URL `http` ou `https`, ou `InvalidEnvironment`. Um valor
 * ausente chega como `undefined` e vira o texto `undefined`, que a regra recusa.
 */
export const parseApiUrl = (value: unknown): Result<string, InvalidEnvironment> =>
  requireThat(isApiBaseUrl, () => invalidEnvironmentError('VITE_API_URL'))(String(value));
