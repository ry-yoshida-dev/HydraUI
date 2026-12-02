/**
 * Line of the config a new reference would give, as the add form shows it: a key, or `…` standing for keys not shown.
 */
export type ReferenceResultLine =
  | {
      readonly kind: "key";
      /** Levels below the top of the config. */
      readonly depth: number;
      readonly key: string;
      /** Value as text; undefined for a key whose keys follow on deeper lines. */
      readonly value: string | undefined;
      /** Whether the reference writes the line. */
      readonly isNew: boolean;
      /**
       * Why a key the reference also writes keeps another value: `fileWins` when the file's own key of that name comes
       * after the reference and is kept, `alsoAtTop` when the top of the config already has that key.
       */
      readonly clash: "fileWins" | "alsoAtTop" | undefined;
    }
  | { readonly kind: "more"; readonly depth: number };
