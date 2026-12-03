import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Junta classes de estilo. Valores falsos somem, e quando duas classes disputam a mesma propriedade
 * do Tailwind, a última vence.
 *
 * @param inputs - classes soltas, listas ou objetos de `clsx`
 * @returns o texto da classe, sem repetição nem conflito
 *
 * @example
 * cn('px-2 py-1', 'px-4'); // 'py-1 px-4'
 */
export const cn = (...inputs: readonly ClassValue[]): string => twMerge(clsx(inputs));
