const LETTER: RegExp = /^[a-z]$/;
const LETTER_CODE: RegExp = /^Key[A-Z]$/;

/**
 * The letter of a shortcut. Layouts that type other letters, such as Cyrillic, still name the key in its code.
 *
 * @param key - Text of the key pressed.
 * @param code - Physical key pressed, such as `KeyZ`.
 * @returns The lowercase letter, or the key's text in lowercase where neither names a letter.
 */
export function shortcutKeyOf(key: string, code: string): string {
  const lowered: string = key.toLowerCase();
  if (LETTER.test(lowered)) {
    return lowered;
  }
  return LETTER_CODE.test(code) ? code.slice(3).toLowerCase() : lowered;
}
