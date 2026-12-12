import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/** `pnpm sim:report`: runs scripts/sim.report.ts, which prints the night minute by minute. */
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["scripts/**/*.report.ts"], silent: false },
});
