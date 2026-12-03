const TURNS = 10;

/**
 * Deixa rodar tudo o que já está pronto para rodar, sem esperar tempo nenhum: devolve depois de
 * algumas voltas da fila de microtarefas. Uma tarefa que espera uma promessa controlada à mão
 * continua esperando, e é isso que o teste observa.
 */
export const flushMicrotasks = async (): Promise<void> => {
  for (let turn = 0; turn < TURNS; turn += 1) {
    await Promise.resolve();
  }
};
