import { MASKED_VALUE } from '@/infrastructure/log/mask/MASKED_VALUE';
import { type SecretPattern } from '@/infrastructure/log/mask/SecretPattern';

/**
 * As formas conhecidas de segredo em texto: um cabeçalho `Bearer …`, um JWT (`eyJ….….…`) e uma
 * credencial na consulta de uma URL (`?token=…`, `&api_key=…`). É uma rede de segurança, e não uma
 * garantia: o que não tem uma destas formas passa, como `password=hunter2` solto no texto. Nenhuma
 * expressão tem repetição aninhada, e uma nova com repetição aninhada é recusada (ReDoS).
 */
export const knownSecretPatterns: readonly SecretPattern[] = [
  { pattern: /\bBearer\s+[\w.~+/=-]+/gi, replacement: MASKED_VALUE },
  { pattern: /\beyJ[\w-]+\.[\w-]+\.[\w-]+/g, replacement: MASKED_VALUE },
  {
    pattern: /([?&](?:access_token|refresh_token|token|api_key|apikey|password|secret)=)[^&\s]*/gi,
    replacement: `$1${MASKED_VALUE}`,
  },
];
