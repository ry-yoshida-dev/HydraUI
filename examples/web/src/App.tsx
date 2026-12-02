import { ConfigExplorer, useConfigSession } from "@hydra-ui/web";
import type { ReactElement } from "react";

import type { AppProps } from "./AppProps.js";

/**
 * The config explorer beside the place the application's own view takes.
 *
 * @returns The page.
 */
export function App({ serverUrl, docPlacement }: AppProps): ReactElement {
  const session = useConfigSession({ url: serverUrl });
  return (
    <main className="app">
      <ConfigExplorer session={session} docPlacement={docPlacement} className="app-panel" />
      <section className="app-pane" aria-label="Application">
        <header className="app-pane-header">
          <h2>Application</h2>
        </header>
        <p className="app-empty">The application's own view goes here. It reads the saved YAML files itself.</p>
      </section>
    </main>
  );
}
