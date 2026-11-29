import { type Position } from '@/domain/scene/position/Position';
import { makeBrand } from '@/domain/value/makeBrand';

/** Uma posição para os testes; o número precisa já ser um inteiro não negativo. */
export const aPosition = (value: number): Position => makeBrand<number, 'Position'>(value);
