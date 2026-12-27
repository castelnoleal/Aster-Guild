import { build } from 'esbuild';
await build({
 entryPoints:[new URL('../preview/mobile/guild-room-3d.mjs',import.meta.url).pathname],
 outfile:new URL('../preview/mobile/guild-room-3d.bundle.js',import.meta.url).pathname,
 bundle:true, minify:true, format:'iife', globalName:'GuildRoom3D',
 target:['chrome105','safari16','firefox115'], legalComments:'eof'
});
