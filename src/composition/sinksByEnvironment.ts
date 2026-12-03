import { type EnvironmentName } from '@/composition/environment/EnvironmentName';
import { type LogSink } from '@/infrastructure/log/contract/LogSink';
import { consoleLogSink } from '@/infrastructure/log/sink/consoleLogSink';

/**
 * Os destinos do log por ambiente. No desenvolvimento o console recebe tudo, inclusive o `debug`;
 * em produção, só o que é `warn` ou pior, para o console da pessoa não receber ruído, e o `debug`
 * nunca chega lá; nos testes nenhum, porque eles usam um registrador falso. Um ambiente novo no
 * tipo quebra o build aqui.
 */
export const sinksByEnvironment: Record<EnvironmentName, readonly LogSink[]> = {
  development: [consoleLogSink('debug')],
  production: [consoleLogSink('warn')],
  test: [],
};
