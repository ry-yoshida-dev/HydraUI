import { ConfigExplorer, useConfigSession, useSessionSnapshot } from "@hydra-ui/web";
import type { ReactElement } from "react";

import { AppliedConfigView } from "./AppliedConfigView.js";
import { serverUrlOf } from "./serverUrlOf.js";

const COMMAND: string = "python analyze.py";
const SERVER_URL: string = serverUrlOf(import.meta.env["VITE_CONFIG_SERVER_URL"], import.meta.env["HYDRA_UI_TOKEN"]);

/**
 * The config explorer beside the view of an application, here the config the application was given.
 *
 * @returns The page.
 */
export function App(): ReactElement {
  const session = useConfigSession({ url: SERVER_URL, isLiveApply: true });
  const snapshot = useSessionSnapshot(session);
  return (
    <main className="app">
      <ConfigExplorer session={session} className="app-panel" />
      <AppliedConfigView document={snapshot.applied} command={COMMAND} />
    </main>
  );
}
