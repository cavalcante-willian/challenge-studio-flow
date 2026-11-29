import { type Brand } from '@/domain/value/Brand';

/**
 * Marca um valor já validado com o seu tipo. É o único ponto do projeto que usa asserção de tipo
 * para criar um valor de domínio, e só deve ser chamado pela função que cria o próprio tipo,
 * depois de conferir a regra dele.
 */
export const makeBrand = <T, B extends string>(value: T): Brand<T, B> => value as Brand<T, B>;
