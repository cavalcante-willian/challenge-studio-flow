import { type Scene } from '@/domain/scene/Scene';

/**
 * O que o diálogo mostra, já decidido: fechado, editando uma cena, que é a que o quadro tem agora,
 * e não uma cópia de quando abriu, ou criando uma cena nova.
 */
export type SceneDialogView =
  | { readonly kind: 'closed' }
  | { readonly kind: 'editing'; readonly scene: Scene }
  | { readonly kind: 'creating' };
