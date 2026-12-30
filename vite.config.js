import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { copyFileSync, existsSync } from 'node:fs';
// `vite build --mode patch` is the build for patch.gg: other rooms, its own folder
const swap = { './mana-rooms.js': 'patch-rooms.js', './room.js': 'patch-room.js' };
const patch = { name: 'patch-rooms', enforce: 'pre', resolveId: (id, from) => from && from.endsWith('/src/net/session.js') && swap[id] ? fileURLToPath(new URL('./src/net/' + swap[id], import.meta.url)) : null, writeBundle: o => copyFileSync('CREDITS.md', o.dir + '/CREDITS.md') };
// Mana's own client is not in the repository (`mana rooms init` makes it). Without it the game builds and plays alone, only a crew cannot meet
const there = existsSync(new URL('./src/net/mana-rooms.js', import.meta.url)), alone = { name: 'no-mana-rooms', enforce: 'pre', resolveId: (id, from) => id === './mana-rooms.js' && from && from.endsWith('/src/net/session.js') ? fileURLToPath(new URL('./src/net/patch-rooms.js', import.meta.url)) : null };
export default defineConfig(({ mode }) => ({ base: './', plugins: mode === 'patch' ? [patch] : there ? [] : [alone], build: { target: 'es2022', chunkSizeWarningLimit: 3000, assetsInlineLimit: 0, outDir: mode === 'patch' ? 'dist-patch' : 'dist', license: { fileName: 'THIRD-PARTY-NOTICES.md' } }, server: { port: 5199, strictPort: true } }));
