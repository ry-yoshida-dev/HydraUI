import { DraftRefusal } from "@hydra-ui/core";

/**
 * Whether an error is a draft refusing a change the keys cannot take, as opposed to a fault of the program.
 *
 * @param error - What a change threw.
 * @returns True for the error a draft throws for a change it refuses.
 */
export function isRefusal(error: unknown): error is DraftRefusal {
  return error instanceof DraftRefusal;
}
