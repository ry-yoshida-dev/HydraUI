/**
 * Progress of saving the changes of a file: none to save, some being sent or waiting to be, all saved since the last
 * change, or the last save failed and its changes wait to be sent again or dropped.
 */
export type SaveProgress =
  | { readonly kind: "idle" }
  | { readonly kind: "saving" }
  | { readonly kind: "saved" }
  | { readonly kind: "failed"; readonly message: string };
