import type { Unsubscribe } from "./Unsubscribe.js";

/**
 * Ordered set of listeners notified with one payload. A listener that throws does not stop the others or the code
 * notifying them: its error is reported, by default rethrown on its own once the current work is done, the way a
 * browser reports an error thrown by an event listener.
 *
 * @typeParam TPayload - Value passed to every listener.
 */
export class ListenerSet<TPayload> {
  private readonly listeners: Set<(payload: TPayload) => void> = new Set();

  /**
   * @param reportError - Receives what a listener threw.
   */
  constructor(private readonly reportError: (error: unknown) => void = rethrowLater) {}

  /**
   * Register a listener.
   *
   * @param listener - Called on every {@link ListenerSet.notify}.
   * @returns A function removing the listener.
   */
  add(listener: (payload: TPayload) => void): Unsubscribe {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /**
   * Call every registered listener with the payload.
   *
   * @param payload - Value passed to the listeners.
   */
  notify(payload: TPayload): void {
    for (const listener of [...this.listeners]) {
      try {
        listener(payload);
      } catch (error: unknown) {
        this.reportError(error);
      }
    }
  }
}

function rethrowLater(error: unknown): void {
  queueMicrotask(() => {
    throw error instanceof Error ? error : new Error(String(error));
  });
}
