import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.dirname(
  fileURLToPath(new URL('../package.json', import.meta.url)),
);
const envPath = path.join(projectRoot, '.env');
const mode = process.argv[2];

const tasks = {
  api: ['@workspace/api-server', 'dev'],
  web: ['@workspace/adaptive-ai-agent', 'dev'],
  'build-api': ['@workspace/api-server', 'build'],
  'build-web': ['@workspace/adaptive-ai-agent', 'build'],
  'serve-web': ['@workspace/adaptive-ai-agent', 'serve'],
};

if (!Object.hasOwn(tasks, mode)) {
  console.error(
    `Unknown local task "${mode ?? ''}". Use api, web, build-api, build-web, or serve-web.`,
  );
  process.exit(1);
}

const envIsRequired = ['api', 'web', 'build-web'].includes(mode);

if (!existsSync(envPath) && envIsRequired) {
  console.error(
    'Missing .env. Copy .env.example to .env, fill in your development service values, and retry.',
  );
  process.exit(1);
}

if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

const apiPort = process.env.API_PORT ?? '8080';
const webPort = process.env.WEB_PORT ?? '23385';
const [workspace, script] = tasks[mode];

if (mode === 'api') {
  process.env.PORT = apiPort;
  process.env.CORS_ORIGINS ||= `http://localhost:${webPort}`;
}

if (mode === 'web' || mode === 'build-web' || mode === 'serve-web') {
  process.env.PORT = webPort;
  process.env.BASE_PATH ||= '/';
  process.env.API_PORT = apiPort;
  process.env.DEV_API_PROXY_TARGET ||= `http://127.0.0.1:${apiPort}`;
}

const args = ['--filter', workspace, 'run', script];
const isWindows = process.platform === 'win32';
const child = spawn(isWindows ? 'pnpm.cmd' : 'pnpm', args, {
  cwd: projectRoot,
  env: process.env,
  stdio: 'inherit',
  shell: isWindows,
});

child.on('error', (error) => {
  console.error(`Could not start pnpm: ${error.message}`);
  process.exitCode = 1;
});

child.on('close', (code, signal) => {
  process.exitCode = signal ? 1 : (code ?? 1);
});