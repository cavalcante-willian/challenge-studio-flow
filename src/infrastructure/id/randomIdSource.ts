import { type IdSource } from '@/domain/ports/IdSource';

/**
 * O adaptador de `IdSource` do navegador: um UUID v4 novo a cada chamada. Monta o UUID com
 * `crypto.getRandomValues`, e não com `crypto.randomUUID`, porque este só existe em contexto seguro
 * (HTTPS ou `localhost`): numa página servida por HTTP em outro endereço, como a de um celular na
 * mesma rede, ele não existe, e a aplicação nem subiria. As duas funções usam a mesma fonte de
 * números aleatórios do navegador.
 */
export const randomIdSource: IdSource = {
  next: () => {
    const hex = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
      byte.toString(16).padStart(2, '0'),
    ).join('');
    const variant = ((parseInt(hex.charAt(16), 16) & 0b0011) | 0b1000).toString(16);
    return [
      hex.slice(0, 8),
      hex.slice(8, 12),
      `4${hex.slice(13, 16)}`,
      `${variant}${hex.slice(17, 20)}`,
      hex.slice(20, 32),
    ].join('-');
  },
};
