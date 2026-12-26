import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createRequestHandler } from "./server/requests.mjs";

function receiveRequests(server) {
  server.middlewares.use(createRequestHandler());
}

export default defineConfig({
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "127.0.0.1",
    allowedHosts: ["terminal.local"],
    // Keep Vite's built-in exclusions when adding the local form inbox.
    fs: {
      deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.veyra-private/**"],
    },
    watch: { ignored: ["**/.veyra-private/**"] },
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [
    react(),
    {
      name: "local-form-inbox",
      configureServer: receiveRequests,
      configurePreviewServer: receiveRequests,
    },
  ],
});
