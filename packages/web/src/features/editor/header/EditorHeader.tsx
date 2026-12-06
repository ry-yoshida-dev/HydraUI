import { useMemo, type ReactElement } from "react";

import { IconButton } from "@/components/IconButton.js";
import { PopupMenu } from "@/components/PopupMenu.js";
import { SegmentedControl } from "@/components/SegmentedControl.js";
import type { SegmentOption } from "@/components/SegmentOption.js";
import { Icon } from "@/components/icons/Icon.js";
import type { FilePathParts } from "@/domain/files/FilePathParts.js";
import { splitFilePath } from "@/domain/files/splitFilePath.js";
import type { LevelAncestor } from "@/domain/levels/LevelAncestor.js";
import { levelAncestorsOf } from "@/domain/levels/levelAncestorsOf.js";
import type { EditorHeaderProps } from "./EditorHeaderProps.js";
import { SaveStatus } from "./SaveStatus.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import { useLabels } from "@/state/useLabels.js";

/**
 * Head of the editor: the file or key shown, the ways back, how saving goes, deleting the checked keys, the file's
 * explanation and the switch between the form and the YAML. The back button stays, disabled, where there is nowhere to
 * go back to, so the title does not move.
 *
 * @returns The header.
 */
export function EditorHeader({
  path,
  level,
  isInUse,
  view,
  onViewChange,
  onNavigate,
  checkedCount,
  onDelete,
  deleteDisabledReason,
  docButton,
  returnTo,
  saveProgress,
}: EditorHeaderProps): ReactElement {
  const labels: ExplorerLabels = useLabels();
  const { folder, name: fileName }: FilePathParts = splitFilePath(path);
  const title: string = level.at(-1) ?? fileName;
  const ancestors: readonly LevelAncestor[] = useMemo(() => levelAncestorsOf(fileName, level), [fileName, level]);
  const parent: LevelAncestor | undefined = level.length === 0 ? undefined : ancestors.at(-1);
  const views: readonly SegmentOption[] = useMemo(
    () => [
      { value: "form", content: labels.formView, label: labels.formView, tooltip: labels.formViewDescription },
      { value: "text", content: labels.textView, label: labels.textView, tooltip: labels.textViewDescription },
    ],
    [labels],
  );
  const goTo = (value: string): void => {
    const ancestor: LevelAncestor | undefined = ancestors.find((candidate: LevelAncestor) => candidate.value === value);
    if (ancestor !== undefined) {
      onNavigate(ancestor.level);
    }
  };

  return (
    <header className="hui-editor-header">
      <div className="hui-editor-title-row">
        {parent !== undefined ? (
          <IconButton icon="back" label={labels.back(parent.text)} onClick={() => onNavigate(parent.level)} />
        ) : returnTo !== undefined ? (
          <IconButton icon="back" label={labels.back(splitFilePath(returnTo.path).name)} onClick={returnTo.onReturn} />
        ) : (
          // Kept in place, disabled, so the title does not move when there comes to be somewhere to go back to.
          <IconButton icon="back" label={labels.nothingToGoBackTo} onClick={() => undefined} isDisabled />
        )}
        {parent === undefined ? (
          <span className="hui-editor-title" data-tooltip={path}>
            {title}
          </span>
        ) : (
          <PopupMenu
            trigger={
              <>
                <span className="hui-editor-title">{title}</span>
                <Icon name="chevronDown" />
              </>
            }
            label={labels.jumpTo(title)}
            items={ancestors}
            onSelect={goTo}
          />
        )}
        {isInUse === false ? <span className="hui-file-badge">{labels.unused}</span> : null}
        <span className="hui-editor-spacer" />
        <SaveStatus progress={saveProgress} />
        {docButton}
        {checkedCount === undefined ? null : (
          <IconButton
            icon="discard"
            label={labels.deleteSelected(checkedCount)}
            tooltip={deleteDisabledReason === undefined ? undefined : `${labels.deleteSelected(checkedCount)}\n${deleteDisabledReason}`}
            onClick={onDelete}
            isDisabled={checkedCount === 0 || deleteDisabledReason !== undefined}
          />
        )}
        <SegmentedControl
          options={views}
          value={view}
          onChange={(value: string) => onViewChange(value === "text" ? "text" : "form")}
          label={labels.editorView}
        />
      </div>
      {/* A file at the top of the config folder has no folder to show: its name is the title already. */}
      {level.length === 0 && folder === "" ? null : <div className="hui-editor-path">{level.length === 0 ? folder : level.join(".")}</div>}
    </header>
  );
}
