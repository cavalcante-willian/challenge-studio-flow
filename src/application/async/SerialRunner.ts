/**
 * Quem roda tarefas em fila por chave: roda `task` depois de todas as tarefas anteriores da mesma
 * `key` terminarem, e devolve o que `task` devolver. Chaves diferentes não esperam umas pelas
 * outras.
 */
export type SerialRunner = <T>(key: string, task: () => Promise<T>) => Promise<T>;
