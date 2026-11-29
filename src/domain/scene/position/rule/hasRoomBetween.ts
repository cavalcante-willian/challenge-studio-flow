import { type Rule } from '@/domain/rule/Rule';
import { type PositionGap } from '@/domain/scene/position/PositionGap';

/** Cabe ao menos um inteiro entre os dois limites, sem repetir nenhum deles. */
export const hasRoomBetween: Rule<PositionGap> = ({ lower, upper }) => upper - lower >= 2;
