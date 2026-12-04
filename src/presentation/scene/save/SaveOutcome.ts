import { type FieldErrors } from '@/domain/validation/FieldErrors';

/**
 * Como terminou um envio do formulário da cena: gravou, o domínio recusou algum campo, ou uma
 * gravação falhou, com a mensagem do erro, em português. Recusar campos não é falha do sistema, e
 * por isso os dois são casos diferentes.
 */
export type SaveOutcome =
  | { readonly kind: 'saved' }
  | { readonly kind: 'invalid'; readonly fieldErrors: FieldErrors }
  | { readonly kind: 'failed'; readonly message: string };
