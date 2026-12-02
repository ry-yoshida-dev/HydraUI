import { useMemo, type ReactElement } from "react";

import { IconButton } from "@/components/IconButton.js";
import type { MenuItem } from "@/components/MenuItem.js";
import { PopupMenu } from "@/components/PopupMenu.js";
import { SegmentedControl } from "@/components/SegmentedControl.js";
import type { SegmentOption } from "@/components/SegmentOption.js";
import { Icon } from "@/components/icons/Icon.js";
import type { FilePathParts } from "@/domain/files/FilePathParts.js";
import { splitFilePath } from "@/domain/files/splitFilePath.js";
import type { EditorHeaderProps } from "./EditorHeaderProps.js";

/**
 * Head of the editor. At the top of the file it names the file and its folder; inside a nested key it offers a button
 * back one level, and the key's name opens a menu of every level above, to go back several at once. It also holds the
 * button deleting the checked keys, the button opening the file's explanation, and the switch between the form and the
 * YAML.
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
  labels,
}: EditorHeaderProps): ReactElement {
  const { folder, name: fileName }: FilePathParts = splitFilePath(path);
  const title: string = level.at(-1) ?? fileName;
  const ancestors: readonly MenuItem[] = useMemo(
    () => [
      { value: "", text: fileName },
      ...level.slice(0, -1).map((key: string, index: number) => ({ value: level.slice(0, index + 1).join("\n"), text: key })),
    ],
    [fileName, level],
  );
  const parent: MenuItem | undefined = level.length === 0 ? undefined : ancestors.at(-1);
  const views: readonly SegmentOption[] = useMemo(
    () => [
      { value: "form", content: labels.formView, label: labels.formView, tooltip: labels.formViewDescription },
      { value: "text", content: labels.textView, label: labels.textView, tooltip: labels.textViewDescription },
    ],
    [labels],
  );
  const goTo = (value: string): void => onNavigate(value === "" ? [] : value.split("\n"));

  return (
    <header className="hui-editor-header">
      <div className="hui-editor-title-row">
        {parent === undefined ? null : <IconButton icon="back" label={labels.back(parent.text)} onClick={() => goTo(parent.value)} />}
        {parent === undefined ? (
          <span className="hui-editor-title" title={path}>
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
        {docButton}
        {checkedCount === undefined ? null : (
          <IconButton
            icon="discard"
            label={labels.deleteSelected(checkedCount)}
            tooltip={deleteDisabledReason}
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
      <div className="hui-editor-path">{level.length === 0 ? folder || path : level.join(".")}</div>
    </header>
  );
}
