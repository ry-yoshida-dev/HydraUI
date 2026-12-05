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
  const configuredToken: unknown = import.meta.env["HYDRA_UI_TOKEN"];
  // Only the dev server passes HYDRA_UI_TOKEN in; a built page takes the token from its address.
  const token: unknown = configuredToken !== undefined && configuredToken !== "" ? configuredToken : takeAddressToken();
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

/**
 * Take the token from the fragment of the page's address, as in `#token=...`, which is never sent to the server serving
 * the page, and remove it from the address so it stays out of the history and copied links.
 */
function takeAddressToken(): string | undefined {
  const fragment: URLSearchParams = new URLSearchParams(window.location.hash.slice(1));
  const token: string | null = fragment.get("token");
  if (token === null) {
    return undefined;
  }
  fragment.delete("token");
  const rest: string = fragment.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}${rest === "" ? "" : `#${rest}`}`);
  return token;
}
