import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // HYDRA_UI_TOKEN is the token the example server is started with, so one variable serves both.
  envPrefix: ["VITE_", "HYDRA_UI_"],
});
