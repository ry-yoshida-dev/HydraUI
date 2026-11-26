import { parseInterpolation, ValueText, type ConfigField, type JsonValue, type ValueType } from "@hydra-ui/core";
import { memo, useMemo, useState, type FocusEvent, type ReactElement } from "react";

import { IconButton } from "../controls/IconButton.js";
import { PopupMenu } from "../controls/PopupMenu.js";
import { FieldEditor } from "../fields/FieldEditor.js";
import { Icon } from "../icons/Icon.js";
import type { FieldRowProps } from "./FieldRowProps.js";
import { InterpolationTokens } from "./InterpolationTokens.js";

const NO_PATHS: readonly string[] = [];
const VALUE_TEXT: ValueText = new ValueText();
const SHOWN_DIGITS = 12;

/**
 * Text of a value shown but not edited, with the rounding noise of float arithmetic such as `0.20800000000000002` cut.
 */
function formatShown(value: JsonValue, type: ValueType): string {
  return VALUE_TEXT.format(typeof value === "number" && !Number.isInteger(value) ? Number(value.toPrecision(SHOWN_DIGITS)) : value, type);
}

/**
 * One value on one line: key, editor and actions. An interpolated value shows its expression with links to what it
 * reads and the value it resolves to, and is replaced by a value only on request. While applying would change the
 * value, the value the application runs with is told below it.
 *
 * @returns The row.
 */
export const FieldRow = memo(function FieldRow({ field, model }: FieldRowProps): ReactElement {
  const { labels } = model;
  const isEdited: boolean = Object.hasOwn(model.selection.values, field.path);
  const value: JsonValue = isEdited ? (model.selection.values[field.path] ?? null) : field.value;
  const isPending: boolean = model.pendingFields.has(field.path);
  const running: ConfigField | undefined = model.runningFields.get(field.path);
  const usedBy: readonly string[] = model.index.referencedBy.get(field.path) ?? NO_PATHS;
  const [isOverriding, setOverriding] = useState<boolean>(false);

  const interpolation: string | undefined = isEdited ? undefined : field.interpolation;
  const tokens = useMemo(
    () => (interpolation === undefined ? undefined : parseInterpolation(interpolation, field.path)),
    [interpolation, field.path],
  );
  const isShowingInterpolation: boolean = tokens !== undefined && !isOverriding;

  // Leaving the editor of an interpolation without committing a value shows the interpolation again.
  const onValueBlur = (event: FocusEvent<HTMLSpanElement>): void => {
    if (isOverriding && !(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) {
      setOverriding(false);
    }
  };
  const commit = (next: JsonValue): void => {
    setOverriding(false);
    model.onCommit(field.path, next);
  };

  return (
    <div className="hui-row" data-reveal={field.path} data-edited={isEdited} data-pending={isPending} data-missing={field.isMissing}>
      <span className="hui-row-key" data-tooltip={`${field.path}\n${labels.typeNames[field.type]}`}>
        <span className="hui-key-text">{field.key}</span>
        {field.isMissing && (
          <span className="hui-required" data-tooltip={labels.missingDescription}>
            {labels.missing}
          </span>
        )}
      </span>
      <span className="hui-row-value" onBlur={onValueBlur}>
        {isShowingInterpolation && tokens !== undefined && interpolation !== undefined ? (
          <span className="hui-interpolation" data-tooltip={labels.interpolated(interpolation)}>
            <span className="hui-interpolation-expression">
              <InterpolationTokens tokens={tokens} index={model.index} onJump={model.onJump} labels={labels} />
            </span>
            {field.resolutionError === undefined && <span className="hui-interpolation-value">{formatShown(field.value, field.type)}</span>}
            <IconButton icon="edit" isSmall label={labels.override(field.path)} onClick={() => setOverriding(true)} />
          </span>
        ) : (
          <FieldEditor field={field} value={value} labels={labels} isAutoFocused={isOverriding} onCommit={commit} />
        )}
        {isPending && (
          <span className="hui-row-note">
            {running === undefined ? labels.notRunning : labels.runningValue(formatShown(running.value, running.type))}
          </span>
        )}
        {field.resolutionError !== undefined && (
          <span className="hui-row-note hui-error">
            <Icon name="warning" />
            {field.resolutionError}
          </span>
        )}
      </span>
      <span className="hui-row-actions">
        {usedBy.length > 0 && (
          <PopupMenu
            label={labels.usedBy(usedBy.length)}
            trigger={
              <>
                <Icon name="usedBy" />
                {usedBy.length}
              </>
            }
            items={usedBy.map((path: string) => ({ value: path, text: path }))}
            onSelect={model.onJump}
          />
        )}
        <IconButton
          icon="reset"
          isSmall
          label={labels.reset(field.path)}
          isDisabled={!isEdited}
          onClick={() => model.onResetValue(field.path)}
        />
      </span>
    </div>
  );
});
