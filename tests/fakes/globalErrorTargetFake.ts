import { type GlobalErrorTarget } from '@/infrastructure/browser/GlobalErrorTarget';

/**
 * Uma janela de mentira, só para teste: não entrega evento nenhum, e guarda os tipos de evento que
 * alguém passou a ouvir, na ordem, para o teste conferir o que foi instalado.
 */
export const globalErrorTargetFake = (): GlobalErrorTarget & {
  readonly listened: readonly string[];
} => {
  const listened: string[] = [];
  return {
    listened,
    addEventListener: (type: string): void => {
      listened.push(type);
    },
  };
};
