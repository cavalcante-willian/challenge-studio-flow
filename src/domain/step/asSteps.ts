import { type Step } from '@/domain/step/Step';
import { type Steps } from '@/domain/step/Steps';

/**
 * A lista como `Steps`, que não é vazia, ou nada quando ela é vazia. É uma lista de zero ou um
 * `Steps`, e por isso quem a usa não decide nada.
 *
 * @param steps - as etapas lidas
 * @returns zero ou um `Steps`
 */
export const asSteps = (steps: readonly Step[]): readonly Steps[] => {
  const [first, ...rest] = steps;
  return first === undefined ? [] : [[first, ...rest]];
};
