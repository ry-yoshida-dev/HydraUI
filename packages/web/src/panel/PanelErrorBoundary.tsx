import { Component, type ErrorInfo, type ReactNode } from "react";

import type { PanelErrorBoundaryProps } from "./PanelErrorBoundaryProps.js";

interface PanelErrorBoundaryState {
  readonly error: Error | undefined;
  readonly resetKey: unknown;
}

/**
 * Keeps a render failure inside the tree so the header, apply bar and host page keep working.
 */
export class PanelErrorBoundary extends Component<PanelErrorBoundaryProps, PanelErrorBoundaryState> {
  override state: PanelErrorBoundaryState = { error: undefined, resetKey: this.props.resetKey };

  static getDerivedStateFromError(error: Error): Partial<PanelErrorBoundaryState> {
    return { error };
  }

  static getDerivedStateFromProps(props: PanelErrorBoundaryProps, state: PanelErrorBoundaryState): Partial<PanelErrorBoundaryState> | null {
    return props.resetKey === state.resetKey ? null : { error: undefined, resetKey: props.resetKey };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("HydraUI failed to render the config", error, info.componentStack);
  }

  override render(): ReactNode {
    if (this.state.error === undefined) {
      return this.props.children;
    }
    return (
      <div className="hui-placeholder" role="alert">
        <span>{this.props.fallback}</span>
        <span className="hui-placeholder-detail">{this.state.error.message}</span>
      </div>
    );
  }
}
