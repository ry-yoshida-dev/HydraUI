import type { ConfigSession } from "@hydra-ui/core";
import { useEffect, useMemo } from "react";

import type { EditRecorder } from "@/state/EditRecorder.js";
import { FileSaver } from "@/state/FileSaver.js";

/**
 * The {@link FileSaver} of a component, kept for as long as the component and its session: changes of every file it
 * shows go through it, so they keep being saved after another file is shown. A new recorder is followed without
 * losing the changes waiting; a new session, which saves to another server, starts a new saver, while the old one
 * finishes the saves it has in flight.
 *
 * @param session - Session the files are saved through.
 * @param recorder - Where saves are reported for undo; none are without it.
 * @returns The saver.
 */
export function useFileSaver(session: ConfigSession, recorder: EditRecorder | undefined): FileSaver {
  const saver: FileSaver = useMemo(() => new FileSaver(session), [session]);
  useEffect(() => saver.start(recorder), [saver, recorder]);
  return saver;
}
