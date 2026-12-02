import type { JsonValue } from "../json/JsonValue.js";
import type { ConfigReference } from "./ConfigReference.js";
import { referencesIn, SELF } from "./defaultsList.js";
import { readDefaultsEntry } from "./readDefaultsEntry.js";
import type { ReferenceEdit, ReferencePlacement } from "./ReferenceEdit.js";

/**
 * Edits turning the references of a defaults list as saved into the references as edited: references whose option
 * changed are chosen anew, references gone are excluded, and new references are included in the order written, each
 * named by its identity, with its key as written, its place in the list and the comment lines above it. A reference
 * selecting several options is never chosen or included, which no edit can do.
 *
 * @param saved - Items of the list as saved; empty if the file has none.
 * @param edited - Items of the list as edited; empty if the file has none.
 * @param leadingComments - Comment lines above entries, by identity, such as a key's `layout.itemLeadingComments`.
 * @returns The edits, exclusions first.
 */
export function referenceEdits(
  saved: readonly JsonValue[],
  edited: readonly JsonValue[],
  leadingComments: ReadonlyMap<string, readonly string[]> = new Map(),
): ReferenceEdit[] {
  const before: readonly ConfigReference[] = referencesIn(saved);
  const afterByKey: ReadonlyMap<string, ConfigReference> = new Map(
    referencesIn(edited).map((reference: ConfigReference) => [reference.key, reference]),
  );
  const exclusions: ReferenceEdit[] = [];
  const choices: ReferenceEdit[] = [];
  for (const reference of before) {
    const changed: ConfigReference | undefined = afterByKey.get(reference.key);
    if (changed === undefined) {
      exclusions.push({ op: "exclude", group: reference.identity });
    } else if (reference.isChoosable && changed.isChoosable && changed.option !== reference.option) {
      // Turning one option into several, or back, is no edit; the draft reports it as a change it cannot save.
      choices.push({ op: "choose", group: reference.identity, option: changed.option });
    }
  }
  return [...exclusions, ...choices, ...inclusions(saved, edited, leadingComments)];
}

function inclusions(
  saved: readonly JsonValue[],
  edited: readonly JsonValue[],
  leadingComments: ReadonlyMap<string, readonly string[]>,
): ReferenceEdit[] {
  const savedKeys: ReadonlySet<string> = new Set(referencesIn(saved).map((reference: ConfigReference) => reference.key));
  // Items present once the edits before an inclusion are made: kept ones, and the ones included before it. A list the
  // first inclusion starts ends with `_self_`.
  const present: boolean[] = edited.map((item: JsonValue) => (item === SELF ? saved.includes(SELF) : !isIncluded(item, savedKeys)));
  const edits: ReferenceEdit[] = [];
  edited.forEach((item: JsonValue, index: number) => {
    if (!isIncluded(item, savedKeys)) {
      return;
    }
    const [reference] = referencesIn([item]);
    if (reference === undefined || !reference.isChoosable) {
      return;
    }
    const comments: readonly string[] = leadingComments.get(reference.identity) ?? [];
    const placement: ReferencePlacement = {
      ...(reference.key === reference.identity ? {} : { key: reference.key }),
      ...(comments.length === 0 ? {} : { leadingComments: comments }),
      ...anchorOf(edited, present, index),
    };
    edits.push({ op: "include", group: reference.identity, option: reference.option, ...placement });
    present[index] = true;
    if (saved.length === 0) {
      edited.forEach((other: JsonValue, at: number) => {
        present[at] = (present[at] ?? false) || other === SELF;
      });
    }
  });
  return edits;
}

function isIncluded(item: JsonValue, savedKeys: ReadonlySet<string>): boolean {
  const [reference] = referencesIn([item]);
  return reference !== undefined && !savedKeys.has(reference.key);
}

/** The next item present, if it can be named, else the previous one; nothing if neither can. */
function anchorOf(
  items: readonly JsonValue[],
  present: readonly boolean[],
  index: number,
): { before: string } | { after: string } | Record<string, never> {
  const next: number = present.findIndex((isPresent: boolean, at: number) => at > index && isPresent);
  const nextName: string | undefined = next < 0 ? undefined : nameOf(items[next] ?? null);
  if (nextName !== undefined) {
    // Before `_self_` is where an inclusion goes anyway.
    return nextName === SELF ? {} : { before: nextName };
  }
  const previous: number = present.findLastIndex((isPresent: boolean, at: number) => at < index && isPresent);
  const previousName: string | undefined = previous < 0 ? undefined : nameOf(items[previous] ?? null);
  return previousName === undefined ? {} : { after: previousName };
}

function nameOf(item: JsonValue): string | undefined {
  return item === SELF ? SELF : readDefaultsEntry(item)?.identity;
}
