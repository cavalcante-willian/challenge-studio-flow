/**
 * Import que sobe de pasta (`../`) é proibido: o caminho pelo alias `@/` não depende de onde o
 * arquivo está.
 */
export const relativeParentViolations = (
  fileName: string,
  specifiers: readonly string[],
): string[] =>
  specifiers
    .filter((specifier) => specifier.startsWith('../'))
    .map((specifier) => `${fileName}: import relativo para fora da pasta (${specifier}); use @/`);
