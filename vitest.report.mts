import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/** Scripts that run the simulator without being tests: `pnpm sim:report`, the night minute by minute. */
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["scripts/**/*.report.ts"], silent: false, testTimeout: 1_800_000 },
});
