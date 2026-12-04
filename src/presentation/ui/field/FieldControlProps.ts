/**
 * O que o `Field` entrega ao controle que envolve, já ligado: o `id` que o `<label htmlFor>`
 * aponta, os erros que o descrevem e se ele está inválido. O controle só os repassa ao elemento.
 */
export interface FieldControlProps {
  readonly id: string;
  /** Os `id` das mensagens de erro do campo, separados por espaço; ausente quando não há erro. */
  readonly 'aria-describedby': string | undefined;
  readonly 'aria-invalid': boolean;
}
