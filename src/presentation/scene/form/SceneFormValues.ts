/**
 * O que a pessoa digitou no formulário da cena, tudo como texto, que é o que um campo dá. `step` é
 * a etapa escolhida, também como texto, porque é o `value` de uma opção. Quem lê o texto e o recusa
 * ou aceita é o domínio, e o formulário não sabe de regra.
 */
export interface SceneFormValues {
  readonly title: string;
  readonly description: string;
  readonly episode: string;
  readonly recordLocation: string;
  readonly step: string;
}
