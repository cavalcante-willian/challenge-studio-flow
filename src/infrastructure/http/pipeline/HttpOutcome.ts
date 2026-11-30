import { type Result } from '@/domain/result/Result';
import { type HttpFailure } from '@/infrastructure/http/contract/HttpFailure';

/** O desfecho de uma requisição: o corpo da resposta como `unknown`, ou a falha tipada. */
export type HttpOutcome = Promise<Result<unknown, HttpFailure>>;
