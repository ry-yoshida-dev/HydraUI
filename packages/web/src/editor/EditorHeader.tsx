import { useMemo, type ReactElement } from "react";

import { IconButton } from "../controls/IconButton.js";
import type { MenuItem } from "../controls/MenuItem.js";
import { PopupMenu } from "../controls/PopupMenu.js";
import { SegmentedControl } from "../controls/SegmentedControl.js";
import type { SegmentOption } from "../controls/SegmentOption.js";
import { Icon } from "../icons/Icon.js";
import type { EditorHeaderProps } from "./EditorHeaderProps.js";

/**
 * Head of the editor. At the top of the file it names the file and its folder; inside a nested key it offers a button
 * back one level, and the key's name opens a menu of every level above, to go back several at once. It also holds the
 * button deleting the checked keys and the switch between the form and the YAML.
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
  labels,
}: EditorHeaderProps): ReactElement {
  const slash: number = path.lastIndexOf("/");
  const fileName: string = path.slice(slash + 1);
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
        {checkedCount === undefined ? null : (
          <IconButton icon="discard" label={labels.deleteSelected(checkedCount)} onClick={onDelete} isDisabled={checkedCount === 0} />
        )}
        <SegmentedControl
          options={views}
          value={view}
          onChange={(value: string) => onViewChange(value === "text" ? "text" : "form")}
          label={labels.editorView}
        />
      </div>
      <div className="hui-editor-path">{level.length === 0 ? path.slice(0, slash + 1) || path : level.join(".")}</div>
    </header>
  );
}
