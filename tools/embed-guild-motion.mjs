// Rebuild the self-contained phone demo after editing the shared animator.
import { readFileSync, writeFileSync } from 'node:fs';
const html = new URL('../preview/mobile/index.html', import.meta.url);
const moduleSource = readFileSync(new URL('../src/shared/guildMotion.mjs', import.meta.url), 'utf8');
const source = readFileSync(html, 'utf8');
const markers = /(\/\* GUILD_MOTION_START \*\/)[\s\S]*?(\/\* GUILD_MOTION_END \*\/)/;
if (!markers.test(source)) throw new Error('Guild motion demo markers missing');
const browserSource = moduleSource.replace(/^export /gm, '');
writeFileSync(html, source.replace(markers, (_, first,last) => first + '\n' + browserSource + '\n' + last));
