import { type Rule } from '@/domain/rule/Rule';
import { type DateCheck } from '@/domain/scene/rule/DateCheck';

/**
 * A data é hoje ou posterior. Compara como texto: com o formato fixo de `CalendarDate`, a ordem
 * alfabética é a cronológica, e nenhum `Date` entra no caminho.
 */
export const isNotInThePast: Rule<DateCheck> = ({ date, today }) => date >= today;
