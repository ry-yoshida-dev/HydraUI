import type { ReactNode } from "react";

/**
 * Props of {@link RenderErrorBoundary}.
 */
export interface RenderErrorBoundaryProps {
  /** Text shown in place of the content that failed. */
  readonly fallback: string;
  /** Rendering again is tried whenever this changes, such as with every new document. */
  readonly resetKey: unknown;
  readonly children: ReactNode;
}
