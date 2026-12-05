import { DraftRefusal } from "../content/DraftRefusal.js";
import type { FileEntry } from "../content/FileEntry.js";
import type { JsonValue } from "../json/JsonValue.js";
import type { ConfigReference } from "./ConfigReference.js";
import { DEFAULTS_KEY, namesTakenIn, referencesIn } from "./defaultsList.js";

/**
 * What a file's top-level `defaults` key holds: no such key, an empty `defaults:`, a list, or anything else, whose
 * references cannot be read or changed.
 */
export type DefaultsListState = "absent" | "empty" | "list" | "other";

const NO_COMMENTS: ReadonlyMap<string, readonly string[]> = new Map();

/**
 * The defaults list of a YAML file, read from its top-level `defaults` key: its items, the comment lines above them, and
 * the references and names they hold.
 */
export class FileDefaultsList {
  private cachedReferences: readonly ConfigReference[] | undefined;
  private cachedTakenNames: ReadonlySet<string> | undefined;

  /**
   * @param entry - The `defaults` key, if the file has one.
   * @param state - What the key holds.
   * @param items - Items of the list; none unless the key holds a list.
   */
  private constructor(
    readonly entry: FileEntry | undefined,
    readonly state: DefaultsListState,
    readonly items: readonly JsonValue[],
  ) {}

  /**
   * Read the defaults list of a file.
   *
   * @param entries - Keys at the top of the file.
   * @returns The list.
   */
  static of(entries: readonly FileEntry[]): FileDefaultsList {
    const entry: FileEntry | undefined = entries.find((candidate: FileEntry) => candidate.key === DEFAULTS_KEY);
    if (entry === undefined) {
      return new FileDefaultsList(undefined, "absent", []);
    }
    if (entry.kind === "value" && Array.isArray(entry.value)) {
      return new FileDefaultsList(entry, "list", entry.value);
    }
    return new FileDefaultsList(entry, entry.kind === "value" && entry.value === null ? "empty" : "other", []);
  }

  /** Comment lines right above the entries of the list, by identity. */
  get itemComments(): ReadonlyMap<string, readonly string[]> {
    return this.entry?.layout?.itemLeadingComments ?? NO_COMMENTS;
  }

  /** References of the list, see {@link referencesIn}. */
  get references(): readonly ConfigReference[] {
    this.cachedReferences ??= referencesIn(this.items);
    return this.cachedReferences;
  }

  /** Identities and names of the entries of the list, see {@link namesTakenIn}. */
  get takenNames(): ReadonlySet<string> {
    this.cachedTakenNames ??= namesTakenIn(this.items);
    return this.cachedTakenNames;
  }

  /**
   * Items to change references in: those of the list, or none for a file without one or with an empty `defaults:`.
   *
   * @returns The items.
   * @throws {@link DraftRefusal} If the `defaults` key holds neither a list nor nothing.
   */
  changeableItems(): readonly JsonValue[] {
    if (this.state === "other") {
      throw new DraftRefusal("defaults-not-a-list", "The defaults key of the file holds neither a list nor nothing");
    }
    return this.items;
  }
}
