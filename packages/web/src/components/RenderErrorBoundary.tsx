import { Component, type ErrorInfo, type ReactNode } from "react";

import type { RenderErrorBoundaryProps } from "./RenderErrorBoundaryProps.js";

interface RenderErrorBoundaryState {
  readonly error: Error | undefined;
  readonly resetKey: unknown;
}

/**
 * Keeps a render failure inside the tree so the rest of the part and the host page keep working.
 */
export class RenderErrorBoundary extends Component<RenderErrorBoundaryProps, RenderErrorBoundaryState> {
  override state: RenderErrorBoundaryState = { error: undefined, resetKey: this.props.resetKey };

  static getDerivedStateFromError(error: Error): Partial<RenderErrorBoundaryState> {
    return { error };
  }

  static getDerivedStateFromProps(
    props: RenderErrorBoundaryProps,
    state: RenderErrorBoundaryState,
  ): Partial<RenderErrorBoundaryState> | null {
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
