import { type Rule } from '@/domain/rule/Rule';
import { type MoveRequest } from '@/domain/scene/rule/MoveRequest';

/** O destino é a própria etapa de origem: a cena só muda de lugar dentro da coluna. */
export const isSameStep: Rule<MoveRequest> = ({ from, to }) => from === to;
