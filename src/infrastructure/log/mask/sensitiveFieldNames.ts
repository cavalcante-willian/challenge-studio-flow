/**
 * Os nomes de campo cujo valor nunca vai ao log. A lista é fechada e escrita em minúsculas, sem
 * `-` nem `_`: `isSensitiveName` normaliza o nome antes de consultá-la, então `Authorization` e
 * `api_key` também são reconhecidos. Só reconhece o que está bem nomeado: `token`, e não `t`.
 */
export const sensitiveFieldNames: ReadonlySet<string> = new Set([
  'token',
  'password',
  'senha',
  'secret',
  'authorization',
  'cookie',
  'email',
  'apikey',
]);
