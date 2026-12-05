import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import type { DefaultsEntry } from "../src/references/DefaultsEntry.js";
import { readDefaultsEntry } from "../src/references/readDefaultsEntry.js";

/** Keys of defaults list entries with the reference each names, which the server's tests check too. */
interface SharedCase {
  readonly key: string;
  readonly identity: string;
  readonly group: string;
  readonly package: string | null;
}

const SHARED_CASES: readonly SharedCase[] = JSON.parse(
  readFileSync(new URL("../../../spec/fixtures/reference-keys.json", import.meta.url), "utf8"),
) as readonly SharedCase[];

describe("readDefaultsEntry", () => {
  for (const shared of SHARED_CASES) {
    it(`reads ${shared.key} as the server does`, () => {
      const entry: DefaultsEntry | undefined = readDefaultsEntry({ [shared.key]: "option" });
      assert.deepEqual(
        { identity: entry?.identity, group: entry?.group, package: entry?.package },
        { identity: shared.identity, group: shared.group, package: shared.package ?? undefined },
      );
    });
  }
});
