import { Component, type ReactNode } from 'react';

import { errorFieldsOf } from '@/domain/log/errorFieldsOf';
import { logAt } from '@/domain/log/logAt';
import { type AppErrorBoundaryProps } from '@/presentation/app/AppErrorBoundaryProps';
import { type AppErrorBoundaryState } from '@/presentation/app/AppErrorBoundaryState';
import { RecoveryScreen } from '@/presentation/app/RecoveryScreen';

/**
 * O limite de erro da aplicação: se algo da árvore lança ao renderizar, mostra a tela de
 * recuperação no lugar dela e registra o erro. É a única classe do projeto, porque o React só
 * captura erro de renderização por `getDerivedStateFromError`, que não tem equivalente em função.
 * Não tem regra: o que decide é o React, e o que faz é mostrar a tela e registrar. Não cobre o erro
 * de um tratador de evento nem o de uma promessa, que chegam à captura global.
 */
export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  override state: AppErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { failed: true };
  }

  override componentDidCatch(thrown: unknown): void {
    logAt(this.props.log, 'critical', 'app.render_error', ...errorFieldsOf(thrown));
  }

  override render(): ReactNode {
    return this.state.failed ? <RecoveryScreen /> : this.props.children;
  }
}
