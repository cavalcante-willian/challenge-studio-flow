import { type SceneChanges } from '@/domain/scene/edit/SceneChanges';

/**
 * O corpo do `PATCH` que grava a edição de uma cena: só os campos que a pessoa mudou e o carimbo da
 * atualização, porque editar também é atualizar. Nunca a cena inteira, nem a etapa, a posição ou o
 * carimbo de criação: reenviar um campo velho do estado local sobrescreveria o que outra pessoa
 * alterou.
 *
 * Todo campo vai como **texto**, como o contrato o guarda: o episódio é o número `2` no domínio e
 * `"2"` no JSON.
 */
export type SceneEditPayload = {
  readonly [Field in keyof SceneChanges]: string;
} & {
  /** O instante da atualização, em texto ISO-8601 UTC. */
  readonly updatedAt: string;
};
