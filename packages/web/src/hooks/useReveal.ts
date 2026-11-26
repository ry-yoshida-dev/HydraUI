import { useEffect, type RefObject } from "react";

import type { RevealRequest } from "../sheet/RevealRequest.js";

const FLASH_CLASS: string = "hui-flash";

/**
 * Scroll the element a request names into view and flash it.
 *
 * @param container - Scrolling element holding the element.
 * @param request - Latest request.
 */
export function useReveal(container: RefObject<HTMLElement | null>, request: RevealRequest | undefined): void {
  useEffect(() => {
    if (request === undefined || container.current === null) {
      return undefined;
    }
    const target: Element | null = container.current.querySelector(`[data-reveal="${CSS.escape(request.key)}"]`);
    if (!(target instanceof HTMLElement)) {
      return undefined;
    }
    // A section heading sticks to the top of its section, so scroll the section itself to the top.
    const section: Element | null = target.matches("header") ? target.closest("section") : null;
    (section ?? target).scrollIntoView({ block: section === null ? "center" : "start", behavior: "smooth" });
    target.classList.remove(FLASH_CLASS);
    // Add the class in the next frame, so revealing the same element twice in a row restarts the animation.
    const frame: number = requestAnimationFrame(() => target.classList.add(FLASH_CLASS));
    return () => cancelAnimationFrame(frame);
  }, [container, request]);
}
