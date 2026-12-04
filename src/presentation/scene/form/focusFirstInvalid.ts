/**
 * Leva o foco ao primeiro campo inválido do formulário, para quem usa o teclado ou o leitor de tela
 * cair onde precisa corrigir, em vez de ficar sem foco depois de um envio recusado. Sem formulário,
 * ou sem campo inválido, não faz nada.
 *
 * @param form - o formulário, que pode ainda não existir
 */
export const focusFirstInvalid = (form: HTMLFormElement | null): void => {
  const forms = form === null ? [] : [form];
  forms
    .flatMap((each) => Array.from(each.querySelectorAll<HTMLElement>('[aria-invalid="true"]')))
    .slice(0, 1)
    .forEach((invalid) => invalid.focus());
};
