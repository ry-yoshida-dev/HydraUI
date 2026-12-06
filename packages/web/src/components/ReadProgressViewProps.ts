import type { ReactNode } from "react";

import type { ReadProgress } from "@/domain/files/ReadProgress.js";

/**
 * Props of {@link ReadProgressView}.
 */
export interface ReadProgressViewProps<T> {
  readonly progress: ReadProgress<T>;
  /** Said while the read has not finished. */
  readonly loadingText: string;
  /** Said when the read failed, given the server's message. */
  readonly failedText: (message: string) => string;
  /** Class of the line saying either. */
  readonly className: string;
  /** What is shown once read. */
  readonly children: (value: T) => ReactNode;
}
