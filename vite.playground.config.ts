import { resolve } from "node:path";
import preact from "@preact/preset-vite";
import { defineConfig } from "vite";

const own = (pkg: string) => resolve(__dirname, "node_modules", pkg);

// Dev-only config to run the live playground at src/playground.
// Usage: npm run playground
export default defineConfig({
  root: "src/playground",
  plugins: [preact()],
  resolve: {
    dedupe: ["preact", "preact/hooks"],
    alias: [
      { find: /^preact$/, replacement: own("preact") },
      { find: /^preact\/hooks$/, replacement: own("preact/hooks") },
      { find: /^preact\/jsx-runtime$/, replacement: own("preact/jsx-runtime") },
    ],
  },
  server: { open: true, port: 5200 },
});
