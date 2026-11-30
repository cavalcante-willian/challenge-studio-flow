/** O valor é um objeto simples (`{}`), e não `null`, lista, texto ou número. */
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  Object.prototype.toString.call(value) === '[object Object]';
