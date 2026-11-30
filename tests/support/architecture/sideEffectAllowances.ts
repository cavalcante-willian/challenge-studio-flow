/**
 * Onde cada efeito colateral pode aparecer, pelo começo do caminho relativo a `src/`. Quem lê o
 * relógio, a rede, o armazenamento ou o console é a infraestrutura; o `fetch` também passa pela
 * composição, que o entrega ao cliente por parâmetro. Todo o resto do código é puro e recebe o que
 * precisa por parâmetro ou por porta.
 */
export const SIDE_EFFECT_ALLOWANCES: ReadonlyMap<string, readonly string[]> = new Map([
  ['console', ['infrastructure/log/']],
  ['fetch', ['infrastructure/', 'composition/']],
  ['localStorage', ['infrastructure/']],
  ['sessionStorage', ['infrastructure/']],
  ['Date', ['infrastructure/']],
  ['performance', ['infrastructure/']],
]);

/** Onde `import.meta` (o ambiente de build) pode ser lido: só a composição. */
export const IMPORT_META_PREFIX = 'composition/';

/** Onde se captura exceção com `try/catch`: só a infraestrutura converte o que o ambiente lança. */
export const TRY_CATCH_PREFIX = 'infrastructure/';
