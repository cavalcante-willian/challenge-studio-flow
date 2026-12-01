import { type EnvironmentName } from '@/composition/environment/EnvironmentName';
import { sinksByEnvironment } from '@/composition/sinksByEnvironment';
import { type LogSink } from '@/infrastructure/log/contract/LogSink';

/** Devolve os destinos do ambiente: mudar de ambiente é mudar a tabela, e não este código. */
export const buildLogSinks = (environment: EnvironmentName): readonly LogSink[] =>
  sinksByEnvironment[environment];
