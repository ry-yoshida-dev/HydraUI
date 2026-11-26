import type { ReactElement } from "react";

import type { AppliedConfigViewProps } from "./AppliedConfigViewProps.js";
import { yamlText } from "./yamlText.js";

/**
 * Stand-in for the application's own view: the command line and YAML of the config it runs with.
 *
 * @returns The pane.
 */
export function AppliedConfigView({ document, command }: AppliedConfigViewProps): ReactElement {
  return (
    <section className="app-pane" aria-label="Applied config">
      <header className="app-pane-header">
        <h2>Application</h2>
        <span className="app-pane-caption">Config the application runs with</span>
      </header>
      {document === undefined ? (
        <p className="app-empty">Start the server: python servers/python/examples/serve_example.py</p>
      ) : (
        <div className="app-pane-body">
          <code className="app-command">{[command, ...document.overrides].join(" ")}</code>
          <pre className="app-yaml">{yamlText(document.root)}</pre>
        </div>
      )}
    </section>
  );
}
