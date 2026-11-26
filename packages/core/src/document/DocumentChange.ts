import type { JsonValue } from "../json/JsonValue.js";

/**
 * Difference between two documents at one group or field. `undefined` on a side means the group or field is absent
 * there, and a `null` group option means the group is listed but not used.
 */
export type DocumentChange =
  | {
      readonly kind: "group";
      readonly path: string;
      readonly before: string | null | undefined;
      readonly after: string | null | undefined;
    }
  | {
      readonly kind: "value";
      readonly path: string;
      readonly before: JsonValue | undefined;
      readonly after: JsonValue | undefined;
    };
