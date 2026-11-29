import { ConfigExplorer, useConfigSession } from "@hydra-ui/web";
import type { ReactElement } from "react";

import { docPlacementOf } from "./docPlacementOf.js";
import { serverUrlOf } from "./serverUrlOf.js";

const SERVER_URL: string = serverUrlOf(import.meta.env["VITE_CONFIG_SERVER_URL"], import.meta.env["HYDRA_UI_TOKEN"]);
const DOC_PLACEMENT = docPlacementOf(new URLSearchParams(window.location.search).get("docPlacement"));

/**
 * The config explorer beside the place the application's own view takes.
 *
 * @returns The page.
 */
export function App(): ReactElement {
  const session = useConfigSession({ url: SERVER_URL });
  return (
    <main className="app">
      <ConfigExplorer session={session} docPlacement={DOC_PLACEMENT} className="app-panel" />
      <section className="app-pane" aria-label="Application">
        <header className="app-pane-header">
          <h2>Application</h2>
        </header>
        <p className="app-empty">The application's own view goes here. It reads the saved YAML files itself.</p>
      </section>
    </main>
  );
}
