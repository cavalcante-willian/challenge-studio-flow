import { type Production } from '@/domain/production/Production';
import { layoutCopy } from '@/presentation/layout/layoutCopy';

/**
 * O título da página do estúdio: o nome da produção que vale, e o nome da página enquanto não há
 * produção, por carregar, por ter falhado ou por o servidor não ter dado nenhuma.
 *
 * @param chosen - zero ou uma produção, a que vale agora
 * @returns o texto do `<h1>`
 */
export const studioHeadingOf = (chosen: readonly Production[]): string =>
  [...chosen.map(({ name }) => name), layoutCopy.studio].slice(0, 1).join('');
