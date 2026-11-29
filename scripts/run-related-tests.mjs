import { spawnSync } from "node:child_process";
import { join } from "node:path";

const files = process.argv
  .slice(2)
  .filter((file) => file.endsWith(".ts") || file.endsWith(".tsx"))
  .filter((file) => !file.endsWith("routes.integration.spec.ts"));

if (files.length === 0) {
  process.exit(0);
}

// Run the vitest CLI through the current Node binary instead of spawning `pnpm`:
// on Windows `pnpm` is a .cmd shim that spawnSync cannot run without a shell.
const vitestCli = join(process.cwd(), "node_modules", "vitest", "vitest.mjs");

const result = spawnSync(process.execPath, [
  vitestCli,
  "related",
  "--run",
  "--exclude",
  "**/*.integration.spec.ts",
  ...files,
], {
  cwd: process.cwd(),
  env: process.env,
  stdio: "inherit",
});

process.exit(result.status ?? 1);