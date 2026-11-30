import { type SceneNotFound } from '@/domain/errors/notFound/SceneNotFound';

/** Todos os erros de recurso que não existe mais. Um caso novo entra só nesta união. */
export type NotFoundError = SceneNotFound;
