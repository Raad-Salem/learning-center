// Runs Vitest from the drive's real name. VS Code can open this folder as "c:" while Node calls it "C:",
// and Vitest then loads twice and fails every file.
import { realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

process.chdir(realpathSync.native('.'));
await import(pathToFileURL(resolve('node_modules/vitest/vitest.mjs')).href);
