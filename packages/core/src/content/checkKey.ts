const PATH_CHARACTERS: RegExp = /[.[\]]/;

/**
 * Check of a key beyond those every key shares.
 *
 * @param key - Key as typed.
 * @returns What is wrong with the key, or undefined if the check passes.
 */
export type KeyCheck<TProblem extends string> = (key: string) => TProblem | undefined;

/**
 * Check a key a new key or reference is written with: not blank and without space around it or the characters config
 * paths use, which are refused because config paths use dots and brackets to reach nested keys and YAML would drop the
 * space, then the further checks in order.
 *
 * @param key - Key as typed.
 * @param checks - Further checks, made in order once the key can be written.
 * @returns The first problem found, or undefined if there is none.
 */
export function checkKey<TProblem extends string>(
  key: string,
  checks: readonly KeyCheck<TProblem>[],
): "empty" | "invalid" | TProblem | undefined {
  if (key.trim() === "") {
    return "empty";
  }
  if (key !== key.trim() || PATH_CHARACTERS.test(key)) {
    return "invalid";
  }
  for (const check of checks) {
    const problem: TProblem | undefined = check(key);
    if (problem !== undefined) {
      return problem;
    }
  }
  return undefined;
}
