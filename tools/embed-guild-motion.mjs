// Rebuild the self-contained phone demo after editing the shared animator.
import { readFileSync, writeFileSync } from 'node:fs';
const html = new URL('../preview/mobile/index.html', import.meta.url);
const moduleSource = readFileSync(new URL('../src/shared/guildMotion.mjs', import.meta.url), 'utf8');
const source = readFileSync(html, 'utf8');
const markers = /(\/\* GUILD_MOTION_START \*\/)[\s\S]*?(\/\* GUILD_MOTION_END \*\/)/;
if (!markers.test(source)) throw new Error('Guild motion demo markers missing');
const browserSource = moduleSource.replace(/^export /gm, '');
writeFileSync(html, source.replace(markers, (_, first,last) => first + '\n' + browserSource + '\n' + last));
const turnSource = readFileSync(new URL('../src/shared/guildTurnaround.mjs', import.meta.url), 'utf8');
const motionHtml = readFileSync(html, 'utf8');
const turnMarkers = /(\/\* GUILD_TURNAROUND_START \*\/)[\s\S]*?(\/\* GUILD_TURNAROUND_END \*\/)/;
if (turnMarkers.test(motionHtml)) {
  const atlas = readFileSync(new URL('../src/renderer/src/assets/guild/familiar-turnaround.webp', import.meta.url)).toString('base64');
  const standalone = motionHtml.replace(turnMarkers, (_,first,last)=>first+'\n'+turnSource.replace(/^export /gm,'')+'\n'+last)
    .replace(/(roomAtlas\.src='data:image\/webp;base64,)[^']+/, (_,prefix)=>prefix+atlas);
  writeFileSync(html, standalone);
}
