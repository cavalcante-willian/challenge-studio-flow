import { type FieldErrors } from '@/domain/validation/FieldErrors';

/**
 * O que o diálogo diz da última tentativa de enviar: os erros de campo que o domínio recusou, a
 * mensagem de uma gravação que falhou e se há uma gravação em andamento. Estes três, e não um
 * booleano para cada situação, descrevem o que a tela mostra.
 */
export interface DialogFeedback {
  readonly fieldErrors: FieldErrors;
  readonly messages: readonly string[];
  readonly saving: boolean;
}
