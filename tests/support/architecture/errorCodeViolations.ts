import { type ErrorCodeEntry } from './errorCodeEntries';

const CODE_FORMAT = /^SFL-[A-Z]{3}-[A-Z]{3}-\d{3}$/;

const missing = ({ file, interfaceName }: ErrorCodeEntry): string =>
  `${file}: ${interfaceName} não declara \`code\` como texto literal`;

const malformed = ({ file, code }: ErrorCodeEntry): string =>
  `${file}: o código ${code} não segue SFL-<CAT>-<ÁREA>-<SEQ>`;

const formatOf = (entry: ErrorCodeEntry): string[] =>
  CODE_FORMAT.test(entry.code) ? [] : [malformed(entry)];

const formatViolation = (entry: ErrorCodeEntry): string[] =>
  entry.code === '' ? [missing(entry)] : formatOf(entry);

const repeated = (entries: readonly ErrorCodeEntry[]): string[] =>
  entries
    .filter(({ code }) => code !== '')
    .filter(({ code }, index, all) => all.findIndex((other) => other.code === code) !== index)
    .map(({ file, code }) => `${file}: o código ${code} já é usado por outro erro`);

/** Todo erro declara um código literal no formato `SFL-<CAT>-<ÁREA>-<SEQ>`, e nenhum se repete. */
export const errorCodeViolations = (entries: readonly ErrorCodeEntry[]): string[] => [
  ...entries.flatMap(formatViolation),
  ...repeated(entries),
];
