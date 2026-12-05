import { baseStyles } from "./baseStyles.js";
import { controlStyles } from "./controlStyles.js";
import { docStyles } from "./docStyles.js";
import { editorStyles } from "./editorStyles.js";
import { explorerStyles } from "./explorerStyles.js";
import { fileTreeStyles } from "./fileTreeStyles.js";
import { sourceStyles } from "./sourceStyles.js";
import { structureStyles } from "./structureStyles.js";

/**
 * Style sheet of the config explorer and its parts, each usable on its own: every part's root carries `hui-part`, which
 * holds the `--hui-*` theme tokens of its light scheme. Override the tokens on a part to restyle it. The areas follow
 * one another in this order, which the cascade depends on.
 */
export const partStyleSheet: string = [
  baseStyles,
  explorerStyles,
  structureStyles,
  fileTreeStyles,
  sourceStyles,
  controlStyles,
  editorStyles,
  docStyles,
].join("\n");
