import { type DomainErrorShape } from '@/domain/errors/DomainErrorShape';

/** As mensagens de erro de cada campo, pelo nome do campo: o que a tela mostra junto a cada um. */
export type FieldErrors = DomainErrorShape['fieldErrors'];
