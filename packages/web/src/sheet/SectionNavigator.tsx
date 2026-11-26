import type { ConfigGroup, FlatSection } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { countEditsUnder } from "./countEditsUnder.js";
import { readGroupState } from "./readGroupState.js";
import type { SectionNavigatorProps } from "./SectionNavigatorProps.js";

/**
 * Table of contents of the sheet: the section tree, indented by depth, with the option of each group merged into a
 * section and a mark on sections holding edits. The section at the top of the sheet and those holding it are
 * highlighted, and choosing a section scrolls the sheet to it.
 *
 * @returns The navigator.
 */
export function SectionNavigator({ sections, listedPaths, activePath, model }: SectionNavigatorProps): ReactElement {
  const { labels } = model;
  const isUnder = (path: string, candidate: string): boolean => candidate === path || candidate.startsWith(`${path}.`);
  const entries: readonly FlatSection[] = sections.filter(
    (flat: FlatSection) => flat.section.path !== "" && listedPaths.some((listed: string) => isUnder(flat.section.path, listed)),
  );
  return (
    <nav className="hui-navigator" aria-label={labels.sections}>
      <ul>
        {entries.map((flat: FlatSection) => {
          const path: string = flat.section.path;
          const group: ConfigGroup | undefined = model.index.groupsBySection.get(path);
          const option: string | null | undefined =
            group === undefined ? undefined : readGroupState(group, model.selection, model.runningGroups).chosen;
          const target: string | undefined = listedPaths.find((listed: string) => isUnder(path, listed));
          const isActive: boolean = activePath === path;
          const isHoldingActive: boolean = activePath !== undefined && activePath.startsWith(`${path}.`);
          const hasEdits: boolean = countEditsUnder(model.selection, path) > 0;
          return (
            <li key={path}>
              <button
                type="button"
                className="hui-nav-entry"
                style={{ paddingInlineStart: `${(flat.depth - 1) * 12 + 10}px` }}
                aria-current={isActive ? "location" : undefined}
                data-holding={isHoldingActive}
                data-edited={hasEdits}
                data-tooltip={path}
                onClick={() => model.onJump(target ?? path)}
              >
                <span className="hui-nav-key">{flat.section.key}</span>
                {option !== undefined && <span className="hui-nav-option">{option ?? labels.none}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
