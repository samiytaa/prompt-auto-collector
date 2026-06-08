import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'prompt-auto-collector';
const isPagesBuild = process.env.GITHUB_ACTIONS === 'true';

export default defineConfig({
  base: isPagesBuild ? `/${repositoryName}/` : '/',
  plugins: [react(), tailwindcss()],
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
});
