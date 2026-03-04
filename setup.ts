#!/usr/bin/env -S deno run --allow-env --allow-fs

import { dirname } from "https://deno.land/std@0.208.0/path/mod.ts";

const scriptDir = dirname(new URL(import.meta.url).pathname);

const setups: Record<
  string,
  () => Promise<(scriptDir: string) => Promise<void>>
> = {
  git: async () => (await import("./git/setup.ts")).setup,
};

async function runSetup(dir: string) {
  console.log(`\n📦 Running setup in ${dir}/`);

  try {
    const setupFn = await setups[dir]();
    if (!setupFn) {
      console.log(`⊘ No setup function found for ${dir}/`);
      return false;
    }

    const dirPath = `${scriptDir}/${dir}`;
    await setupFn(dirPath);
    return true;
  } catch (e) {
    console.error(
      `✗ Error running setup in ${dir}: ${e instanceof Error ? e.message : e}`,
    );
    return false;
  }
}

async function main() {
  console.log("🚀 Running dotfiles setup...\n");

  const results: Record<string, boolean> = {};

  for (const dir of Object.keys(setups)) {
    results[dir] = await runSetup(dir);
  }

  // Summary
  console.log("\n" + "=".repeat(40));
  console.log("📊 Setup Summary:");
  for (const [dir, success] of Object.entries(results)) {
    console.log(`  ${success ? "✓" : "✗"} ${dir}`);
  }

  const failed = Object.values(results).filter((v) => !v).length;
  if (failed > 0) {
    console.error(`\n❌ ${failed} setup(s) failed`);
    Deno.exit(1);
  } else {
    console.log("\n✅ All setups completed successfully");
  }
}

await main();
