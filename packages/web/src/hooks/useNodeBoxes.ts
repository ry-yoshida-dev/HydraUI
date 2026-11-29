import { useLayoutEffect, useState, type RefObject } from "react";

import type { NodeBox } from "../structure/NodeBox.js";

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
      setBoxes((previous: ReadonlyMap<string, NodeBox>) => (sameBoxes(previous, measured) ? previous : measured));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [container, layoutKey]);
  return boxes;
}

function sameBoxes(first: ReadonlyMap<string, NodeBox>, second: ReadonlyMap<string, NodeBox>): boolean {
  if (first.size !== second.size) {
    return false;
  }
  for (const [path, box] of second) {
    const other: NodeBox | undefined = first.get(path);
    if (
      other === undefined ||
      Math.abs(other.x - box.x) > 0.5 ||
      Math.abs(other.y - box.y) > 0.5 ||
      Math.abs(other.width - box.width) > 0.5 ||
      Math.abs(other.height - box.height) > 0.5
    ) {
      return false;
    }
  }
  return true;
}
