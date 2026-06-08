import {copyFileSync, existsSync, mkdirSync, rmSync, writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';

rmSync('dist', {recursive: true, force: true});

const viteCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const buildResult = spawnSync(viteCommand, ['vite', 'build'], {
  stdio: 'inherit',
});

if (buildResult.status !== 0) {
  process.exit(buildResult.status ?? 1);
}

if (!existsSync('dist')) {
  mkdirSync('dist', {recursive: true});
}

copyFileSync('dist/index.html', 'dist/404.html');
writeFileSync('dist/.nojekyll', '');
