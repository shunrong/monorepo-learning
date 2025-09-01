import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@hilime/utils": path.resolve(__dirname, "../../packages/utils/src"),
      "@hilime/ui": path.resolve(__dirname, "../../packages/ui/src"),
      "@hilime/shared": path.resolve(__dirname, "../../packages/shared/src"),
    },
  },
  server: {
    port: 3000,
  },
});
