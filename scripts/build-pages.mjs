import {copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';

rmSync('dist', {recursive: true, force: true});

const isWindows = process.platform === 'win32';
const viteCommand = isWindows ? 'cmd' : 'node_modules/.bin/vite';
const viteArgs = isWindows ? ['/c', 'node_modules\\.bin\\vite.cmd', 'build'] : ['build'];

const buildResult = spawnSync(viteCommand, viteArgs, {
  stdio: 'inherit',
  env: {
    ...process.env,
    GITHUB_ACTIONS: process.env.GITHUB_ACTIONS || 'false',
    GITHUB_REPOSITORY: process.env.GITHUB_REPOSITORY || 'samiytaa/prompt-auto-collector',
  },
});

if (buildResult.error) {
  console.error(buildResult.error.message);
}

if (buildResult.status !== 0) {
  process.exit(buildResult.status ?? 1);
}

if (!existsSync('dist')) {
  mkdirSync('dist', {recursive: true});
}

copyFileSync('dist/index.html', 'dist/404.html');
writeFileSync('dist/.nojekyll', '');
