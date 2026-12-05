import { StrictMode, type ReactElement } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App.js";
import { docPlacementOf } from "./docPlacementOf.js";
import { serverUrlOf } from "./serverUrlOf.js";
import "./app.css";

const container: HTMLElement | null = document.getElementById("root");
if (container === null) {
  throw new DOMException("index.html has no #root element", "NotFoundError");
}
createRoot(container).render(<StrictMode>{page()}</StrictMode>);

// A setting the page cannot use is shown on the page instead of leaving it blank.
function page(): ReactElement {
  const query: URLSearchParams = new URLSearchParams(window.location.search);
  // Only the dev server passes HYDRA_UI_TOKEN in; a built page takes the token from its address.
  const token: unknown = import.meta.env["HYDRA_UI_TOKEN"] ?? query.get("token") ?? undefined;
  try {
    return (
      <App
        serverUrl={serverUrlOf(import.meta.env["VITE_CONFIG_SERVER_URL"], token)}
        docPlacement={docPlacementOf(query.get("docPlacement"))}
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
