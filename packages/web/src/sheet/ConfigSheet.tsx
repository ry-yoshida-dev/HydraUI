import type { ConfigField, ConfigGroup } from "@hydra-ui/core";
import { useMemo, useRef, type KeyboardEvent, type ReactElement } from "react";

import { SegmentedControl } from "../controls/SegmentedControl.js";
import { useActiveSection } from "../hooks/useActiveSection.js";
import { useReveal } from "../hooks/useReveal.js";
import { Icon } from "../icons/Icon.js";
import type { ConfigSheetProps } from "./ConfigSheetProps.js";
import { listSheetSections } from "./listSheetSections.js";
import { readGroupState } from "./readGroupState.js";
import { SectionBlock } from "./SectionBlock.js";
import { SectionNavigator } from "./SectionNavigator.js";
import { SHEET_SCOPES, type SheetScope } from "./SheetScope.js";
import type { SheetSection } from "./SheetSection.js";

/**
 * The composed config as one flat sheet of sections, each headed by its full path, beside a table of contents of the
 * section tree when the panel is wide enough. Every group and value sits on one line; the filter narrows the sheet by
 * path or option, to what differs from the defaults, or to what applying would change.
 *
 * @returns The sheet.
 */
export function ConfigSheet({
  draft,
  sections,
  looseGroups,
  changes,
  model,
  filterState,
  searchInput,
  reveal,
}: ConfigSheetProps): ReactElement {
  const { labels, selection } = model;
  const scroller = useRef<HTMLDivElement>(null);
  const { filter } = filterState;
  const needle: string = filter.query.trim().toLowerCase();

  const listed: readonly SheetSection[] = useMemo(() => {
    const isInScope = (isEdited: boolean, isPending: boolean): boolean =>
      filter.scope === "all" || (filter.scope === "edited" ? isEdited : isPending);
    return listSheetSections(
      sections,
      model.index.groupsBySection,
      looseGroups,
      (field: ConfigField) =>
        (needle === "" || field.path.toLowerCase().includes(needle)) &&
        isInScope(Object.hasOwn(selection.values, field.path), model.pendingFields.has(field.path)),
      (group: ConfigGroup) => {
        const state = readGroupState(group, selection, model.runningGroups);
        const isMatching: boolean =
          needle === "" || group.path.toLowerCase().includes(needle) || (state.chosen?.toLowerCase().includes(needle) ?? false);
        return isMatching && isInScope(state.isEdited, state.isPending);
      },
    );
  }, [sections, looseGroups, model, selection, needle, filter.scope]);
  const listedPaths: readonly string[] = useMemo(() => listed.map((section: SheetSection) => section.path), [listed]);

  useReveal(scroller, reveal);
  const activePath: string | undefined = useActiveSection(scroller, listed);

  const counts: Readonly<Record<SheetScope, number>> = {
    all: model.index.fields.size + draft.groups.length,
    edited: Object.keys(selection.groups).length + Object.keys(selection.values).length,
    pending: changes.length,
  };

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Escape" && filter.query !== "") {
      event.stopPropagation();
      filterState.setQuery("");
    }
  };

  return (
    <div className="hui-sheet">
      <div className="hui-toolbar">
        <label className="hui-search" data-tooltip={labels.filterShortcut}>
          <Icon name="search" />
          <input
            ref={searchInput}
            type="search"
            className="hui-input"
            value={filter.query}
            placeholder={labels.filter}
            aria-label={labels.filter}
            onChange={(event) => filterState.setQuery(event.target.value)}
            onKeyDown={onSearchKeyDown}
          />
        </label>
        <SegmentedControl
          label={labels.scope}
          value={filter.scope}
          onChange={(next: string) => filterState.setScope(SHEET_SCOPES.find((scope: SheetScope) => scope === next) ?? "all")}
          options={SHEET_SCOPES.map((scope: SheetScope) => ({
            value: scope,
            content: (
              <>
                {labels.scopes[scope]}
                <span className="hui-scope-count" data-scope={scope} data-zero={counts[scope] === 0}>
                  {counts[scope]}
                </span>
              </>
            ),
            label: `${labels.scopes[scope]} ${counts[scope]}`,
            tooltip: labels.scopeDescriptions[scope],
          }))}
        />
      </div>
      <div className="hui-sheet-body">
        <SectionNavigator sections={sections} listedPaths={listedPaths} activePath={activePath} model={model} />
        <div ref={scroller} className="hui-scroll">
          {listed.length === 0 ? (
            <div className="hui-empty">
              <span>
                {needle !== ""
                  ? labels.noMatch(filter.query.trim())
                  : filter.scope === "all"
                    ? labels.emptyConfig
                    : labels.emptyScopes[filter.scope]}
              </span>
              {(needle !== "" || filter.scope !== "all") && (
                <button type="button" className="hui-secondary" onClick={filterState.clear}>
                  {labels.clearFilter}
                </button>
              )}
            </div>
          ) : (
            listed.map((section: SheetSection) => <SectionBlock key={section.path} section={section} model={model} />)
          )}
        </div>
      </div>
    </div>
  );
}
