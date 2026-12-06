import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  plugins: [react()],
  // Only these variables reach the page. HYDRA_UI_TOKEN, the token the example server is started with, reaches it only
  // in the dev server, so that `vite build` never writes the token into the built files; a built page reads it from the
  // fragment of its own address, `#token=...`, instead.
  envPrefix: command === "serve" ? ["VITE_CONFIG_SERVER_URL", "HYDRA_UI_TOKEN"] : ["VITE_CONFIG_SERVER_URL"],
}));
