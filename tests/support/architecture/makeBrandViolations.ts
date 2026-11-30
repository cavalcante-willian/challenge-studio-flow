import { basename } from 'node:path';
import type ts from 'typescript';

import { importsOf } from './importsOf';

const MAKE_BRAND = '@/domain/value/makeBrand';

/** Uma função de criação é o arquivo `parse*` ou o `*Id` do próprio tipo. */
const isCreationFile = (fileName: string): boolean =>
  /^parse[A-Za-z]*\.tsx?$|Id\.tsx?$/.test(basename(fileName));

const usesMakeBrand = (source: ts.SourceFile): boolean => importsOf(source).includes(MAKE_BRAND);

const creationViolation = (fileName: string): string[] =>
  isCreationFile(fileName)
    ? []
    : [`${fileName}: makeBrand só pode ser usado numa função de criação (parse* ou *Id)`];

/** `makeBrand` só pode ser importado pela função que cria o próprio tipo (`parse*` ou `*Id`). */
export const makeBrandViolations = (fileName: string, source: ts.SourceFile): string[] =>
  usesMakeBrand(source) ? creationViolation(fileName) : [];
