import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";
import vinext from "vinext";
import { sites } from "./scripts/vite/sites-vite-plugin.ts";

export default defineConfig({
  server: { host: "127.0.0.1" },
  plugins: [
    vinext(),
    sites({ mockAuth: true }),
    cloudflare({
      viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
      inspectorPort: false,
      remoteBindings: false,
      config: () => ({
        worker: {
          name: "family-finance-local",
          entrypoint: "./worker/index.ts",
          compatibilityDate: "2026-05-15",
          compatibilityFlags: ["nodejs_compat"],
          env: {
            DB: { type: "d1", name: "family-finance-local", dev: { remote: false } },
          },
        },
      }),
    }),
  ],
});
