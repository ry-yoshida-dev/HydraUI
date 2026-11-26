import { ConfigExplorer, useConfigSession, useSessionSnapshot } from "@hydra-ui/web";
import type { ReactElement } from "react";

import { AppliedConfigView } from "./AppliedConfigView.js";

const COMMAND: string = "python analyze.py";
const SERVER_URL: string = (import.meta.env["VITE_CONFIG_SERVER_URL"] as string | undefined) ?? "ws://localhost:8766";

/**
 * The config explorer beside the view of an application, here the config the application was given.
 *
 * @returns The page.
 */
export function App(): ReactElement {
  const session = useConfigSession({ url: SERVER_URL });
  const snapshot = useSessionSnapshot(session);
  return (
    <main className="app">
      <ConfigExplorer session={session} className="app-panel" />
      <AppliedConfigView document={snapshot.applied} command={COMMAND} />
    </main>
  );
}
