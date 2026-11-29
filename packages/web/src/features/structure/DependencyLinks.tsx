import type { DependencyLink } from "@hydra-ui/core";
import { useId, type ReactElement } from "react";

import type { DependencyRole } from "@/domain/structure/DependencyRole.js";
import { linkCurve } from "@/domain/structure/linkCurve.js";
import type { NodeBox } from "@/domain/structure/NodeBox.js";
import type { DependencyLinksProps } from "./DependencyLinksProps.js";

const ARROW_KINDS = ["uses", "usedBy", "other"] as const;

/**
 * Arrows from each config to the configs it reads values from, drawn under the boxes of the map. Links of the chosen
 * config are drawn last, over the others.
 *
 * @returns The SVG layer.
 */
export function DependencyLinks({ links, boxes, roleOf }: DependencyLinksProps): ReactElement {
  const idPrefix: string = useId();
  const drawn = links
    .map((link: DependencyLink) => {
      const from: NodeBox | undefined = boxes.get(link.configPath);
      const to: NodeBox | undefined = boxes.get(link.targetConfigPath);
      const role: DependencyRole | undefined = roleOf(link);
      return from === undefined || to === undefined ? undefined : { link, path: linkCurve(from, to), kind: role ?? "other" };
    })
    .filter((item) => item !== undefined)
    .sort((first, second) => Number(first.kind !== "other") - Number(second.kind !== "other"));
  return (
    <svg className="hui-map-links" aria-hidden="true">
      <defs>
        {ARROW_KINDS.map((kind) => (
          <marker
            key={kind}
            id={`${idPrefix}-${kind}`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerUnits="userSpaceOnUse"
            markerWidth="9"
            markerHeight="9"
            orient="auto"
          >
            <path className="hui-map-arrow" data-kind={kind} d="M0 0 L10 5 L0 10 z" />
          </marker>
        ))}
      </defs>
      {drawn.map(({ link, path, kind }) => (
        <path
          key={`${link.configPath}\u0000${link.targetConfigPath}`}
          className="hui-map-link"
          data-kind={kind}
          d={path}
          markerEnd={`url(#${idPrefix}-${kind})`}
        />
      ))}
    </svg>
  );
}
