import { type IdSource } from '@/domain/ports/IdSource';

/**
 * Uma implementação de `IdSource` só para teste: devolve `<prefixo>-1`, `<prefixo>-2`… em ordem,
 * então o teste sabe qual identificador cada gesto recebe.
 */
export const idSourceFake = (prefix = 'action'): IdSource => {
  let count = 0;
  return {
    next: () => {
      count += 1;
      return `${prefix}-${count}`;
    },
  };
};
