import { type Rule } from '@/domain/rule/Rule';
import { type MoveRequest } from '@/domain/scene/rule/MoveRequest';
import { canMove } from '@/domain/step/canMove';

/** A regra do fluxo: o destino é a etapa seguinte à de origem, na lista da produção. */
export const isImmediateNextStep: Rule<MoveRequest> = ({ steps, from, to }) =>
  canMove(steps, from, to);
