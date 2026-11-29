import { type NoRoomForPosition } from '@/domain/errors/ruleViolation/NoRoomForPosition';

/** Cria o erro de posição sem espaço entre as vizinhas. */
export const noRoomForPositionError = (): NoRoomForPosition => ({
  category: 'rule-violation',
  kind: 'no-room-for-position',
  code: 'SFL-REG-POS-001',
  message: 'Não foi possível reordenar a cena agora. Tente de novo.',
  fieldErrors: {},
});
