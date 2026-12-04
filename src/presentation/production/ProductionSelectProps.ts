import { type Production } from '@/domain/production/Production';

/** As props de um `ProductionSelect`. */
export interface ProductionSelectProps {
  /** As produções oferecidas, na ordem em que o servidor as deu. */
  readonly productions: readonly Production[];
  /** O id da produção que vale agora, ou o texto vazio quando não há nenhuma. */
  readonly value: string;
  /** Chamado com o id da produção que a pessoa escolheu. */
  readonly onChange: (id: string) => void;
}
