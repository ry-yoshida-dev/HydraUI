import type { ConfigField, ConfigGroup, SectionSummary } from "@hydra-ui/core";
import type { ReactElement } from "react";

import { IconButton } from "../controls/IconButton.js";
import { Icon } from "../icons/Icon.js";
import { countEditsUnder } from "./countEditsUnder.js";
import { FieldRow } from "./FieldRow.js";
import { GroupRow } from "./GroupRow.js";
import { GroupSelect } from "./GroupSelect.js";
import type { SectionBlockProps } from "./SectionBlockProps.js";
import { groupRevealKey } from "./RevealRequest.js";
import { shortTarget } from "./shortTarget.js";

/**
 * One section of the sheet: a heading that stays on top while its rows scroll by, telling the full path with links to
 * the sections above, the option of the config group filling the section and the class it instantiates, then the
 * groups without a section of their own that are listed here and the section's own values.
 *
 * @returns The section.
 */
export function SectionBlock({ section, model }: SectionBlockProps): ReactElement {
  const { labels } = model;
  const summary: SectionSummary | undefined = model.index.sections.get(section.path);
  const editCount: number = countEditsUnder(model.selection, section.path);
  const ownGroup: ConfigGroup | undefined = model.index.groupsBySection.get(section.path);
  return (
    <section className="hui-section" data-section={section.path} aria-label={section.path === "" ? labels.topLevel : section.path}>
      <header className="hui-section-header" data-reveal={section.path === "" ? undefined : section.path}>
        <span className="hui-breadcrumb">
          {section.ancestors.map((ancestor: string) => (
            <span key={ancestor} className="hui-crumb">
              <button
                type="button"
                className="hui-crumb-link"
                data-tooltip={labels.goToSection(ancestor)}
                onClick={() => model.onJump(ancestor)}
              >
                {ancestor.slice(ancestor.lastIndexOf(".") + 1)}
              </button>
              <span className="hui-crumb-separator" aria-hidden="true">
                /
              </span>
            </span>
          ))}
          <h3 className="hui-section-title">{section.path === "" ? labels.topLevel : section.key}</h3>
        </span>
        {ownGroup !== undefined && (
          <span
            className="hui-section-group"
            data-tooltip={labels.groupDescription(ownGroup.path)}
            data-reveal={groupRevealKey(ownGroup.path)}
          >
            <Icon name="group" />
            <GroupSelect group={ownGroup} model={model} />
          </span>
        )}
        {summary?.target !== undefined && (
          <span className="hui-target" data-tooltip={labels.target(summary.target)}>
            {shortTarget(summary.target)}
            {summary.isPartial && <span className="hui-partial">{labels.partial}</span>}
          </span>
        )}
        <span className="hui-grow" />
        {editCount > 0 && <span className="hui-edit-count">{labels.editedCount(editCount)}</span>}
        {section.path !== "" && (
          <IconButton
            icon="reset"
            isSmall
            label={labels.resetSection(section.path)}
            isDisabled={editCount === 0}
            onClick={() => model.onResetSection(section.path)}
          />
        )}
      </header>
      <div className="hui-rows">
        {section.groups
          .filter((group: ConfigGroup) => group !== ownGroup)
          .map((group: ConfigGroup) => (
            <GroupRow key={group.path} group={group} model={model} />
          ))}
        {section.fields.map((field: ConfigField) => (
          <FieldRow key={field.path} field={field} model={model} />
        ))}
      </div>
    </section>
  );
}
