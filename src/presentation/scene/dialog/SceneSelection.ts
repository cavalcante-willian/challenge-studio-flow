import { type SceneId } from '@/domain/scene/id/SceneId';

/**
 * O que a pessoa pediu para abrir no diálogo: nada, uma cena que já existe, ou a criação de uma
 * nova. A ausência é um valor, e o diálogo é derivado desta seleção: abrir é escolher, e fechar é
 * não escolher nada. Não há um diálogo por cena.
 */
export type SceneSelection =
  | { readonly kind: 'none' }
  | { readonly kind: 'existing'; readonly sceneId: SceneId }
  | { readonly kind: 'creating' };
