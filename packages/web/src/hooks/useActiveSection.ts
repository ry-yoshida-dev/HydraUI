import { useEffect, useState, type RefObject } from "react";

// How far below the top edge a section may start and still count as the one at the top.
const TOP_TOLERANCE = 12;

/**
 * Path of the section at the top of a scrolling list of sections marked with `data-section`, followed as it scrolls.
 *
 * @param container - Scrolling element holding the sections.
 * @param contentKey - Value changing whenever the sections change, so the answer is computed again.
 * @returns The section path, or undefined while nothing is listed.
 */
export function useActiveSection(container: RefObject<HTMLElement | null>, contentKey: unknown): string | undefined {
  const [activePath, setActivePath] = useState<string | undefined>(undefined);
  useEffect(() => {
    const scroller: HTMLElement | null = container.current;
    if (scroller === null) {
      return undefined;
    }
    let frame: number | undefined;
    const measure = (): void => {
      frame = undefined;
      const top: number = scroller.getBoundingClientRect().top + TOP_TOLERANCE;
      let found: string | undefined;
      for (const element of scroller.querySelectorAll<HTMLElement>("[data-section]")) {
        if (element.getBoundingClientRect().top > top) {
          break;
        }
        found = element.dataset["section"];
      }
      setActivePath(found ?? scroller.querySelector<HTMLElement>("[data-section]")?.dataset["section"]);
    };
    const onScroll = (): void => {
      frame ??= requestAnimationFrame(measure);
    };
    measure();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
    };
  }, [container, contentKey]);
  return activePath;
}
