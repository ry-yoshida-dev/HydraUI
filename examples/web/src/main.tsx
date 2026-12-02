import { StrictMode, type ReactElement } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App.js";
import { docPlacementOf } from "./docPlacementOf.js";
import { serverUrlOf } from "./serverUrlOf.js";
import "./app.css";

const container: HTMLElement | null = document.getElementById("root");
if (container === null) {
  throw new Error("index.html has no #root element");
}
createRoot(container).render(<StrictMode>{page()}</StrictMode>);

// A setting the page cannot use is shown on the page instead of leaving it blank.
function page(): ReactElement {
  try {
    return (
      <App
        serverUrl={serverUrlOf(import.meta.env["VITE_CONFIG_SERVER_URL"], import.meta.env["HYDRA_UI_TOKEN"])}
        docPlacement={docPlacementOf(new URLSearchParams(window.location.search).get("docPlacement"))}
      />
    );
  } catch (error: unknown) {
    if (error instanceof TypeError) {
      return (
        <p className="app-error" role="alert">
          {error.message}
        </p>
      );
    }
    throw error;
  }
}
