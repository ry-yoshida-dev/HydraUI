import type { FinalOverride, FinalPlacement } from "@hydra-ui/core";
import type { ReactElement, ReactNode } from "react";

import { Icon } from "@/components/icons/Icon.js";
import { PopoverButton } from "@/components/PopoverButton.js";
import { shownJsonOf, shownValueOf } from "@/domain/entries/shownValueOf.js";
import type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
import type { FinalValueMarkProps } from "./FinalValueMarkProps.js";
import { useLabels } from "@/state/useLabels.js";

const MARK_CLASS = "hui-icon-button hui-small hui-final-mark";

/**
 * Mark at the right of a key telling what became of its value once the config was composed, opening the details: a
 * yellow warning where a later config overrode it, with the final value and the file that wrote it; a red one where an
 * interpolation cannot be resolved or `???` is given no value; and a plain `=` for an interpolation, with the value it
 * resolves to and the keys it reads. Where the file is loaded at several places, each place listed is named. A value in
 * effect as written has no mark.
 *
 * @returns The mark, or nothing.
 */
export function FinalValueMark({ finalValue, entry, onOpenFile }: FinalValueMarkProps): ReactElement | null {
  const labels: ExplorerLabels = useLabels();
  switch (finalValue.kind) {
    case "inEffect":
      return null;
    case "overridden": {
      const written: string = shownJsonOf(entry.value, entry.type === "float", labels.emptyValue);
      const isSeveral: boolean = finalValue.overrides.length > 1;
      return (
        <PopoverButton className={MARK_CLASS} tone="warning" label={labels.overriddenMark} trigger={<Icon name="alert" />}>
          {isSeveral ? <dl className="hui-popover-facts">{fact(labels.writtenValue, written)}</dl> : null}
          {finalValue.overrides.map((override: FinalOverride) =>
            place(override, isSeveral, labels, [
              fact(labels.finalValue, shownValueOf(override.field, labels.emptyValue)),
              isSeveral ? null : fact(labels.writtenValue, written),
              fact(labels.overriddenBy, writerOf(override, onOpenFile, labels)),
            ]),
          )}
        </PopoverButton>
      );
    }
    case "unresolved": {
      const isSeveral: boolean = finalValue.placements.length > 1;
      return (
        <PopoverButton className={MARK_CLASS} tone="danger" label={labels.unresolvedMark} trigger={<Icon name="alert" />}>
          {finalValue.placements.map((placement: FinalPlacement) =>
            place(placement, isSeveral, labels, [fact(labels.cannotResolve, placement.field.resolutionError ?? "", true)]),
          )}
        </PopoverButton>
      );
    }
    case "missing":
      return (
        <PopoverButton className={MARK_CLASS} tone="danger" label={labels.missingMark} trigger={<Icon name="alert" />}>
          <dl className="hui-popover-facts">{fact(labels.missingMark, labels.missingDetail, true)}</dl>
        </PopoverButton>
      );
    case "resolved": {
      const isSeveral: boolean = finalValue.placements.length > 1;
      return (
        <PopoverButton className={MARK_CLASS} tone="neutral" label={labels.resolvedMark} trigger={<Icon name="equals" />}>
          {finalValue.placements.map((placement: FinalPlacement) =>
            place(placement, isSeveral, labels, [
              fact(labels.resolvedValue, shownValueOf(placement.field, labels.emptyValue)),
              fact(labels.refersTo, targetsOf(placement)),
            ]),
          )}
        </PopoverButton>
      );
    }
    default: {
      const unreachable: never = finalValue;
      throw new TypeError(`Unknown final value: ${JSON.stringify(unreachable)}`);
    }
  }
}

/** The facts of one place the key lands at, headed by its path where there are several. */
function place(placement: FinalPlacement, isNamed: boolean, labels: ExplorerLabels, facts: readonly ReactNode[]): ReactElement {
  return (
    <div key={placement.field.path} className="hui-popover-place">
      {isNamed ? <p className="hui-popover-heading">{labels.atPath(placement.field.path)}</p> : null}
      <dl className="hui-popover-facts">{facts}</dl>
    </div>
  );
}

function fact(term: string, detail: ReactNode, isProse: boolean = false): ReactElement {
  return (
    <div key={term} className="hui-popover-fact">
      <dt>{term}</dt>
      <dd className={isProse ? "hui-popover-prose" : undefined}>{detail}</dd>
    </div>
  );
}

/** The file that overrode a value, opening it where files can be opened. */
function writerOf(override: FinalOverride, onOpenFile: ((path: string) => void) | undefined, labels: ExplorerLabels): ReactNode {
  const file: string | null = override.writerFile;
  if (file === null || onOpenFile === undefined) {
    return file ?? override.writer;
  }
  return (
    <button type="button" className="hui-link-button hui-popover-file" aria-label={labels.openFile(file)} onClick={() => onOpenFile(file)}>
      {file}
    </button>
  );
}

/** Keys an interpolation reads, or the expression itself where it reads none, as a resolver call. */
function targetsOf(placement: FinalPlacement): string {
  const targets: readonly string[] = placement.field.interpolationTargets;
  return targets.length === 0 ? (placement.field.interpolation ?? "") : targets.join(", ");
}
