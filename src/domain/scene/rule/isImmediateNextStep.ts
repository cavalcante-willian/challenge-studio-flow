import { type Rule } from '@/domain/rule/Rule';
import { type MoveRequest } from '@/domain/scene/rule/MoveRequest';
import { canMove } from '@/domain/step/canMove';

/** A regra do fluxo: o destino é a etapa imediatamente seguinte à de origem. */
export const isImmediateNextStep: Rule<MoveRequest> = ({ from, to }) => canMove(from, to);
