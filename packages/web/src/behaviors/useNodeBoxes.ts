import { useLayoutEffect, useState, type RefObject } from "react";

import { isSameLayout } from "@/domain/structure/isSameLayout.js";
import type { NodeBox } from "@/domain/structure/NodeBox.js";

/**
 * Boxes of the elements carrying `data-config-path` inside a container, relative to the container and unaffected by
 * any zoom applied to it. Measured again whenever the container is resized or `layoutKey` changes.
 *
 * @param container - Element the boxes are measured in.
 * @param layoutKey - Value that changes whenever the elements may have moved, such as the configs drawn.
 * @returns Each config path's box; the first element wins when a path appears twice.
 */
export function useNodeBoxes(container: RefObject<HTMLElement | null>, layoutKey: unknown): ReadonlyMap<string, NodeBox> {
  const [boxes, setBoxes] = useState<ReadonlyMap<string, NodeBox>>(new Map());
  useLayoutEffect(() => {
    const element: HTMLElement | null = container.current;
    if (element === null) {
      return undefined;
    }
    const measure = (): void => {
      const bounds: DOMRect = element.getBoundingClientRect();
      // The container may be zoomed by a transform; its layout width tells the zoom factor.
      const scale: number = element.offsetWidth > 0 ? bounds.width / element.offsetWidth : 1;
      const measured = new Map<string, NodeBox>();
      for (const node of element.querySelectorAll<HTMLElement>("[data-config-path]")) {
        const path: string | undefined = node.dataset["configPath"];
        if (path === undefined || measured.has(path)) {
          continue;
        }
        const rect: DOMRect = node.getBoundingClientRect();
        measured.set(path, {
          x: (rect.left - bounds.left) / scale,
          y: (rect.top - bounds.top) / scale,
          width: rect.width / scale,
          height: rect.height / scale,
        });
      }
      setBoxes((previous: ReadonlyMap<string, NodeBox>) => (isSameLayout(previous, measured) ? previous : measured));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [container, layoutKey]);
  return boxes;
}
