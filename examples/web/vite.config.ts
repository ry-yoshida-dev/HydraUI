import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // Only these two variables reach the page; HYDRA_UI_TOKEN is the token the example server is started with, so one
  // variable serves both.
  envPrefix: ["VITE_CONFIG_SERVER_URL", "HYDRA_UI_TOKEN"],
});
