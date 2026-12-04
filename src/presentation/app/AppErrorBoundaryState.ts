/** O estado de um `AppErrorBoundary`: se a árvore que ele protege quebrou ao renderizar. */
export interface AppErrorBoundaryState {
  readonly failed: boolean;
}
