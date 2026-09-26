import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const apiDirectory = path.dirname(fileURLToPath(import.meta.url));
process.env.NODE_ENV = 'development';

function runNode(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, {
      cwd: apiDirectory,
      env: process.env,
      stdio: 'inherit',
    });

    child.once('error', reject);
    child.once('close', (code) => resolve(code ?? 1));
  });
}

const buildExitCode = await runNode(['./build.mjs']);

if (buildExitCode !== 0) {
  process.exitCode = buildExitCode;
} else {
  process.exitCode = await runNode([
    '--enable-source-maps',
    './dist/index.mjs',
  ]);
}