import { type EnvironmentName } from '@/composition/environment/EnvironmentName';

/** A configuração de execução, já conferida: o que a composição precisa para montar o resto. */
export interface Environment {
  readonly name: EnvironmentName;
  /** A base da API, com a versão se houver (`VITE_API_URL`). */
  readonly apiUrl: string;
}
