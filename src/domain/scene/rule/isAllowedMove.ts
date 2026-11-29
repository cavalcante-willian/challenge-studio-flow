import { type Rule } from '@/domain/rule/Rule';
import { anyOf } from '@/domain/rule/anyOf';
import { type MoveRequest } from '@/domain/scene/rule/MoveRequest';
import { isImmediateNextStep } from '@/domain/scene/rule/isImmediateNextStep';
import { isSameStep } from '@/domain/scene/rule/isSameStep';

/** O movimento que o fluxo permite: ficar na mesma etapa, ou avançar para a seguinte. */
export const isAllowedMove: Rule<MoveRequest> = anyOf([isSameStep, isImmediateNextStep]);
