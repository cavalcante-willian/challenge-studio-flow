const keyOf = (file: string): string => file.toLowerCase();

const groupByKey = (files: readonly string[]): Map<string, string[]> =>
  files.reduce(
    (groups, file) => groups.set(keyOf(file), [...(groups.get(keyOf(file)) ?? []), file]),
    new Map<string, string[]>(),
  );

/**
 * Grupos de arquivos cujo caminho só difere na caixa das letras. Em macOS e Windows eles são o
 * mesmo arquivo, e o repositório não clona.
 */
export const caseCollisions = (files: readonly string[]): string[] =>
  [...groupByKey(files).values()]
    .filter((group) => group.length > 1)
    .map((group) => `só diferem na caixa: ${group.join(', ')}`);
