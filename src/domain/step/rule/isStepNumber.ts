import { type Rule } from '@/domain/rule/Rule';

/** O número serve como id de etapa: um inteiro de 1 em diante. */
export const isStepNumber: Rule<number> = (value) => Number.isInteger(value) && value >= 1;
