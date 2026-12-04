import { type IdSource } from '@/domain/ports/IdSource';

/**
 * Uma fonte de identificadores de operação, que a tela usa para dar um nome a cada movimento
 * pendente: `prefixo-1`, `prefixo-2`, e assim por diante. Só precisa ser única dentro da tela, e
 * por isso é um contador, e não um adaptador. O contador mora aqui dentro, e cada fonte tem o seu.
 *
 * @param prefix - o começo de todo identificador
 */
export const counterIdSource = (prefix: string): IdSource => {
  let count = 0;
  return {
    next: () => {
      count += 1;
      return `${prefix}-${count}`;
    },
  };
};
