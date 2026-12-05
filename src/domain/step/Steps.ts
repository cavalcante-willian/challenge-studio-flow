import { type Step } from '@/domain/step/Step';

/**
 * As etapas de uma produção, **na ordem do fluxo**: a primeira é onde a cena nasce, e a seguinte
 * de cada uma é a única para onde a cena pode ir. Nunca é vazia, porque uma produção sem etapas
 * não tem onde pôr uma cena, e é isso que o tipo garante: quem a recebe não trata a lista vazia.
 */
export type Steps = readonly [Step, ...Step[]];
