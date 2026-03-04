#!/usr/bin/env -S deno run --allow-env --allow-fs

import { dirname, join } from "https://deno.land/std@0.208.0/path/mod.ts";

export async function setup(scriptDir: string): Promise<void> {
  const homeDir = Deno.env.get("HOME") || Deno.env.get("USERPROFILE") || "~";

  const gitconfigSrc = join(scriptDir, ".gitconfig");
  const gitconfigDest = join(homeDir, ".gitconfig");

  try {
    // Remove existing symlink/file if it exists
    try {
      await Deno.remove(gitconfigDest);
    } catch (e) {
      if (!(e instanceof Deno.errors.NotFound)) throw e;
    }

    // Create symlink
    await Deno.symlink(gitconfigSrc, gitconfigDest);
    console.log(`✓ Symlinked ${gitconfigSrc} → ${gitconfigDest}`);
  } catch (e) {
    console.error(`✗ Failed to symlink .gitconfig: ${e.message}`);
    throw e;
  }
}

if (import.meta.main) {
  const scriptDir = dirname(new URL(import.meta.url).pathname);
  await setup(scriptDir);
}
