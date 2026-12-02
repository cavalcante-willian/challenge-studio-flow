import { type Result } from '@/domain/result/Result';
import { type HttpFailure } from '@/infrastructure/http/contract/HttpFailure';
import { type HttpSuccess } from '@/infrastructure/http/contract/HttpSuccess';

/** O desfecho de uma requisição: a resposta de sucesso, com o corpo como `unknown`, ou a falha. */
export type HttpOutcome = Promise<Result<HttpSuccess, HttpFailure>>;
