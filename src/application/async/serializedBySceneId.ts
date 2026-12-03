import { type SerialRunner } from '@/application/async/SerialRunner';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Faz um caso de uso de escrita passar pela fila, com o id da cena do pedido como chave: duas
 * escritas da mesma cena, sejam elas do mesmo caso de uso ou de casos de uso diferentes que
 * receberam a mesma `serial`, rodam uma por vez, e cenas diferentes não esperam umas pelas outras.
 *
 * @remarks
 * A tarefa só começa quando chega a vez dela, e é aí que o caso de uso lê o relógio e grava: o
 * carimbo da atualização é o do instante em que a escrita sai, e não o de quando foi pedida.
 */
export const serializedBySceneId =
  <Command extends { readonly scene: Scene }, Outcome>(
    serial: SerialRunner,
    useCase: (command: Command) => Promise<Outcome>,
  ): ((command: Command) => Promise<Outcome>) =>
  (command) =>
    serial(command.scene.id, () => useCase(command));
