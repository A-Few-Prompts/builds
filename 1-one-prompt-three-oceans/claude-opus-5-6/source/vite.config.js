import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
export default defineConfig({ base: './', plugins: [viteSingleFile()], assetsInclude: ['**/*.glb'], build: { target: 'es2022', assetsInlineLimit: 1e8, chunkSizeWarningLimit: 1e5 } });
