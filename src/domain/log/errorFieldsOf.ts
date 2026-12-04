import { type LogField } from '@/domain/log/LogField';
import { logFieldOf } from '@/domain/log/logFieldOf';

/**
 * Os campos de log de algo que foi lançado e que ninguém previu. Um `Error` vira o nome, a mensagem
 * e a pilha, cada um no seu campo; qualquer outro valor, que o JavaScript também deixa lançar, vira
 * um campo só, e o registrador o mascara ou o omite como faz com todo valor.
 *
 * @param thrown - o que foi lançado ou o motivo da promessa rejeitada
 * @returns os campos, para o evento de log
 */
export const errorFieldsOf = (thrown: unknown): readonly LogField[] =>
  thrown instanceof Error
    ? [
        logFieldOf('errorName', thrown.name),
        logFieldOf('errorMessage', thrown.message),
        logFieldOf('stack', thrown.stack),
      ]
    : [logFieldOf('thrown', thrown)];
